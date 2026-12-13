// Shared Seoul fleet body and animated pedestrian rig. The livery, light bar
// and uniform are local variants, never edits to the shared meshes or atlas.
import * as THREE from 'three';
import { crowdBatch, prepareCrowdRun } from '../crowd.js';
import { createDriverFigure } from '../drive/driver.js';

function lamp(parent, shape, color, x, y, z, opt={}) {
  const material = new THREE.MeshBasicMaterial({color, toneMapped:false, ...opt});
  material.defines = { BANPO_RIGID:1 };
  const mesh = new THREE.Mesh(shape, material);
  mesh.position.set(x,y,z);
  parent.add(mesh);
  return mesh;
}

function canvasMap(width,height,paint) {
  const canvas = globalThis.document?.createElement('canvas');
  if (!canvas) return null;
  canvas.width = width; canvas.height = height;
  paint(canvas.getContext('2d'));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function markCar(car) {
  if (car.patrolLights) return car.patrolLights;
  const {group} = car;
  car.patrol = true;
  car.name = group.name = '순찰차';
  let driver;
  const paint = group.children[0];
  const label = canvasMap(512,128,g => {
    g.fillStyle = 'white';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 97px "Noto Sans KR", sans-serif';
    g.fillText('경   찰',256,60);
  });
  // Project the paint directly onto the curved door skins and bonnet.
  const shared = paint.material;
  paint.material = shared.clone();
  // Three r160 clone() drops custom defines. Keep the terrain offset on the
  // group only, otherwise the paint separates from the body on sloped roads.
  paint.material.defines = {...shared.defines};
  paint.material.customProgramCacheKey = () => 'patrol-livery';
  paint.material.onBeforeCompile = s => {
    s.uniforms.patrolLabel = { value:label };
    s.vertexShader = 'varying vec3 panel;\n' + s.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npanel=position;');
    s.fragmentShader = 'varying vec3 panel; uniform sampler2D patrolLabel;\n'+s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (panel.y < 1.02) {
          bool hood = abs(panel.x) < .72 && panel.z > 1.02 && panel.y > .73;
          float stripe = panel.y + clamp(panel.z + .86, -.7, .0) * .26;
          bool side = abs(panel.x) > .72 && stripe > .35 && stripe < .89;
          if (hood || side) {
            vec3 blue = vec3(.006,.103,.493);
            vec2 at = hood ? vec2(.5-panel.x*.82, .5+(1.62-panel.z)*2.8)
                           : vec2(.5 - sign(panel.x)*panel.z*.64, .5+(stripe-.62)*2.38);
            float ink = all(lessThan(abs(at-.5),vec2(.5))) ? texture2D(patrolLabel,at).a : .0;
            diffuseColor.rgb *= mix(blue, vec3(1.), ink);
          }
          if (abs(panel.x) > .72 && abs(stripe-.88)<.018) diffuseColor.rgb *= vec3(1.,.66,.045);
        }`);
  };
  const bar = new THREE.BoxGeometry(1.29,.06,.3);
  lamp(group,bar,0x202940,0,1.474,-.25);
  lamp(group,new THREE.BoxGeometry(.31,.105,.25),0xecf3f7,0,1.55,-.25);
  const glow = canvasMap(64,64,g => {
    const c = g.createRadialGradient(32,32,0,32,32,32);
    c.addColorStop(0,'#fff'); c.addColorStop(.26,'#ffffff61'); c.addColorStop(1,'#ffffff00');
    g.fillStyle = c; g.fillRect(0,0,64,64);
  });
  const lights = [-1,1].map(side => {
    const tint = new THREE.Color(side===1 ? 0xff1628 : 0x168fff);
    const lens = lamp(group,new THREE.BoxGeometry(.474,.115,.28),tint,side*.395,1.56,-.25);
    const settings = { map:glow, transparent:true, depthWrite:false, blending:THREE.AdditiveBlending };
    const halo = lamp(group,new THREE.PlaneGeometry(1.55,1.55),tint,side*.44,1.62,-.25,settings);
    const pool = lamp(group,new THREE.PlaneGeometry(4.2,6),tint,side*1.22,.09,0,settings);
    pool.rotation.x = -Math.PI/2;
    return {lens, halo, pool, tint};
  });
  const inv = new THREE.Quaternion();
  car.patrolLights = (time,camera,seated=false) => {
    paint.material.envMapIntensity = shared.envMapIntensity;
    if (camera && seated) {
      driver ??= createDriverFigure(THREE);
      if (!driver.mesh.parent) group.add(driver.mesh);
      driver.update(car,true,camera);
    } else if (driver?.mesh.parent) driver.mesh.removeFromParent();
    for (let i=0;i<lights.length;i++) {
      const {lens, halo, pool, tint} = lights[i];
      const strength = .5+.48*Math.sin(2*Math.PI*1.65*time + i*Math.PI);
      lens.material.color.copy(tint).multiplyScalar(.24+strength);
      halo.material.opacity = strength;
      pool.material.opacity = strength*.66;
      if (camera) halo.quaternion.copy(inv.copy(group.quaternion).invert()).multiply(camera.quaternion);
    }
  };
  return car.patrolLights;
}

// Add a peaked cap to this batch only. It follows the existing head bone in
// every clip, including the run and the idle turn.
function addCap(geometry) {
  const pieces = [
    new THREE.CylinderGeometry(.098,.113,.084,16).scale(1,1,1.22).translate(0,1.747,-.006),
    new THREE.CylinderGeometry(.090,.090,.012,16).scale(1,1,.79).translate(0,1.705,.093),
    new THREE.BoxGeometry(.036,.029,.014).translate(0,1.746,.125),
  ];
  const base = geometry.attributes.position.count;
  const count = pieces.reduce((n,g)=>n+g.attributes.position.count,base);
  const old = geometry.index.array, indices = Array.from(old);
  const attrs = ['position','normal','uv','skinIndex','skinWeight','role'];
  for (const key of attrs) {
    const a = geometry.attributes[key], array = new a.array.constructor(count*a.itemSize);
    array.set(a.array);
    geometry.setAttribute(key,new THREE.BufferAttribute(array,a.itemSize,a.normalized));
  }
  const a = geometry.attributes;
  let start = base;
  for (const [j,g] of pieces.entries()) {
    for (let k=0;k<g.attributes.position.count;k++) {
      a.position.copyAt(start+k,g.attributes.position,k);
      const n = g.attributes.normal;
      a.normal.setXYZ(start+k,n.getX(k),n.getY(k),n.getZ(k));
      a.skinIndex.setX(start+k,5);
      a.skinWeight.setX(start+k,1);
      a.role.setX(start+k,7);
      a.uv.setX(start+k,j===2 ? 1 : 0);
    }
    for (const n of g.index.array) indices.push(start+n);
    start += g.attributes.position.count;
    g.dispose();
  }
  geometry.setIndex(indices);
}

export function createOfficer(group) {
  const batch = crowdBatch(THREE,0,1,{rigid:true,street:true}), mesh = batch.mesh;
  mesh.name = '현장 경찰관';
  mesh.frustumCulled = false;
  mesh.userData.dynamic = true;
  batch.dress(0,17,{shirt:0x19294c,pants:0x18253c});
  addCap(mesh.geometry);
  const original = mesh.material;
  mesh.material = original.clone();
  mesh.material.defines = {...original.defines};
  const badge = canvasMap(256,96,g => {
    g.fillStyle = 'white';
    g.font = 'bold 78px "Noto Sans KR", sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText('경 찰',128,44);
  });
  mesh.material.customProgramCacheKey = () => 'patrol-uniform';
  mesh.material.onBeforeCompile = s => {
    original.onBeforeCompile(s);
    s.uniforms.uniformLabel = {value:badge};
    s.vertexShader = 'varying vec4 outfit;\n'+s.vertexShader.replace('#include <project_vertex>',`
      outfit = vec4(position, role);
      if (peopleRole == 7 || peopleRole == 5) {
        vPeopleGrey = -1.;
        vPeopleTint = peopleRole == 7 && uv.x>.5 ? vec3(1.,.67,.08) : vec3(.009,.018,.049);
      }
      #include <project_vertex>`);
    s.fragmentShader = 'varying vec4 outfit; uniform sampler2D uniformLabel;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        if (abs(outfit.w-3.)<.25 && abs(outfit.x)<.182 && outfit.y>1.065 && outfit.y<1.465) {
          vec3 fabric = vec3(.73,.94,.033);
          if (abs(outfit.y-1.185)<.023 || abs(outfit.y-1.127)<.014) fabric = vec3(.84,.93,.94);
          if (abs(outfit.y-1.334)<.065) {
            vec2 uvTag = vec2(.5+sign(outfit.z)*outfit.x*3.45,.5+(outfit.y-1.334)*9.2);
            float ink = all(lessThan(abs(uvTag-.5),vec2(.5))) ? texture2D(uniformLabel,uvTag).a : .0;
            fabric = mix(vec3(.005,.021,.071),vec3(1.),ink);
          }
          diffuseColor.rgb = fabric;
        }`);
  };
  group.add(mesh);
  const matrix = new THREE.Matrix4(), stride = batch.model.speed * batch.model.clips.walk.duration;
  let run;
  prepareCrowdRun(THREE).then(clip => { run = clip; });
  return { mesh, draw(p,rise,travel) {
    // Keep the footfalls tied to actual travel, even around a tight corner.
    const running = run && p.speed > 2.6;
    p.phase = (p.phase + travel / (running ? run.stride : stride)) % 1;
    p.clip = !travel ? 'idle' : running ? 'run' : 'walk';
    if (p.clip === 'run') {
      batch.anim.setXYZW(0,run.start * 100 + run.frames,0,p.phase,0);
      batch.anim.needsUpdate = true;
    } else if (travel) batch.play(0,'walk',p.phase,0);
    else batch.play(0,'idle',.23);
    mesh.visible = true;
    matrix.makeRotationY(p.yaw).setPosition(p.x,p.y+rise+(travel ? .02 : .007),p.z);
    mesh.setMatrixAt(0,matrix);
    mesh.instanceMatrix.needsUpdate = true;
  }};
}
