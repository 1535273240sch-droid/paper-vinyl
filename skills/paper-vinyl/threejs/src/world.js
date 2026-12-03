import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { pulse, smooth } from './score.js';
import { sleeveArt } from './sleeve.js';
import { buildFrontier, passSleeve } from './frontier.js';
import { buildPorcelain, porcelainSleeve } from './porcelain.js';

const TAU = Math.PI * 2;
const paint = (color, roughness = .52, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });

function add(parent, geometry, material, x, y, z) {
  const mesh = new T.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function box(parent, size, at, mat, radius = .02) {
  return add(parent, new RoundedBoxGeometry(...size, 2, radius), mat, ...at);
}

function cylinder(parent, top, bottom, height, at, mat, segments = 48) {
  return add(parent, new T.CylinderGeometry(top, bottom, height, segments), mat, ...at);
}

function group(parent, x, y, z) {
  const part = new T.Group();
  part.position.set(x, y, z);
  parent.add(part);
  return part;
}

function rod(parent, start, end, radius, material) {
  const a = new T.Vector3(...start), b = new T.Vector3(...end);
  const delta = b.clone().sub(a);
  const piece = cylinder(parent, radius, radius, delta.length(), a.lerp(b, .5).toArray(), material, 20);
  piece.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.normalize());
  return piece;
}

function ball(parent, at, scale, material) {
  const piece = add(parent, new T.SphereGeometry(1, 24, 16), material, ...at);
  piece.scale.set(...scale);
  return piece;
}

function texture(canvas) {
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

function lettering(parent, text, at, width, color) {
  const c = document.createElement('canvas');
  c.width = 640; c.height = 96;
  const pen = c.getContext('2d');
  pen.fillStyle = color;
  pen.font = 'bold 64px sans-serif';
  pen.textAlign = 'center';
  pen.fillText(text, 320, 70, 630);
  const sign = add(parent, new T.PlaneGeometry(width, width * 96 / 640),
    new T.MeshBasicMaterial({ map: texture(c), transparent: true, depthWrite: false }), ...at);
  sign.castShadow = false;
  return sign;
}

function leaf(parent, at, length, angle, material) {
  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.Float32BufferAttribute([
    0,0,0, .39,.05,.18, .74,.10,.14, 1,.13,0, .7,.05,-.15, .35,.01,-.17, .48,.13,0
  ], 3));
  geo.setIndex([0,6,1, 1,6,2, 2,6,3, 3,6,4, 4,6,5, 5,6,0]);
  geo.computeVertexNormals();
  const item = add(parent, geo, material, ...at);
  item.scale.setScalar(length);
  item.rotation.y = angle;
  return item;
}

export function createWorld(canvas, { film = false, porcelain = false, frontier = false, credits = {} } = {}) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: film });
  renderer.setPixelRatio(film ? 1 : Math.min(devicePixelRatio || 1, 1.8));
  renderer.shadowMap.enabled = !frontier;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .91;
  const darkStudio = porcelain || frontier;
  const scene = new T.Scene();
  scene.background = new T.Color(darkStudio ? 0x000000 : 0xc2d1c4);
  scene.fog = darkStudio ? null : new T.FogExp2(0xc2d1c4, .032);
  const env = new RoomEnvironment();
  const pmrem = new T.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(env, .035).texture;
  scene.environmentIntensity = .42;
  env.dispose(); pmrem.dispose();
  const camera = new T.OrthographicCamera(-4, 4, 3, -3, .1, 80);
  const ink = paint(frontier ? 0x33231f : porcelain ? 0x192f4c : 0x173e36), green = paint(frontier ? 0x813a27 : porcelain ? 0x284972 : 0x206756, .3, .21), dark = paint(0x242c2b);
  const cream = paint(frontier ? 0xc9b89e : 0xf0e2c4, .4), silver = paint(0xc8cbc5, .25, .84);
  const brass = paint(0xd2a85d, .27, .64), orange = paint(0xf76d22, .35);
  const wood = paint(0x865839, .65), black = paint(0x12191a, .24, .25);
  const leafGreen = paint(0x39794b), leafLight = paint(0x7d9955);
  leafGreen.side = leafLight.side = T.DoubleSide;

  scene.add(new T.HemisphereLight(porcelain ? 0xf6f8ff : 0xfff4dc, darkStudio ? 0xb4becc : 0x91a698, .82));
  const sun = new T.DirectionalLight(porcelain ? 0xfff6e9 : 0xffe6be, 2.4);
  sun.position.set(-3.5, 8.5, 4.5);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {left:-5.6, right:5.6, top:5.6, bottom:-5.6, near:1, far:20});
  sun.shadow.mapSize.setScalar(porcelain ? 1024 : 2048);
  sun.shadow.normalBias = .012;
  sun.shadow.bias = -.00018;
  scene.add(sun);
  const floor = add(scene, new T.PlaneGeometry(160,160), darkStudio ? new T.MeshBasicMaterial({color:0}) : paint(0xabc0ae, .9), 0, -.02, 0);
  floor.rotation.x = -Math.PI / 2;

  // The jacket rests in a shallow oak display rail, behind the deck.
  const jacket = group(scene, -2.72, 1.42, -1.36);
  jacket.rotation.set(-.13, .10, -.045);
  box(jacket, [2.77,2.77,.085], [0,0,0], cream);
  const cover = frontier ? passSleeve(credits.title, credits.artist) : porcelain ? porcelainSleeve() : sleeveArt();
  const jacketInk = new T.MeshStandardMaterial({map:texture(cover), roughness:.9});
  add(jacket, new T.PlaneGeometry(2.75,2.75), jacketInk, 0,0,.047);
  box(scene, [2.91,.16,.36], [-2.72,.07,-1.18], wood, .04).rotation.y = .10;

  const deck = group(scene, .18, 0, .15);
  for (const x of [-2.24,2.24]) for (const z of [-1.48,1.48])
    cylinder(deck,.22,.19,.19,[x,.095,z],dark);
  box(deck, [5.5,.29,3.87], [0,.30,0], ink, .12);
  box(deck, [5.52,.17,3.89], [0,.46,0], green, .075);
  box(deck, [5.49,.045,3.86], [0,.547,0], brass, .021);
  box(deck, [5.43,.13,3.80], [0,.615,0], cream, .06);
  lettering(deck, 'P A P E R   V I N Y L', [-1.52,.36,1.946], 1.27, '#e9d7a7');

  const rotor = group(deck, -.43,.685,0);
  cylinder(rotor,1.79,1.76,.095,[0,.05,0],silver,112);
  cylinder(rotor,1.775,1.775,.09,[0,.12,0],black,112);
  const lines = [];
  for (let i = 0; i < 41; i++) {
    const groove = new T.TorusGeometry(.54 + i * .030, .003 + (i % 4 === 0 ? .002 : 0), 5, 112);
    groove.rotateX(Math.PI/2); lines.push(groove);
  }
  add(rotor, mergeGeometries(lines), paint(0x34413e,.34,.47),0,.166,0);
  lines.forEach(line => line.dispose());
  cylinder(rotor,.85,.87,.022,[0,.174,0],darkStudio ? ink : orange);
  cylinder(rotor,.78,.78,.02,[0,.192,0],cream);

  function buildDayPress() {
    const press = group(rotor,-.1,.21,0);
    press.rotation.y = -.23;
    box(press,[1.24,.11,.76],[.04,.055,0],ink,.05);
    box(press,[1.20,.12,.72],[.04,.16,0],green,.05);
    for (const z of [-.18,.18]) {
      rod(press,[-.41,.20,z],[-.46,1.17,z],.079,green);
      ball(press,[-.46,1.17,z],[.13,.13,.07],green);
    }
    rod(press,[-.46,1.17,-.26],[-.46,1.17,.26],.07,brass);
    cylinder(press,.34,.21,.17,[.18,.31,0],silver);
    cylinder(press,.34,.33,.045,[.18,.41,0],cream);
    const fruit = ball(press,[.18,.43,0],[.267,.20,.267],orange);
    const lever = group(press,-.46,1.17,0);
    rod(lever,[-.08,0,0],[.94,.035,0],.060,brass);
    rod(lever,[.87,.035,0],[1.27,.078,0],.091,orange);
    ball(lever,[1.27,.078,0],[.09,.09,.09],orange);
    const piston = group(press,.18,0,0);
    cylinder(piston,.048,.048,.43,[0,.27,0],silver);
    cylinder(piston,.13,.28,.18,[0,.09,0],green);
    cylinder(piston,.285,.285,.035,[0,.005,0],brass);

    const foliage = [];
    for (const [x,z,dir] of [[-.57,.5,2.3],[-.70,-.36,-2.4],[.24,-.55,-1.0]]) {
      const branch = group(press,x,.015,z);
      branch.rotation.y = dir;
      rod(branch,[0,0,0],[.62,.22,0],.020,wood);
      for (let i=0;i<4;i++) {
        const blade = leaf(branch,[.10 + i*.11,.055+i*.045,0],.46-i*.035,(i%2?1:-1)*.62,i%2?leafLight:leafGreen);
        foliage.push(blade);
      }
      ball(branch,[.36,.12,.10],[.13,.13,.13],orange);
    }

    const crate = group(press,-.87,0,.48);
    crate.rotation.y = .32;
    const slat = paint(0xb78347,.73);
    box(crate,[.61,.04,.43],[0,.025,0],wood);
    for (const x of [-.28,.28]) box(crate,[.045,.20,.42],[x,.12,0],slat);
    for (const z of [-.20,.20]) for (const y of [.075,.18])
      box(crate,[.60,.068,.03],[0,y,z],slat,.009);
    for (const [x,y,z] of [[-.13,.16,.05],[.09,.15,-.06],[.15,.18,.10],[-.04,.29,0]]) {
      ball(crate,[x,y,z],[.112,.113,.11],orange);
      leaf(crate,[x,y+.107,z],.11,x*10,leafGreen);
    }
    const cup = group(press,.55,0,.47);
    cylinder(cup,.105,.082,.20,[0,.11,0],new T.MeshStandardMaterial({color:0xe4f4e8,transparent:true,opacity:.38,roughness:.14}));
    cylinder(cup,.091,.078,.116,[0,.075,0],paint(0xf6a634,.30));
    const lip = add(cup,new T.TorusGeometry(.102,.008,8,40),cream,0,.213,0);
    lip.rotation.x = Math.PI/2;
    rod(press,[.28,.33,.09],[.50,.32,.40],.027,silver);
    return (time,score) => {
      const hit = pulse(time,score.attacks,.19,.26);
      const phi = .62*(1-hit);
      lever.rotation.z = phi;
      piston.position.y = .614 + .64*Math.tan(phi);
      fruit.scale.y = .20-.018*hit;
      const reply = pulse(time,score.replies,.09,.20);
      foliage.forEach((blade,i) => { blade.rotation.z = .08 + (i%3)*.05 + .37*reply; });
    };
  }
  const animate = frontier
    ? buildFrontier(rotor, {group, rod, cylinder, ball, paint})
    : porcelain
    ? buildPorcelain(rotor, {group, rod, cylinder, ball, texture, paint})
    : buildDayPress();

  // Tonearm, counterweight, cue bearing and cartridge sit outside the disc's swept volume.
  const pivot = [1.93,.69,-1.08];
  cylinder(deck,.32,.34,.09,[pivot[0],.72,pivot[2]],ink);
  cylinder(deck,.24,.26,.24,[pivot[0],.88,pivot[2]],silver);
  const arm = group(deck,pivot[0],1.01,pivot[2]);
  rod(arm,[.12,0,-.32],[-.12,0,.83],.053,silver);
  rod(arm,[-.12,0,.83],[-.68,-.035,1.42],.053,silver);
  rod(arm,[.08,0,-.27],[.17,0,-.52],.134,dark);
  box(arm,[.22,.12,.36],[-.70,-.052,1.48],green,.035).rotation.y = -.65;
  rod(arm,[-.73,-.10,1.53],[-.77,-.16,1.59],.012,brass);
  for (const [z,r] of [[.98,.19],[1.48,.14]]) {
    cylinder(deck,r+.02,r+.03,.04,[2.12,.70,z],brass);
    cylinder(deck,r,r,.12,[2.12,.775,z],ink);
    box(deck,[.022,.008,r*.78],[2.12,.838,z+.04],cream,.002);
  }
  const mark = lettering(deck,frontier ? 'M O U N T A I N   P A S S' : porcelain ? 'P O R C E L A I N' : 'D A Y   P R E S S',[1.94,.687,.39],.98,'#243e35');
  mark.rotation.x = -Math.PI/2;

  // Fit the actual deck and jacket in camera space, including portrait canvases.
  const direction = new T.Vector3(4.2,5.85,10.8);
  camera.position.copy(direction);
  camera.lookAt(0,0,0);
  camera.updateMatrixWorld();
  scene.updateMatrixWorld(true);
  const bounds = new T.Box3(), point = new T.Vector3();
  scene.traverse(obj => {
    if (!obj.isMesh || obj === floor) return;
    const pos = obj.geometry.attributes.position;
    for (let i=0; i<pos.count; i++) {
      point.fromBufferAttribute(pos,i).applyMatrix4(obj.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
      bounds.expandByPoint(point);
    }
  });
  const center = bounds.getCenter(new T.Vector3()).applyMatrix4(camera.matrixWorld);
  const size = bounds.getSize(new T.Vector3());
  let detail = false, width = 1, height = 1;
  function frameCamera() {
    const reserved = frontier ? Math.round(width*.355) : 0;
    const aspect = (width-reserved) / height;
    renderer.setViewport(reserved,0,width-reserved,height);
    const span = detail ? Math.max(3.05,4.36/aspect) : Math.max(size.y*(porcelain ? 1.43 : 1.22),size.x*(frontier ? 1.055 : 1.15)/aspect);
    camera.left = -span*aspect/2; camera.right = -camera.left;
    camera.top = span*(porcelain ? .442 : .5); camera.bottom = camera.top-span;
    const focus = detail ? new T.Vector3(-.20,1.30,.14) : center;
    camera.position.copy(focus).add(direction);
    camera.lookAt(focus);
    camera.updateProjectionMatrix();
  }
  function resize(w,h) {
    width = Math.max(1,w); height = Math.max(1,h);
    renderer.setSize(width,height,false);
    frameCamera();
  }
  function draw(time, score) {
    rotor.rotation.y = -Math.max(0,time-score.land)*(porcelain ? TAU/20 : .21);
    arm.rotation.x = -.16*(1-smooth((time-score.land+.26)/.26));
    animate(time, score, rotor.rotation.y);
    renderer.render(scene,camera);
  }
  return {
    resize, draw, setDetail(value) { detail=value; frameCamera(); },
    setCredits(title,artist) {
      if (!frontier) return;
      const old=jacketInk.map;
      jacketInk.map=texture(passSleeve(title,artist)); old.dispose();
    }
  };
}
