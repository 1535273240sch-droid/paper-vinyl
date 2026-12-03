import * as T from 'three';
import { pulse } from './score.js';
import song from '../songs/porcelain/score.json' with { type: 'json' };

export { song };
export function porcelainEdit(short) {
  const lines = song.lines.filter(line => !short || line.start < 25 || line.start >= 45)
    .map(line => ({ ...line, start: short && line.start >= 45 ? line.start - 20 : line.start }));
  const attacks = song.attacks.filter(t => !short || t < 25 || t >= 45)
    .map(t => short && t >= 45 ? t - 20 : t);
  return { ...song, duration: short ? 40 : 60, attacks, lines };
}

export function lyricAt(lines, time) {
  const line = lines.findLast(line => line.start <= time);
  return line && time < line.start + 4.58 ? line.text : '';
}

const TAU = Math.PI * 2;
const indigo = '#183f80';
const porcelainWhite = '#f0f2e9';

function sheet(width, height) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  return c;
}

// A band of cobalt peonies, curling stems and paired leaves painted on the unfired body.
function peony(c, x, y, size) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  for (let ring = 0; ring < 3; ring++) {
    const count = 9 - ring * 2;
    const length = 1 - ring * .24;
    for (let i = 0; i < count; i++) {
      c.save();
      c.rotate(TAU * i / count + ring * .37);
      c.beginPath();
      c.moveTo(0,0);
      c.bezierCurveTo(-.37*length,-.36*length,-.46*length,-.95*length,-.18*length,-length);
      c.bezierCurveTo(-.08*length,-1.1*length,0,-.99*length,.09*length,-1.03*length);
      c.bezierCurveTo(.43*length,-1.04*length,.39*length,-.50*length,0,0);
      c.fillStyle = ['#7293bf','#41699d','#244d85'][ring];
      c.fill(); c.strokeStyle = '#214781'; c.lineWidth = .026; c.stroke();
      c.beginPath(); c.moveTo(0,-.20*length); c.quadraticCurveTo(-.1*length,-.56*length,-.08*length,-.87*length);
      c.strokeStyle = '#cbd9df'; c.lineWidth = .024; c.stroke();
      c.restore();
    }
  }
  c.fillStyle='#d2dfdf';
  for (let i=0; i<7; i++) {
    const a=i*TAU/7;
    c.beginPath(); c.arc(.10*Math.cos(a),.10*Math.sin(a),.037,0,TAU); c.fill();
  }
  c.restore();
}

function paintedLeaf(c, x, y, angle, size) {
  c.save(); c.translate(x,y); c.rotate(angle); c.scale(size,size);
  c.beginPath(); c.moveTo(0,0); c.bezierCurveTo(.32,-.36,.72,-.22,1,0);
  c.bezierCurveTo(.56,.26,.23,.24,0,0);
  c.fillStyle='#456c9e'; c.fill();
  c.beginPath(); c.moveTo(.03,0); c.quadraticCurveTo(.42,-.04,.82,0);
  c.strokeStyle='#ccdae3'; c.lineWidth=.031; c.stroke();
  c.restore();
}

function glaze() {
  const c = sheet(1536,768);
  const p = c.getContext('2d');
  p.fillStyle=porcelainWhite; p.fillRect(0,0,c.width,c.height);
  p.strokeStyle=indigo; p.fillStyle=indigo;
  for (const [y,h] of [[8,6],[22,3],[90,4],[113,7],[130,2],[205,3],[587,4],[608,6],[655,4],[705,9],[735,4]]) p.fillRect(0,y,c.width,h);
  for(let x = -128; x < c.width; x += 128) {
    p.lineWidth = 3;
    p.beginPath(); p.moveTo(x,197);
    p.bezierCurveTo(x+12,181,x+40,187,x+64,151);
    p.bezierCurveTo(x+85,184,x+111,180,x+128,197); p.stroke();
    for(let off=0;off<128;off+=32) {
      p.beginPath(); p.moveTo(x+off,621); p.lineTo(x+off+16,646); p.lineTo(x+off+32,621); p.stroke();
    }
  }
  for (let x=-256;x<c.width+256;x+=256) {
    const y = 380 + 37*Math.cos(x*Math.PI/256);
    p.strokeStyle='#2f598e'; p.lineWidth=5;
    p.beginPath(); p.moveTo(x,y+31); p.bezierCurveTo(x+108,546,x+135,273,x+252,374); p.stroke();
    for (const [dx,dy,angle,len] of [[65,61,-1.3,62],[100,34,.98,65],[130,-1,-1.48,76],[162,-20,.72,70],[194,-25,-1.28,55]]) {
      paintedLeaf(p,x+dx,y+dy,angle,len);
    }
    peony(p,x,y,68);
  }
  return c;
}

export function porcelainSleeve() {
  const c = sheet(768,768), p = c.getContext('2d');
  p.fillStyle='#e5e8df'; p.fillRect(0,0,768,768);
  p.strokeStyle=indigo; p.lineWidth=4; p.strokeRect(24,24,720,720);
  p.lineWidth=1.3; p.strokeRect(33,33,702,702);
  p.fillStyle=indigo; p.font='600 18px serif'; p.fillText('P A P E R   V I N Y L',61,77);
  p.font='18px serif'; p.fillText('SIDE  B',635,77);
  p.fillRect(60,100,650,2);
  p.save(); p.beginPath(); p.rect(38,105,692,532); p.clip();
  for(const [x,y,r] of [[37,563,105],[143,430,68],[322,567,93],[441,366,71]]) peony(p,x,y,r);
  p.strokeStyle='#5378a0'; p.lineWidth=6;
  p.beginPath(); p.moveTo(0,635); p.bezierCurveTo(93,323,260,612,429,403);
  p.quadraticCurveTo(509,342,520,195); p.stroke();
  for(const [x,y,a,s] of [[104,485,-1.25,80],[226,507,-1,115],[275,504,.96,103],[393,443,-1.91,92],[471,346,.02,78],[502,273,-1.98,80]]) paintedLeaf(p,x,y,a,s);
  p.restore();
  p.fillStyle=indigo; p.textAlign='center'; p.font='85px PorcelainLyrics,"Noto Serif CJK SC","Songti SC",serif';
  [...song.title].forEach((c,i)=>p.fillText(c,633,220+i*92));
  p.fillStyle='#a44333'; p.fillRect(614,526,40,61);
  p.font='22px PorcelainLyrics,serif'; p.fillStyle='#fff1de'; p.fillText('原',634,552); p.fillText('作',634,577);
  p.fillStyle=indigo; p.fillRect(60,654,650,2); p.textAlign='left';
  p.font='italic 35px Georgia,serif'; p.fillText('Tide in Porcelain',61,706);
  return c;
}

function vessel(parent, profile, at, mat) {
  const profilePoints = profile.map(([r,y])=>new T.Vector2(r,y));
  const geometry = new T.LatheGeometry(profilePoints,72);
  const uv = geometry.attributes.uv;
  const maxY = Math.max(...profile.map(p=>p[1]));
  for(let i=0;i<uv.count;i++) uv.setY(i,profile[i%profile.length][1]/maxY);
  const mesh = new T.Mesh(geometry,mat);
  mesh.position.set(...at); mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  return mesh;
}

export function buildPorcelain(rotor, {group, rod, cylinder, ball, texture, paint}) {
  const shelf=group(rotor,0,.205,0);
  cylinder(shelf,1.21,1.18,.065,[0,.034,0],paint(0x1a2b43,.39,.16),80);
  cylinder(shelf,1.16,1.17,.027,[0,.077,0],paint(0x37475a,.34,.33),80);
  const glazeMat=new T.MeshPhysicalMaterial({map:texture(glaze()),roughness:.25,clearcoat:.80,clearcoatRoughness:.16,side:T.DoubleSide});
  const pot=vessel(shelf,[[.21,0],[.29,.04],[.27,.11],[.36,.20],[.46,.39],[.49,.58],[.47,.76],
    [.40,.91],[.29,1.03],[.17,1.11],[.145,1.24],[.15,1.40],[.21,1.48],[.21,1.52],
    [.173,1.52],[.143,1.44],[.123,1.33]],[-.39,.093,-.23],glazeMat);
  const bowl=vessel(shelf,[[.12,0],[.145,.019],[.14,.067],[.23,.12],[.32,.26],[.36,.40],[.37,.44],
    [.345,.44],[.33,.38],[.28,.26],[.17,.13],[.03,.10],[0,.10]],[.37,.095,.53],glazeMat);
  const water=paint(0x4e7487,.15,.38);
  cylinder(bowl,.307,.307,.008,[0,.323,0],water);
  const ripple=new T.Mesh(new T.TorusGeometry(.21,.006,8,64),paint(0xacced6,.24,.25));
  ripple.rotation.x=Math.PI/2; ripple.position.y=.332; bowl.add(ripple);
  const wood=paint(0x65462e,.48), brass=paint(0xbba47d,.27,.68);
  const hinge=group(shelf,.95,.87,.53);
  for (const z of [.44,.62]) {
    rod(shelf,[.98,.089,z],[.95,.87,z],.033,brass);
    cylinder(shelf,.08,.10,.05,[.98,.116,z],wood);
  }
  rod(shelf,[.95,.87,.40],[.95,.87,.66],.045,wood);
  rod(hinge,[0,0,0],[-.235,-.31,0],.030,wood);
  ball(hinge,[-.235,-.31,0],[.071,.071,.071],paint(0xc29157,.48));
  return (time,score,spin) => {
    // The display is supported by the spindle while the outer record rotates under it.
    shelf.rotation.y=-spin;
    pot.rotation.y=TAU*time/20;
    const hit=pulse(time,score.attacks,.12,.27);
    hinge.rotation.z=-.97*(1-hit);
    const wave=pulse(time-.12,score.attacks,.10,.35);
    ripple.visible=wave>.05;
    ripple.scale.setScalar(.55+.85*wave);
  };
}
