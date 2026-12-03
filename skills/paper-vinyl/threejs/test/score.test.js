import test from 'node:test';
import assert from 'node:assert/strict';
import { demo, pulse, detectAttacks, waveform } from '../src/score.js';

test('seven exact contacts, full rest at 2.98 seconds, deterministic after a seek', () => {
  for (const time of [...demo.attacks].reverse()) assert.equal(pulse(time,demo.attacks,.19,.26),1);
  for (const time of [0,2.98,6]) assert.equal(pulse(time,demo.attacks,.19,.26),0);
});

test('low onsets on the second stereo channel drive the press, silence does not', () => {
  const rate = 24000, length = rate*2;
  const channels = [new Float32Array(length),new Float32Array(length)];
  const buffer = {length,sampleRate:rate,numberOfChannels:2,getChannelData:i=>channels[i]};
  assert.deepEqual(detectAttacks(buffer).attacks,[]);
  for (const t of [.25,.8,1.55]) for (let i=0; i<.14*rate; i++)
    channels[1][Math.floor(t*rate)+i] = .8*Math.sin(2*Math.PI*80*i/rate)*Math.exp(-i/(.04*rate));
  const {attacks} = detectAttacks(buffer);
  assert.equal(attacks.length,3);
  attacks.forEach((v,i)=>assert.ok(Math.abs(v-[.25,.8,1.55][i]) < .025));
  assert.ok(waveform(buffer).some(x=>x>.95));
});
