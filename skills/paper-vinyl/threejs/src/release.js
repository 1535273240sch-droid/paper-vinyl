import { demo } from './score.js';
import { porcelainEdit } from './porcelain.js';

export function releaseFor(params) {
  const porcelain = params.get('scene') === 'porcelain';
  const short = params.get('cut') === '40';
  const cut = short ? 40 : 60;
  if (porcelain) return {
    porcelain, cut, score: porcelainEdit(short), audio: 'porcelain-'+cut+'.ogg',
    name: '瓷上潮生', credit: 'Paper Vinyl · 原创', action: '木槌叩瓷',
    subtitle: '青花瓷 · 原创歌曲', side: 'SIDE B', movie: 'porcelain-'+cut+'.mp4'
  };
  return {
    porcelain, score: demo, audio: 'day-press.flac', name: '日光榨橙机',
    credit: 'The Citrus Works', action: '压杆触底', subtitle: '日光榨橙机',
    side: 'SIDE A', movie: 'day-press-three.mp4'
  };
}
