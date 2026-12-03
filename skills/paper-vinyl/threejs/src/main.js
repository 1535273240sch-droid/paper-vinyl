import './style.css';
import { createWorld } from './world.js';
import { detectAttacks, waveform } from './score.js';
import { lyricAt } from './porcelain.js';
import { releaseFor } from './release.js';
import { drawFlowLyrics, validCueSheet } from './flow-lyrics.js';

const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
const release = releaseFor(params);
const releaseURL = release.audio && new URL(release.audio, document.baseURI).href;
async function decode(bytes) {
  return new OfflineAudioContext(1, 1, 48000).decodeAudioData(bytes);
}

async function start() {
  if (release.porcelain) {
    try { await document.fonts.load('24px PorcelainLyrics', release.name); }
    catch (error) { console.warn('使用系统中文字体',error); }
  }
  if (params.has('film')) {
    const canvas = $('scene');
    let world;
    window.paperFilm = {
      async prepare(custom, cues, width, height) {
        world = createWorld(canvas,{film:true, porcelain:release.porcelain, frontier:release.frontier, credits:cues || {}});
        const res = await fetch(custom ? './sound.wav' : releaseURL);
        if (!res.ok) throw new Error('无法读取音轨');
        const buffer = await decode(await res.arrayBuffer());
        const score = cues ?? (custom ? detectAttacks(buffer) : release.score);
        world.resize(width, height);
        this.score = score;
        this.lines = score.lines ?? (custom ? [] : release.score.lines || []);
        if (this.lines.length) {
          this.composite = document.createElement('canvas');
          this.composite.width = width;
          this.composite.height = height;
          this.pen = this.composite.getContext('2d', {alpha:false});
          this.pen.textAlign = 'center';
          this.pen.textBaseline = 'middle';
          this.pen.font = Math.round(height*.047)+'px PorcelainLyrics,"Noto Serif CJK SC","Songti SC",serif';
          this.pen.fillStyle = '#f5f3ed';
        }
        return buffer.duration;
      },
      frame(time) {
        world.draw(time, this.score);
        const out = this.composite || canvas;
        if (this.composite) {
          this.pen.drawImage(canvas, 0, 0);
          if (release.frontier) drawFlowLyrics(this.pen,out.width,out.height,this.lines,time);
          else this.pen.fillText(lyricAt(this.lines,time),out.width/2,out.height*.921,out.width*.86);
        }
        return out.toDataURL('image/jpeg', .96).split(',')[1];
      }
    };
  } else {
    initPlayer();
  }
}
start();

function initPlayer() {
  const audio = $('audio'), stage = document.querySelector('.stage');
  const play = $('play'), seek = $('seek'), wave = $('waveform');
  const message = $('message'), file = $('file');
  let world, score = release.score, bars = [], duration = 0, ticket = 0, objectURL;
  const flow=$('flow'), flowPen=release.frontier && flow.getContext('2d');
  let importedCues=null, loadedTrackKey=null;
  let frame = 0, lastTime = -1, needsPaint = true;
  try { world = createWorld($('scene'), {porcelain:release.porcelain, frontier:release.frontier}); }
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
      if (flowPen) {
        flowPen.clearRect(0,0,flow.width,flow.height);
        drawFlowLyrics(flowPen,flow.width,flow.height,score.lines || [],time);
      } else $('lyric').textContent = lyricAt(score.lines || [], time);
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
    if (flowPen) { flow.width=Math.round(stage.clientWidth*dpr); flow.height=Math.round(stage.clientHeight*dpr); }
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
  $('cues-file').onchange = async event => {
    const input=event.target;
    if (!input.files[0]) return;
    try {
      const cues=JSON.parse(await input.files[0].text());
      if (!validCueSheet(cues) || !Array.isArray(cues.lines))
        throw Error('时间轴格式有误');
      importedCues=cues; score=cues;
      world?.setCredits(cues.title,cues.artist);
      $('track-name').textContent=cues.title || release.name;
      $('credit').textContent=cues.artist || release.credit;
      $('hits').textContent=cues.attacks.length+' 次';
      message.textContent='时间轴已载入';
      refresh();
    } catch { message.textContent='未能读取时间轴，请选择含拍点和歌词的 JSON 文件。'; }
    input.value='';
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
      const key=track && [track.name,track.size,track.lastModified].join('/');
      if (release.frontier && loadedTrackKey && key!==loadedTrackKey) {
        importedCues=null;
        world?.setCredits();
      }
      loadedTrackKey=key;
      const nextScore = track ? (importedCues || detectAttacks(buffer)) : release.score;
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
      $('cue-label').textContent = release.porcelain && !track ? '瓷音拍点' : '低音拍点';
      $('restore').hidden = !track || release.frontier;
      $('sample').hidden = Boolean(track) || !release.movie;
      const title = $('track-name');
      title.classList.toggle('custom',Boolean(track) || release.porcelain);
      if (release.frontier && importedCues?.title) title.textContent=importedCues.title;
      else if (track) title.textContent = track.name.replace(/\.[^.]+$/,'') || track.name;
      else if (release.porcelain) title.textContent = release.name;
      else title.replaceChildren('Day ',document.createElement('br'),'Press',Object.assign(document.createElement('span'),{textContent:'.'}));
      $('side').textContent = track ? 'LOCAL TRACK' : release.side;
      $('subtitle').textContent = track ? '本地音轨' : release.subtitle;
      $('credit').textContent = (release.frontier && importedCues?.artist) || (track ? '本地文件' : release.credit);
      message.textContent = track && !score.attacks.length ? '这段音频未检测到明显的低音起音。' : '';
      transport();
    } catch (error) {
      if (version !== ticket) return;
      message.textContent = track ? '浏览器无法解码这份音频，请试试 WAV 或 MP3。' : '示例音轨加载失败，请刷新或导入本地音频。';
      console.warn(error);
    }
  }
  $('sample').href = 'https://github.com/1535273240sch-droid/paper-vinyl/blob/main/docs/' + release.movie;
  $('action').textContent = release.action;
  document.title = 'Paper Vinyl · '+release.name;
  if (release.frontier) {
    stage.classList.add('frontier');
    $('scene').setAttribute('aria-label','山岭、城墙与旗帜依次从唱片上展开，左侧两行歌词向下流动');
    flow.hidden=false;
    $('cue-import').hidden=false;
    $('frontier-link').hidden=true;
    $('sample').hidden=true;
    $('track-name').classList.add('custom'); $('track-name').lang='zh-CN';
    $('track-name').textContent=release.name;
    $('side').textContent=release.side; $('subtitle').textContent=release.subtitle;
    $('credit').textContent=release.credit; $('hits').textContent='—';
    $('state').textContent='等待音频'; $('duration').textContent='0:00';
    $('switch-release').href='?scene=porcelain'; $('switch-release').textContent='试听《瓷上潮生》';
    return;
  }
  if (release.porcelain) {
    stage.classList.add('porcelain');
    $('scene').setAttribute('aria-label','唱片上的青花瓷瓶、瓷杯和随乐敲击的木槌');
    $('track-name').lang='zh-CN';
    $('switch-release').href = '?scene=day-press';
    $('switch-release').textContent = '试听《日光榨橙机》';
    const other = release.cut === 40 ? 60 : 40;
    $('other-cut').href = '?scene=porcelain&cut='+other;
    $('other-cut').textContent = other+' 秒版';
    $('other-cut').hidden = false;
  }
  load(null);
}
