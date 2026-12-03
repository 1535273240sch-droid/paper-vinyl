import assert from 'node:assert/strict';
import test from 'node:test';
import { lyricAt, porcelainEdit } from '../src/porcelain.js';
import { releaseFor } from '../src/release.js';

test('both edits keep the intro, show the sung lines, and release the last subtitle', () => {
  for (const short of [false, true]) {
    const score = porcelainEdit(short);
    assert.equal(lyricAt(score.lines, 4.99), '');
    assert.equal(lyricAt(score.lines, 5), '掌心托起一捧泥');
    assert.equal(lyricAt(score.lines, score.duration - 2), '把这片海捧给你');
    assert.equal(lyricAt(score.lines, score.duration - .2), '');
    for (const line of score.lines) assert.equal([...line.text].length, line.notes.length);
  }
});

test('the 40-second edit cuts 20 seconds on a bar and retimes every later strike and word', () => {
  const full = porcelainEdit(false), cut = porcelainEdit(true);
  assert.equal(full.duration - cut.duration,20);
  for (let t=0; t < 40; t+=.125) {
    const source = t < 25 ? t : t + 20;
    assert.equal(lyricAt(cut.lines,t),lyricAt(full.lines,source));
    assert.equal(cut.attacks.includes(t),full.attacks.includes(source));
  }
  assert.equal(releaseFor(new URLSearchParams()).audio,'day-press.flac');
  assert.equal(releaseFor(new URLSearchParams('scene=porcelain&cut=40')).audio,'porcelain-40.ogg');
});
