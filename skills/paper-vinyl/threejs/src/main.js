import './style.css';
import { createWorld } from './world.js';
import { demo, detectAttacks, waveform } from './score.js';

const $ = id => document.getElementById(id);
const releaseURL = new URL('day-press.flac', document.baseURI).href;
async function decode(bytes) {
  return new OfflineAudioContext(1, 1, 48000).decodeAudioData(bytes);
}

if (new URLSearchParams(location.search).has('film')) {
  const canvas = $('scene');
  const world = createWorld(canvas, {film:true});
  window.paperFilm = {
    async prepare(custom, cues, width, height) {
      const res = await fetch(custom ? './sound.wav' : releaseURL);
      if (!res.ok) throw new Error('无法读取音轨');
      const buffer = await decode(await res.arrayBuffer());
      const score = cues ?? (custom ? detectAttacks(buffer) : demo);
      world.resize(width, height);
      this.score = score;
      return buffer.duration;
    },
    frame(time) {
      world.draw(time, this.score);
      return canvas.toDataURL('image/jpeg', .96).split(',')[1];
    }
  };
} else {
  initPlayer();
}

function initPlayer() {
  const audio = $('audio'), stage = document.querySelector('.stage');
  const play = $('play'), seek = $('seek'), wave = $('waveform');
  const message = $('message'), file = $('file');
  let world, score = demo, bars = [], duration = 0, ticket = 0, objectURL;
  let frame = 0, lastTime = -1, needsPaint = true;
  try { world = createWorld($('scene')); }
  catch (error) { $('render-error').hidden = false; console.warn(error); }

  const clock = t => Math.floor(t/60) + ':' + String(Math.floor(t % 60)).padStart(2,'0');
  function paintWave(progress) {
    const {width, height} = wave;
    const pen = wave.getContext('2d');
    pen.clearRect(0,0,width,height);
    const bin = width / Math.max(bars.length, 1);
    for (let i=0; i<bars.length; i++) {
      pen.fillStyle = (i+.5)/bars.length <= progress ? '#d1662c' : '#859a89';
      const amplitude = Math.max(2, bars[i] * (height-6));
      pen.fillRect(i*bin, (height-amplitude)/2, Math.max(1,bin*.60),amplitude);
    }
    pen.fillStyle = '#234737';
    pen.fillRect(Math.min(width-2,progress*width),0,2,height);
  }
  function render() {
    frame = 0;
    const time = audio.currentTime || 0;
    if (needsPaint || time !== lastTime) {
      world?.draw(time, score);
      paintWave(duration ? Math.min(1,time/duration) : 0);
      $('current').textContent = clock(time);
      seek.value = time;
      seek.setAttribute('aria-valuetext', clock(time));
      lastTime = time; needsPaint = false;
    }
    if (!audio.paused && !audio.ended) frame = requestAnimationFrame(render);
  }
  function refresh() {
    needsPaint = true;
    if (!frame) frame = requestAnimationFrame(render);
  }
  new ResizeObserver(() => {
    world?.resize(stage.clientWidth,stage.clientHeight);
    const dpr = Math.min(devicePixelRatio || 1,2);
    wave.width = Math.max(1, Math.round(wave.clientWidth*dpr));
    wave.height = Math.max(1, Math.round(wave.clientHeight*dpr));
    refresh();
  }).observe(document.querySelector('main'));
  function transport() {
    const playing = !audio.paused && !audio.ended;
    play.classList.toggle('playing',playing);
    play.setAttribute('aria-label',playing ? '暂停' : '播放');
    stage.classList.toggle('is-playing',playing);
    $('state').textContent = playing ? '播放中' : audio.ended ? '播放完毕' : '待播放';
    refresh();
  }
  audio.addEventListener('loadedmetadata', () => { play.disabled = seek.disabled = false; });
  for (const ev of ['play','pause','ended','seeked']) audio.addEventListener(ev,transport);
  async function toggle() {
    if (!audio.paused) { audio.pause(); return; }
    if (audio.ended) audio.currentTime = 0;
    try { await audio.play(); }
    catch { message.textContent = '音频未能播放，请重试或换一份音频。'; }
  }
  play.addEventListener('click',toggle);
  seek.addEventListener('input',() => {
    if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
    refresh();
  });
  for (const [id,prop] of [['loop','loop'],['mute','muted']]) {
    $(id).onclick = () => {
      audio[prop] = !audio[prop];
      $(id).setAttribute('aria-pressed',String(audio[prop]));
    };
  }
  for (const id of ['wide','detail']) {
    $(id).onclick = () => {
      world?.setDetail(id === 'detail');
      $('detail').setAttribute('aria-pressed',String(id === 'detail'));
      $('wide').setAttribute('aria-pressed',String(id === 'wide'));
      refresh();
    };
  }
  $('import').onclick = () => file.click();
  file.onchange = () => {
    if (file.files[0]) load(file.files[0]);
    file.value = '';
  };
  $('restore').onclick = () => load(null);
  async function load(track) {
    const version = ++ticket;
    message.textContent = track ? '正在分析音轨…' : '';
    try {
      const blob = track || await fetch(releaseURL).then(response => {
        if (!response.ok) throw Error('无法读取音轨');
        return response.blob();
      });
      const buffer = await decode(await blob.arrayBuffer());
      if (version !== ticket) return;
      const nextScore = track ? detectAttacks(buffer) : demo;
      const nextBars = waveform(buffer);
      audio.pause();
      const oldURL = objectURL;
      objectURL = URL.createObjectURL(blob);
      play.disabled = seek.disabled = true;
      audio.src = objectURL;
      if (oldURL) URL.revokeObjectURL(oldURL);
      score = nextScore; bars = nextBars; duration = buffer.duration;
      seek.max = duration; seek.value = 0;
      $('duration').textContent = clock(duration);
      $('hits').textContent = score.attacks.length + ' 次';
      $('restore').hidden = !track;
      $('sample').hidden = Boolean(track);
      const title = $('track-name');
      title.classList.toggle('custom',Boolean(track));
      if (track) title.textContent = track.name.replace(/\.[^.]+$/,'') || track.name;
      else title.replaceChildren('Day ',document.createElement('br'),'Press',Object.assign(document.createElement('span'),{textContent:'.'}));
      $('side').textContent = track ? 'LOCAL TRACK' : 'SIDE A';
      $('subtitle').textContent = track ? '本地音轨' : '日光榨橙机';
      $('credit').textContent = track ? '本地文件' : 'The Citrus Works';
      message.textContent = track && !score.attacks.length ? '这段音频未检测到明显的低音起音。' : '';
      transport();
    } catch (error) {
      if (version !== ticket) return;
      message.textContent = track ? '浏览器无法解码这份音频，请试试 WAV 或 MP3。' : '示例音轨加载失败，请刷新或导入本地音频。';
      console.warn(error);
    }
  }
  load(null);
}
