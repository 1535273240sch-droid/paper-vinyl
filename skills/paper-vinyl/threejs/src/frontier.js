import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pulse, smooth } from './score.js';

const TAU=Math.PI*2;
const paper='#edd7ab';

export function passSleeve(title='山河长卷', artist='Paper Vinyl') {
  const c=document.createElement('canvas');
  c.width=c.height=800;
  const p=c.getContext('2d');
  p.fillStyle='#722b20'; p.fillRect(0,0,800,800);
  p.strokeStyle='#c49c69'; p.lineWidth=3; p.strokeRect(24,24,752,752);
  p.lineWidth=1; p.strokeRect(31,31,738,738);
  p.fillStyle=paper; p.font='20px Georgia'; p.fillText('P A P E R   V I N Y L',54,76);
  p.fillText('SIDE  C',654,76); p.fillRect(54,94,692,2);
  p.beginPath(); p.arc(233,349,110,0,TAU); p.fillStyle='#c18b55'; p.fill();
  p.save(); p.beginPath(); p.rect(35,106,730,596); p.clip();
  const hills=[
    [490,80,'#a16b49',.011],[528,86,'#805840',.014],[601,76,'#513d31',.010],[660,60,'#332e2b',.016]
  ];
  for(const [base,h,color,f] of hills) {
    p.beginPath(); p.moveTo(27,723);
    for(let x=27;x<=778;x+=6) p.lineTo(x,base-h*(.64*Math.sin(x*f)+.31*Math.sin(x*f*2.6+base)+.18*Math.sin(x*f*4.3)));
    p.lineTo(778,723); p.closePath(); p.fillStyle=color; p.fill();
  }
  p.strokeStyle='#e8c591'; p.lineWidth=7;
  p.beginPath(); p.moveTo(41,583); p.bezierCurveTo(120,568,144,459,220,477);
  p.bezierCurveTo(278,500,283,403,357,401); p.bezierCurveTo(426,403,438,358,496,364); p.stroke();
  for(const [x,y,w] of [[141,518,27],[284,463,23],[402,392,20]]) {
    p.fillStyle='#4e3023'; p.fillRect(x-w/2,y-w*.88,w,w);
    p.fillStyle=paper; p.fillRect(x-w*.65,y-w,w*1.3,5);
    for(const dx of [-.48,0,.48]) p.fillRect(x+dx*w-2,y-w-5,5,5);
  }
  p.restore();
  p.textAlign='center'; p.fillStyle='#f6e4bd'; p.font='72px "Noto Serif CJK SC","Songti SC",serif';
  const chars=[...title]; chars.forEach((ch,i)=>p.fillText(ch,645,211+i*Math.min(92,350/chars.length)));
  p.textAlign='left'; p.fillStyle=paper; p.fillRect(54,708,692,2);
  p.font='25px "Noto Serif CJK SC",serif'; p.fillText(artist,54,751);
  p.font='italic 25px Georgia,serif'; p.textAlign='right'; p.fillText('The Mountain Pass',746,751);
  return c;
}

function heightAt(x,z) {
  const radius=Math.hypot(x/1.46,z/1.29);
  const edge=smooth((1-radius)/.22);
  const peaks=[[-.69,-.52,.76,.55,.42],[-.16,-.69,1.21,.39,.40],[.44,-.58,.94,.43,.38],
    [.85,-.13,.79,.47,.47],[-.97,-.04,.53,.36,.55],[-.25,.07,.35,.78,.36]];
  let h=0;
  for(const [cx,cz,top,wx,wz] of peaks) {
    const sx=(x-cx+.046*Math.sin(z*9+cx*4))/wx;
    const sz=(z-cz+.056*Math.sin(x*7-cz*3))/wz;
    const d=Math.hypot(sx,sz+.22*sx);
    h=Math.max(h,top*Math.exp(-1.75*d*d)*(.94+.048*Math.sin(14*x+5*z)));
  }
  const ridges=.024*Math.sin(x*23+z*15)+.016*Math.cos(z*33-x*12);
  return Math.max(.012,(.13+h+ridges)*edge+.018);
}

function terrain(root) {
  const rings=21, segments=84, vertices=[], colors=[], indices=[], births=[];
  const dark=new T.Color(0x31433b), grass=new T.Color(0x637248), rock=new T.Color(0x978771);
  for(let j=0;j<=rings;j++) for(let i=0;i<=segments;i++) {
    const a=i*TAU/segments, r=j/rings;
    const edge=1+.032*Math.sin(5*a)+.02*Math.cos(9*a);
    const x=1.46*r*edge*Math.cos(a), z=1.29*r*edge*Math.sin(a);
    const y=heightAt(x,z);
    vertices.push(x,y,z);
    births.push(1.0+2.7*r+1.7*(x+1.46)/2.92+2.2*Math.max(0,-z));
    const hue=dark.clone().lerp(grass,Math.min(.93,.29+y*.62)).lerp(rock,Math.max(0,Math.min(.87,(y-.24)*1.34+.11*Math.cos(13*x+9*z))));
    hue.multiplyScalar(.92+.065*Math.sin(i*.87+j*.72));
    colors.push(hue.r,hue.g,hue.b);
    if(j && i) {
      const d=j*(segments+1)+i, c=d-1,b=d-segments-1,a=b-1;
      indices.push(a,b,c,c,b,d);
    }
  }
  const geom=new T.BufferGeometry();
  geom.setIndex(indices); geom.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3)); geom.computeVertexNormals();
  const mesh=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.92,flatShading:true,side:T.DoubleSide}));
  root.add(mesh);
  let lastTime=Infinity;
  return time=>{
    if(time>15 && lastTime>15 && Number.isFinite(lastTime)) return;
    const pos=geom.attributes.position;
    for(let i=0;i<births.length;i++) {
      const spread=smooth((time-births[i])/2.6);
      const lift=smooth((time-births[i]-.25)/(3.8+vertices[3*i+1]*2));
      pos.setXYZ(i,vertices[3*i]*spread,.003*spread+vertices[3*i+1]*lift,vertices[3*i+2]*spread);
    }
    mesh.visible=time>=1;
    pos.needsUpdate=true; lastTime=time;
  };
}

// A brick course shares a draw call. Its own pivot lets it settle before the next course rises.
function masonry(parent, mat, stones) {
  const geometries=stones.map(([x,y,z,w,h,d])=>{
    const g=new T.BoxGeometry(w,h,d); g.translate(x,y,z); return g;
  });
  const merged=mergeGeometries(geometries);
  geometries.forEach(g=>g.dispose());
  const mesh=new T.Mesh(merged,mat);
  parent.add(mesh); return mesh;
}

export function buildFrontier(rotor,{group,rod,cylinder,ball,paint}) {
  const root=group(rotor,0,.203,0);
  const earth=terrain(root);
  const foot=paint(0x716049,.85), stone=paint(0xb8a180,.85), trim=paint(0xe2c9a0,.78);
  const red=paint(0x98391f,.45), timber=paint(0x49372d,.64), tile=paint(0x39484b,.62);
  const bronze=paint(0xb18b52,.32,.43), skin=paint(0xe8cea0,.64);
  const builds=[];
  function grow(obj,start,length,axis='y') { builds.push({obj,start,length,axis}); }
  function atGround(x,z) { return group(root,x,heightAt(x,z),z); }

  const route=[[-1.28,.10],[-1.09,-.12],[-.86,-.32],[-.64,-.42],[-.42,-.36],[-.22,-.20],
    [.02,-.09],[.24,-.09],[.47,-.21],[.66,-.30],[.84,-.18],[1.00,.00],[1.08,.21]];
  for(let i=0;i<route.length-1;i++) {
    const [x0,z0]=route[i],[x1,z1]=route[i+1];
    const dx=x1-x0,dz=z1-z0,length=Math.hypot(dx,dz)+.045;
    const base=atGround((x0+x1)/2,(z0+z1)/2);
    base.rotation.y=-Math.atan2(dz,dx);
    const start=8.5+i*1.05;
    const embankment=masonry(base,foot,[[0,-.055,0,length,.18,.207]]);
    grow(embankment,start,1.25);
    for(let row=0;row<3;row++) {
      const pieces=[];
      for(let n=0;n<4;n++) pieces.push([(n-1.5)*length/4,.067,0,length/4-.004,.127,.19-row*.012]);
      const course=group(base,0,.027+row*.080,0);
      masonry(course,row%2?stone:trim,pieces); grow(course,start+.33+row*.35,1.03);
    }
    const walk=group(base,0,.312,0);
    masonry(walk,foot,[[0,.012,0,length,.027,.204]]);
    const teeth=[];
    for(const side of [-1,1]) for(let n=0;n<3;n++)
      teeth.push([(n-1)*length/3,.052,side*.089,length/5,.082,.035]);
    masonry(walk,stone,teeth); grow(walk,start+1.48,.93);
  }

  function tower(x,z,start,scale,roof) {
    const base=atGround(x,z);
    base.scale.setScalar(scale);
    const levels=[[.50,.12,foot],[.45,.34,stone],[.47,.05,trim],[.42,.21,stone],[.50,.07,foot]];
    let y=0;
    for(const [index,[w,h,mat]] of levels.entries()) {
      const part=group(base,0,y,0); const blocks=[];
      if(index===1) {
        for(const side of [-1,1]) blocks.push([side*.153,h/2,0,.14,h,w]);
        blocks.push([0,h*.86,0,.18,h*.28,w]);
      } else blocks.push([0,h/2,0,w,h,w]);
      masonry(part,mat,blocks);
      grow(part,start+index*.55,1.35); y+=h;
    }
    const parapet=group(base,0,y,0), merlons=[];
    for(const side of [-1,1]) for(const offset of [-.17,0,.17]) {
      merlons.push([offset,.06,side*.216,.10,.12,.057]);
      merlons.push([side*.216,.06,offset,.057,.12,.10]);
    }
    masonry(parapet,trim,merlons); grow(parapet,start+3.0,1.1);
    // Timber windows and a projecting, ridged hip roof identify the main pass.
    if(roof) {
      const hall=group(base,0,y+.016,0);
      masonry(hall,timber,[-1,1].flatMap(a=>[-1,1].map(b=>[a*.15,.118,b*.15,.042,.236,.042])));
      masonry(hall,red,[[0,.220,0,.42,.056,.42]]);
      grow(hall,start+3.65,1.24);
      const roofGroup=group(base,0,y+.247,0);
      const g=new T.BufferGeometry();
      const v=[],idx=[];
      for(let tier=0;tier<3;tier++) for(let k=0;k<8;k++) {
        const xy=[[-1,-1],[0,-1],[1,-1],[1,0],[1,1],[0,1],[-1,1],[-1,0]][k];
        const r=[.325,.216,.044][tier];
        v.push(xy[0]*r,[.023,.092,.188][tier]+(k%2===0&&tier===0?.046:0),xy[1]*r);
        if(tier<2) {const a=tier*8+k,b=tier*8+(k+1)%8;idx.push(a,b,a+8,b,b+8,a+8);}
      }
      g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();
      const roofMat=tile.clone(); roofMat.side=T.DoubleSide;
      roofGroup.add(new T.Mesh(g,roofMat));
      for(const a of [-1,1]) for(const b of [-1,1]) {
        rod(roofGroup,[a*.31,.071,b*.31],[a*.18,.099,b*.18],.012,bronze);
        rod(roofGroup,[a*.18,.099,b*.18],[a*.045,.19,b*.045],.011,tile);
      }
      rod(roofGroup,[-.14,.19,0],[.14,.19,0],.015,bronze);
      grow(roofGroup,start+4.7,1.48);
    }
    return heightAt(x,z)+(y+(roof?.42:.12))*scale;
  }
  tower(-.83,-.34,14,.74,false);
  const mainTop=tower(.12,-.09,20.2,1.07,true);
  tower(.84,-.18,27,.79,false);

  // Wind-shaped pines establish the scale of the parapets and root into the relief.
  const pineMat=paint(0x2b493e,.91), sunlitNeedles=paint(0x546747,.88);
  for(const [i,[x,z,h]] of [[-.95,.31,.37],[-.82,.43,.24],[-1.1,.06,.33],
    [-.63,.58,.36],[-.51,.64,.24],[-.28,.48,.24],[.69,.30,.30],[1.09,-.12,.28],
    [.80,-.56,.27],[-.61,-.71,.26],[-.39,-.64,.24],[.04,-.72,.23]].entries()) {
    const tree=atGround(x,z), lean=(i%2 ? 1 : -1)*h*.15;
    rod(tree,[0,0,0],[lean,h*.91,0],h*.043,timber);
    for(let k=0;k<4;k++) {
      const a=i*2.37+k*1.86, length=h*(.31-.046*k), y=h*(.36+.17*k);
      const dx=length*Math.cos(a), dz=length*Math.sin(a), off=y*lean/h;
      rod(tree,[off*.85,y-.06*h,0],[off+dx,y+.06*h,dz],h*.023,timber);
      const tuft=ball(tree,[off+dx,y+.11*h,dz],[length*1.19,h*.094,length*.83],k%2 ? pineMat : sunlitNeedles);
      tuft.rotation.y=-a;
    }
    grow(tree,7+i*1.52,2.45);
  }

  const flags=[];
  function banner(x,y,z,start,length) {
    const mast=group(root,x,y,z);
    rod(mast,[0,0,0],[0,.55,0],.012,bronze);
    ball(mast,[0,.565,0],[.023,.030,.023],bronze); grow(mast,start,1.22);
    const cloth=new T.PlaneGeometry(1,1,19,6);
    const orig=cloth.attributes.position.array.slice();
    const clothMat=new T.MeshStandardMaterial({color:0xb83223,roughness:.66,side:T.DoubleSide,metalness:.035});
    const flag=new T.Mesh(cloth,clothMat); flag.frustumCulled=false;
    mast.add(flag); flags.push({flag,orig,start:start+1,length});
  }
  banner(.12,mainTop,-.09,34.5,.58);
  banner(-.78,heightAt(-.83,-.34)+.68,-.34,38.5,.38);
  banner(.87,heightAt(.84,-.18)+.70,-.18,42,.40);

  const drum=group(root,.48,heightAt(.48,.78)+.026,.78);
  const stand=masonry(drum,timber,[-1,1].flatMap(a=>[-1,1].map(b=>[a*.19,.08,b*.12,.058,.16,.065])));
  grow(stand,11.3,1.6);
  const body=group(drum,0,.148,0);
  cylinder(body,.276,.245,.11,[0,.055,0],red);
  cylinder(body,.247,.276,.18,[0,.20,0],red);
  cylinder(body,.255,.255,.026,[0,.304,0],bronze);
  cylinder(body,.24,.24,.016,[0,.323,0],skin);
  for(let k=0;k<15;k++) {
    const a=k*TAU/15;
    rod(body,[.244*Math.cos(a),.03,.244*Math.sin(a)],[.255*Math.cos(a+.27),.274,.255*Math.sin(a+.27)],.009,bronze);
  }
  grow(body,13.0,2.5);
  const sticks=[];
  for(const side of [-1,1]) {
    const pivot=group(drum,side*.385,.68,.035*side);
    rod(pivot,[0,0,0],[-side*.303,-.179,0],.018,timber);
    ball(pivot,[-side*.303,-.179,0],[.046,.035,.042],red);
    sticks.push(pivot);
  }
  let oldScore, alternate;
  return (time,score,spin) => {
    // A slow-moving central bearing keeps the drum visible as the record turns.
    root.rotation.y=-spin-.12+.24*Math.sin(time*.080);
    earth(time);
    for(const {obj,start,length,axis} of builds) {
      const f=smooth((time-start)/length); obj.visible=f>.001; obj.scale[axis]=Math.max(.0001,f);
    }
    for(const {flag,orig,start,length} of flags) {
      const spread=smooth((time-start)/2.45); flag.visible=spread>.001;
      const pos=flag.geometry.attributes.position;
      if(!flag.visible) continue;
      for(let i=0;i<pos.count;i++) {
        const u=orig[i*3]+.5, v=orig[i*3+1];
        pos.setXYZ(i,u*length*spread,.416+v*.215*(1-.22*u)-.06*u+.035*Math.sin(8*u-4*time)*u,
          .100*u*Math.sin(6.4*u-4*time)+.020*u*Math.sin(12*u-6*time));
      }
      pos.needsUpdate=true; flag.geometry.computeVertexNormals();
    }
    if(score!==oldScore) {
      oldScore=score; alternate=[[],[]];
      score.attacks.forEach((t,i)=>alternate[i%2].push(t));
    }
    sticks.forEach((stick,i)=>{
      const reveal=smooth((time-15.1-i*.38)/1.5);stick.visible=reveal>.001;
      stick.scale.setScalar(Math.max(.001,reveal));
      const hit=pulse(time,alternate[i],.15,.22);
      stick.rotation.z=(i ? -1 : 1)*.91*(1-hit);
    });
  };
}
