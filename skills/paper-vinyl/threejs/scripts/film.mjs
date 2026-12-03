// Render the same editable Three.js scene at exact film time, independent of GPU speed.
import { chromium } from 'playwright-core';
import { spawn, execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, readFile, rm, link, stat } from 'node:fs/promises';
import { dirname, extname, resolve, join, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { validCueSheet } from '../src/flow-lyrics.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const {values} = parseArgs({options:{
  out:{type:'string'}, scene:{type:'string',default:'day-press'}, cut:{type:'string'}, audio:{type:'string'}, cues:{type:'string'},
  chromium:{type:'string'}, width:{type:'string',default:'1280'},height:{type:'string',default:'720'},
  fps:{type:'string',default:'24'}
}});
const width = Number(values.width), height = Number(values.height), fps = Number(values.fps);
if (![width,height].every(n => Number.isInteger(n) && n >= 16 && n <= 4096 && n%2 === 0) ||
    !Number.isInteger(fps) || fps < 1 || fps > 120) throw Error('Use even dimensions 16–4096 and fps 1–120.');
if (!['day-press','porcelain','frontier'].includes(values.scene)) throw Error('Unknown scene.');
if (values.cut && (values.scene !== 'porcelain' || !['40','60'].includes(values.cut) || values.audio))
  throw Error('--cut selects the built-in porcelain 40 or 60 second recording.');
if (values.scene === 'frontier' && !values.audio) throw Error('--scene frontier requires --audio.');
const cut = values.cut || '60';
const base = values.scene === 'porcelain' ? 'porcelain-'+cut : values.scene;
const out = resolve(values.out || base+'.mp4');
if (existsSync(out)) throw Error('Output already exists: ' + out);
const dist = join(root,'dist'), audio = values.audio ? resolve(values.audio) : join(dist,base+(values.scene === 'porcelain' ? '.ogg' : '.flac'));
await stat(audio);
const cues = values.cues ? JSON.parse(await readFile(values.cues,'utf8')) : null;
if (values.cues && !validCueSheet(cues))
  throw Error('Invalid cue sheet. Check land, ordered attack/reply times and optional timed lyric lines.');
const executablePath = values.chromium || process.env.CHROMIUM_PATH ||
  [chromium.executablePath(),'/usr/bin/chromium','/usr/bin/google-chrome','/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync);
if (!executablePath) throw Error('Install Chromium or pass --chromium PATH.');
const temp = await mkdtemp(join(dirname(out),'.paper-vinyl-'));
let browser, encoder;
try {
  const wav = join(temp,'sound.wav');
  if (values.audio) execFileSync('ffmpeg',['-nostdin','-loglevel','error','-i',audio,'-vn','-c:a','pcm_s16le','-ar','48000',wav]);
  browser = await chromium.launch({executablePath,headless:true,args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const page = await browser.newPage({viewport:{width,height}});
  page.on('pageerror',e => console.error(e.message));
  const types = {'.html':'text/html','.js':'text/javascript','.css':'text/css','.flac':'audio/flac','.ogg':'audio/ogg','.wav':'audio/wav','.ttf':'font/ttf','.otf':'font/otf'};
  // Serve only local build assets to this isolated page. Rendering uses no HTTP server.
  await page.route('**/*',async route => {
    const u = new URL(route.request().url());
    const path = u.pathname === '/' ? '/index.html' : decodeURIComponent(u.pathname);
    const asset = resolve(dist,'.'+path);
    if (u.origin !== 'http://paper-vinyl.localhost' || !asset.startsWith(dist+sep)) return route.abort();
    const file = values.audio && path === '/sound.wav' ? wav : asset;
    try { await route.fulfill({body:await readFile(file),contentType:types[extname(file)] || 'application/octet-stream'}); }
    catch { await route.fulfill({status:404,body:'Missing asset'}); }
  });
  await page.goto('http://paper-vinyl.localhost/?film&scene='+values.scene+'&cut='+cut);
  await page.waitForFunction(() => Boolean(window.paperFilm));
  const duration = await page.evaluate(args => window.paperFilm.prepare(...args),[Boolean(values.audio),cues,width,height]);
  const frames = Math.ceil(duration*fps - 1e-6);
  const movie = join(temp,'movie.mp4');
  encoder = spawn('ffmpeg',['-nostdin','-loglevel','error','-f','image2pipe','-c:v','mjpeg','-framerate',String(fps),'-i','pipe:0',
    '-i',values.audio ? wav : audio,'-map','0:v:0','-map','1:a:0','-c:v','libx264','-crf','18','-pix_fmt','yuv420p',
    '-c:a','aac','-b:a','160k','-movflags','+faststart',movie],{stdio:['pipe','ignore','inherit']});
  const done = new Promise((res,rej) => {
    encoder.once('error',rej);
    encoder.once('close',code => code === 0 ? res() : rej(Error('FFmpeg exited with code '+code)));
  });
  done.catch(() => {}); // Capture early exits while rendering.
  encoder.stdin.on('error',() => {});
  for (let i=0; i<frames; i++) {
    const jpeg = await page.evaluate(t => window.paperFilm.frame(t),i/fps);
    await new Promise((res,rej) => encoder.stdin.write(Buffer.from(jpeg,'base64'),e => e ? rej(e) : res()));
    if (i % (fps*2) === 0) console.log('Frame '+(i+1)+' / '+frames);
  }
  encoder.stdin.end();
  await done;
  await link(movie,out); // Atomic, including when two exports target the same name.
  console.log(basename(out)+' · '+width+'×'+height+' · '+fps+' fps · '+duration.toFixed(2)+' s');
} finally {
  encoder?.kill();
  await browser?.close();
  await rm(temp,{recursive:true,force:true});
}
