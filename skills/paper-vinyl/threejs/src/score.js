// Seconds on the original six-second recording. The missing low hit at 2.98 is intentional.
export const demo = {
  attacks: [1.12, 1.74, 2.36, 3.60, 4.22, 4.84, 5.46],
  replies: [0.81, 1.43, 2.05, 2.67, 3.91, 4.53, 5.15],
  land: 0.5
};

export function smooth(x) {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
}

// Only neighboring cues can contribute, even after seeking in a long recording.
export function pulse(time, cues, lead, release) {
  let lo = 0;
  let hi = cues.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (cues[mid] < time) lo = mid + 1;
    else hi = mid;
  }
  const before = lo ? 1 - smooth((time - cues[lo - 1]) / release) : 0;
  const after = lo < cues.length ? 1 - smooth((cues[lo] - time) / lead) : 0;
  return Math.max(before, after);
}

export function waveform(buffer, count = 150) {
  const bars = Array(count).fill(0);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const samples = buffer.getChannelData(ch);
    const stride = Math.max(1, Math.floor(samples.length / (count * 500)));
    for (let i = 0; i < samples.length; i += stride) {
      const index = Math.floor(i * count / samples.length);
      bars[index] = Math.max(bars[index], Math.abs(samples[i]));
    }
  }
  const max = Math.max(0.001, ...bars);
  return bars.map(value => Math.sqrt(value / max));
}

// Compare low-frequency energy in successive 10 ms windows with its local history.
export function detectAttacks(buffer) {
  const size = Math.max(1, Math.round(buffer.sampleRate / 100));
  const flux = new Float32Array(Math.ceil(buffer.length / size));
  const filter = 1 - Math.exp(-2 * Math.PI * 190 / buffer.sampleRate);
  for (let ch = 0; ch < buffer.numberOfChannels; ch++) {
    const samples = buffer.getChannelData(ch);
    let low = 0, previous = 0;
    for (let w = 0; w < flux.length; w++) {
      let energy = 0;
      const end = Math.min(samples.length, (w + 1) * size);
      for (let i = w * size; i < end; i++) {
        low += filter * (samples[i] - low);
        energy += low * low;
      }
      const rms = Math.sqrt(energy / size);
      flux[w] += Math.max(0, rms - previous) / buffer.numberOfChannels;
      previous = rms;
    }
  }
  const attacks = [];
  let sum = 0, last = -Infinity;
  for (let i = 0; i < flux.length; i++) {
    const threshold = Math.max(0.002, 2.3 * sum / Math.min(40, i || 1));
    const time = i * size / buffer.sampleRate;
    if (flux[i] >= threshold && flux[i] >= (flux[i-1] || 0) &&
        flux[i] > (flux[i+1] || 0) && time - last >= 0.25) {
      attacks.push(time);
      last = time;
    }
    sum += flux[i] - (i >= 40 ? flux[i-40] : 0);
  }
  return { attacks, replies: [], land: 0 };
}
