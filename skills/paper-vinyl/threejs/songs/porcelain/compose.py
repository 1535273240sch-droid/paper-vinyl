"""Arrange the original score into a 60-second mix. Pass the Mandarin Piper voice
ONNX path, then the desired WAV output. Requires numpy, scipy, piper-tts with alignment support, onnx and pyworld.
The mix included with the player is ready to use without these tools.
"""
import json
import sys
from pathlib import Path

import numpy as np
import onnx
import onnxruntime as ort
import pyworld as world
from piper import PiperVoice
from piper.config import PiperConfig, SynthesisConfig
from piper.patch_voice_with_alignment import add_alignment_output
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly

song = json.loads(Path(__file__).with_name("score.json").read_text())
rate = 32000
beat = 60 / song["bpm"]
rng = np.random.default_rng(249)
mix = np.zeros((rate * song["duration"], 2))
voice_bus = np.zeros_like(mix)


def hz(note):
    return 440 * 2 ** ((note - 69) / 12)


def place(bus, at, wave, pan=0):
    start = round(at * rate)
    take = min(len(wave), len(bus) - start)
    if take > 0:
        gains = np.sqrt([(1-pan)/2, (1+pan)/2])
        bus[start:start+take] += wave[:take, None] * gains


def pluck(note, length, gain):
    t = np.arange(round(rate * length)) / rate
    f = hz(note)
    y = sum(np.sin(2*np.pi*f*k*(1+.00012*k*k)*t) * np.exp(-t*(2+.95*k)) /
            k**1.45 for k in range(1, 9))
    return gain * y * (1-np.exp(-t*210))


def chime(length):
    t = np.arange(round(rate * length)) / rate
    x = sum(amp*np.sin(2*np.pi*freq*t)*np.exp(-t/decay) for freq, amp, decay in
            [(1174.7, .55, .30), (2358, .24, .16), (3226, .11, .09), (5211, .07, .045)])
    return .17*x*(1-np.exp(-t*850))


def breath(note, duration):
    t = np.arange(round(rate*duration))/rate
    f = hz(note)
    phase = np.cumsum(2*np.pi*f*(1+.003*np.sin(2*np.pi*5*t)))/rate
    envelope = np.minimum(1,t/.10) * np.minimum(1,(duration-t)/.15)
    return .069*envelope*(np.sin(phase)+.18*np.sin(2*phase)+.025*rng.normal(size=len(t)))


# An arpeggiated zither, a bowed bass and porcelain percussion share the cue sheet.
chords = [(50,57,62,66), (47,54,59,62), (43,50,59,62), (45,52,57,64)]
harmony = [0,2,0,1,2,3,1,2,3,0,2,1,2,3,1,2,3,0,2,1,2,3,3,0]
for bar, chord_index in enumerate(harmony):
    at = bar * beat * 4
    chord = chords[chord_index]
    pattern = [(0,0),(.75,2),(1.5,1),(2.25,3),(3,2),(3.5,1)]
    if 10 <= bar < 18:
        pattern += [(1,3),(2.75,2)]
    for slot, degree in pattern:
        place(mix, at+slot*beat, pluck(chord[degree]+12,1.4,.13 if slot==0 else .095), -.34)
    t = np.arange(round(2.45*rate))/rate
    bass = np.sin(2*np.pi*hz(chord[0]-12)*t)+.25*np.sin(4*np.pi*hz(chord[0]-12)*t)
    place(mix, at, .14*bass*np.minimum(1,t/.13)*np.minimum(1,(2.45-t)/.30), .08)
    if bar < 2 or bar % 2:
        place(mix, at+2*beat, breath(chord[2]+12,.56), .38)
        place(mix, at+3*beat, breath(chord[3]+12,.60), .38)
for t in song["attacks"]:
    place(mix, t, chime(.90), .23)

# Sing each complete phrase, keeping consonants, formants and Mandarin tone inflections.
model = Path(sys.argv[1])
options = ort.SessionOptions()
options.intra_op_num_threads = 2
options.inter_op_num_threads = 1
network = onnx.load(str(model))
add_alignment_output(network)
voice = PiperVoice(ort.InferenceSession(network.SerializeToString(), options, providers=["CPUExecutionProvider"]),
                   PiperConfig.from_dict(json.loads(Path(str(model)+".json").read_text())))
vr = voice.config.sample_rate


def phrase(line, starts):
    text = "[[" + " ".join("".join(voice.phonemize(c)[0]).strip() for c in line["text"]) + "]]"
    chunk = next(voice.synthesize(text, SynthesisConfig(length_scale=1.28,noise_scale=.5,noise_w_scale=.58),
                                  include_alignments=True))
    source = chunk.audio_float_array.astype(np.float64)
    edges = [0]
    count = 0
    for unit in chunk.phoneme_alignments:
        count += unit.num_samples
        if unit.phoneme == " ":
            edges.append(count)
    voiced_audio = np.flatnonzero(np.abs(source) > .008)
    edges[0] = max(0, voiced_audio[0]-180)
    edges.append(min(len(source), voiced_audio[-1]+180))
    if len(edges) != len(line["notes"])+1:
        raise ValueError("Missing syllable alignment: "+text)
    f0, times = world.dio(source,vr,f0_floor=65,f0_ceil=700)
    f0 = world.stonemask(source,f0,times,vr)
    sp = world.cheaptrick(source,f0,times,vr)
    ap = world.d4c(source,f0,times,vr)
    ends = starts[1:] + [7.18]
    indices, pitches = [], []
    for i,(note,first,last) in enumerate(zip(line["notes"],starts,ends)):
        begin = min(len(f0)-2,round(edges[i]/(vr*.005)))
        stop = min(len(f0),max(begin+2,round(edges[i+1]/(vr*.005))))
        pos = np.flatnonzero(f0[begin:stop] > 0)
        steps = round(last*beat/.005)-round(first*beat/.005)
        # Keep attacks and codas crisp. The stretched vowel carries the written note.
        onset = min(int(pos[0])+2 if len(pos) else 2, steps//3, (stop-begin)//3)
        coda = min(stop-begin-int(pos[-1]) if len(pos) else 2,steps//4,(stop-begin)//3)
        ix = np.rint(np.r_[np.arange(begin,begin+onset),
                           np.linspace(begin+onset,stop-coda-1,steps-onset-coda),
                           np.arange(stop-coda,stop)]).astype(int)
        t = np.arange(steps)*.005
        voiced = f0[ix]>0
        pitch = np.zeros(steps)
        if voiced.any():
            contour = np.log2(f0[ix][voiced]/np.median(f0[ix][voiced]))
            target = hz(note) * 2**(.70*np.clip(contour,-.39,.39))
            pitch[voiced] = target*(1+.006*np.sin(2*np.pi*5*t[voiced])*np.minimum(1,t[voiced]/.5))
        indices.extend(ix)
        pitches.extend(pitch)
    wave = world.synthesize(np.array(pitches),sp[indices],ap[indices],vr)
    wave = resample_poly(wave,rate,vr)
    envelope = np.minimum(1,np.arange(len(wave))/(.008*rate))
    envelope *= np.minimum(1,np.arange(len(wave))[::-1]/(.045*rate))
    return .55*wave*envelope/max(.12,np.max(np.abs(wave)))


for i, line in enumerate(song["lines"]):
    beats = [0,.8,1.65,2.55,3.85,4.65,5.68] if i % 2 == 0 else [0,.9,1.55,2.65,3.55,4.7,5.7]
    place(voice_bus,line["start"],phrase(line,beats))
# Short stereo reflections add space without masking the words.
for delay, gain in [(.077,.12),(.13,.085),(.21,.057),(.32,.033)]:
    offset = round(delay*rate)
    mix[offset:] += gain*voice_bus[:-offset, ::-1]
mix += voice_bus
mix = sosfilt(butter(2,38,btype="highpass",fs=rate,output="sos"), mix,axis=0)
mix *= np.minimum(1,np.arange(len(mix))[::-1]/(.50*rate))[:,None]
mix = np.tanh(1.25*mix)
wavfile.write(sys.argv[2],rate,np.int16(mix*(30500/np.max(np.abs(mix)))))
