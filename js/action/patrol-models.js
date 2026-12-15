// Shared Seoul fleet body and animated pedestrian rig. The livery, light bar
// and uniform are local variants, never edits to the shared meshes or atlas.
import * as THREE from 'three';
import { crowdBatch, prepareCrowdRun } from '../crowd.js';
import { BONE_INDEX, REST } from '../character/rig.js';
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
  let driver, passenger;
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
  car.patrolLights = (time,camera,seated=false,riding=false) => {
    paint.material.envMapIntensity = shared.envMapIntensity;
    if (camera && seated) {
      driver ??= createDriverFigure(THREE);
      if (!driver.mesh.parent) group.add(driver.mesh);
      driver.update(car,true,camera);
    } else if (driver?.mesh.parent) driver.mesh.removeFromParent();
    if (camera && riding && car.seat) {
      if (!passenger) {
        passenger = createDriverFigure(THREE);
        passenger.mesh.name = 'passenger';
        passenger.vehicle = {group,seat:[-car.seat[0],car.seat[1],car.seat[2]]};
      }
      if (!passenger.mesh.parent) group.add(passenger.mesh);
      passenger.update(passenger.vehicle,true,camera);
    } else if (passenger?.mesh.parent) passenger.mesh.removeFromParent();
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

// Attach these accents to this officer's own head and hand bones. Use the
// accent channel (6), leaving the eye shader (7) and shopping bags untouched.
function addAccessories(geometry) {
  const pieces = [], add = (g,tint,bone = BONE_INDEX.head) => pieces.push({ g, tint, bone });
  add(new THREE.CylinderGeometry(.11,.104,.067,24).scale(1,1,1.18).translate(0,1.766,-.007),.12);
  add(new THREE.CylinderGeometry(.104,.106,.03,24).scale(1,1,1.2).translate(0,1.725,-.006),0);
  add(new THREE.CylinderGeometry(.094,.094,.011,24).scale(1,1,.79).rotateX(.1).translate(0,1.715,.11),0);
  add(new THREE.CylinderGeometry(.108,.108,.006,24).scale(1,1,1.19).translate(0,1.733,-.006),1);
  add(new THREE.OctahedronGeometry(.024).scale(.9,1,.33).translate(0,1.762,.122),1);

  // One simple rounded game prop. It shares all walk, run and fall poses.
  const prop = (g,tint) => add(g.rotateX(-.54).translate(-.198,.822,.008),tint,BONE_INDEX.handR);
  prop(new THREE.CapsuleGeometry(.023,.48,4,12).translate(0,-.16,0),0);
  prop(new THREE.CylinderGeometry(.024,.024,.016,12).translate(0,-.36,0),.42);
  const base = geometry.attributes.position.count;
  const count = pieces.reduce((n,{g})=>n+g.attributes.position.count,base);
  const indices = Array.from(geometry.index.array);
  // All per-vertex buffers must grow together, including the newer baked
  // localShade. A short buffer makes WebGL discard the whole instanced draw.
  for (const [key,a] of Object.entries(geometry.attributes)) {
    if (a.isInstancedBufferAttribute) continue;
    const array = new a.array.constructor(count*a.itemSize);
    array.set(a.array);
    geometry.setAttribute(key,new THREE.BufferAttribute(array,a.itemSize,a.normalized));
  }
  const a = geometry.attributes;
  // The crowd's relaxed hand has straight fingers. Curl just the right
  // fingertips in the local copy so they follow the prop through the arc.
  for (let i=0; i<base; i++) {
    if (a.skinIndex.getX(i)!==BONE_INDEX.handR || a.role.getX(i)!==1) continue;
    const x=a.position.getX(i), y=a.position.getY(i), z=a.position.getZ(i);
    const t=THREE.MathUtils.smoothstep(.857-y,0,.119);
    const angle=t*Math.PI, r=.029+THREE.MathUtils.clamp(-x-.212,-.008,.009);
    const mix=THREE.MathUtils.smoothstep(t,0,.32);
    a.position.setXYZ(i, x+(-.196-r*Math.cos(angle)-x)*mix, y+(.809-r*Math.sin(angle)-y)*mix, z*(1-.25*t));
  }
  let start = base;
  for (const {g,tint,bone} of pieces) {
    const {position,normal} = g.attributes;
    for (let k=0;k<position.count;k++) {
      a.position.copyAt(start+k,position,k);
      a.normal.setXYZ(start+k,normal.getX(k),normal.getY(k),normal.getZ(k));
      a.skinIndex.setX(start+k,bone);
      a.skinWeight.setX(start+k,1);
      a.localShade?.setX(start+k,1);
      a.role.setX(start+k,6);
      a.uv.setX(start+k,tint);
    }
    if (g.index) for (const n of g.index.array) indices.push(start+n);
    else for (let n=0;n<position.count;n++) indices.push(start+n);
    start += position.count;
    g.dispose();
  }
  geometry.setIndex(indices);
  geometry.computeBoundingBox();
  geometry.computeBoundingSphere();
}

// Blend one articulated gesture over the captured clip. Rotations are in
// bind space, chained from the moving shoulder. The shared crowd atlas stays
// read-only, and the rest of the body retains its original footwork.
function gesture() {
  const arm = { value:[new THREE.Matrix4(),new THREE.Matrix4(),new THREE.Matrix4()] };
  const weight = { value:0 };
  const angles = new THREE.Euler(), pivot = new THREE.Vector3();
  function joint(i,rest,x,y,z) {
    const m = arm.value[i];
    m.makeRotationFromEuler(angles.set(x,y,z));
    m.setPosition(pivot.copy(rest).applyMatrix4(m).negate().add(rest));
    if (i) m.premultiply(arm.value[i-1]);
  }
  function pose(t,fall) {
    const ease = THREE.MathUtils.smoothstep;
    weight.value = ease(t,0,.22)*(1-ease(t,.81,1));
    if (fall) {
      weight.value = ease(fall,0,.65);
      joint(0,REST.upperarmR,.05,0,-.66);
      joint(1,REST.forearmR,-.04,0,-.31);
      joint(2,REST.handR,.56,0,0);
      return;
    }
    if (!weight.value) return;
    const arc = ease(t,.29,.6), release = ease(t,.63,1);
    joint(0,REST.upperarmR,-.48-1.1*arc+.94*release,-.52+.94*arc,-.78+.60*arc);
    joint(1,REST.forearmR,-1.55+1.26*arc-.24*release,0,.16);
    joint(2,REST.handR,.62*arc,.16,0);
  }
  return {arm,weight,pose};
}

export function createOfficer(group,index=0) {
  const batch = crowdBatch(THREE,0,1,{rigid:true,street:true}), mesh = batch.mesh;
  mesh.name = '현장 경찰관';
  mesh.frustumCulled = false;
  mesh.userData.dynamic = true;
  batch.dress(0,17+index,{shirt:0x19294c,pants:0x18253c});
  addAccessories(mesh.geometry);
  const motion = gesture(), occupancy = { value:1 };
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
    s.uniforms.patrolOpacity = occupancy;
    s.uniforms.patrolArm = motion.arm;
    s.uniforms.patrolBlend = motion.weight;
    s.vertexShader = s.vertexShader.replace('mat4 crowdSkin(float frame) {',`
      uniform mat4 patrolArm[3];
      uniform float patrolBlend;
      mat4 patrolBone(float bone, float frame) {
        mat4 captured = crowdBone(bone,frame);
        int joint = int(bone) - ${BONE_INDEX.upperarmR};
        if (patrolBlend > .0 && joint >= 0 && joint < 3) {
          mat4 pose = crowdBone(${BONE_INDEX.clavR}.0,frame) * patrolArm[joint];
          return captured * (1.-patrolBlend) + pose * patrolBlend;
        }
        return captured;
      }
      mat4 crowdSkin(float frame) {
    `).replaceAll('crowdBone(skinIndex.', 'patrolBone(skinIndex.');
    s.vertexShader = 'varying vec4 outfit;\n'+s.vertexShader.replace('#include <project_vertex>',`
      int jointIndex = int(skinIndex.x);
      bool sleeve = jointIndex == ${BONE_INDEX.upperarmR} || jointIndex == ${BONE_INDEX.forearmR}
                 || jointIndex == ${BONE_INDEX.upperarmL} || jointIndex == ${BONE_INDEX.forearmL};
      outfit = vec4(position, sleeve && peopleRole == 3 ? -1. : role);
      if (peopleRole == 6 || peopleRole == 5) {
        vPeopleGrey = -1.;
        vPeopleTint = peopleRole == 5 ? vec3(.014,.021,.037) :
          uv.x>.75 ? vec3(1.,.67,.08) : uv.x>.25 ? vec3(.45,.56,.63) :
          uv.x>.06 ? vec3(.029,.057,.11) : vec3(.012,.02,.038);
      }
      #include <project_vertex>`);
    s.fragmentShader = 'varying vec4 outfit; uniform sampler2D uniformLabel; uniform float patrolOpacity;\n' + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
        // Screen-door fade keeps depth testing on during staggered departures.
        if (patrolOpacity<1. && fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>=patrolOpacity) discard;
        float ax = abs(outfit.x);
        vec3 tape = vec3(.82,.92,.98);
        if (outfit.w < -.8 && abs(outfit.y-1.31)<.032) {
          diffuseColor.rgb = abs(outfit.y-1.31)<.014 ? tape : vec3(.012,.024,.085);
        }
        if (abs(outfit.w-3.)<.75 && outfit.y>1.05 && outfit.y<1.484) {
          vec3 fabric = vec3(.665,.92,.046);
          if (outfit.y>1.35 && ax<.85*(outfit.y-1.35)) fabric = vec3(.012,.024,.085);
          if (abs(outfit.y-1.185)<.022 || abs(outfit.y-1.127)<.012) fabric = tape;
          if (ax<.006 || abs(outfit.y-1.06)<.006) fabric = vec3(.024,.036,.053);
          if (abs(outfit.y-1.334)<.055 && ax<.131) {
            vec2 uvTag = vec2(.5+sign(outfit.z)*outfit.x*3.45,.5+(outfit.y-1.334)*9.2);
            float ink = all(lessThan(abs(uvTag-.5),vec2(.5))) ? texture2D(uniformLabel,uvTag).a : .0;
            fabric = mix(vec3(.005,.021,.071),vec3(1.),ink);
          }
          diffuseColor.rgb = fabric;
        }`);
  };
  group.add(mesh);
  const matrix = new THREE.Matrix4(), tip = new THREE.Matrix4(), stride = batch.model.speed * batch.model.clips.walk.duration;
  let run;
  prepareCrowdRun(THREE).then(clip => { run = clip; });
  return { mesh, draw(p,rise=0,travel=0) {
    // Keep the footfalls tied to actual travel, even around a tight corner.
    const fall = THREE.MathUtils.smoothstep(p.fall || 0,0,1);
    if (fall) travel = 0;
    occupancy.value = p.opacity ?? 1;
    motion.pose(p.swing || 0,fall);
    const running = run && p.speed > 2.6;
    p.phase = ((p.phase ?? 0) + travel / (running ? run.stride : stride)) % 1;
    p.clip = !travel ? 'idle' : running ? 'run' : 'walk';
    if (p.clip === 'run') {
      batch.anim.setXYZW(0,run.start * 100 + run.frames,0,p.phase,0);
      batch.anim.needsUpdate = true;
    } else if (travel) batch.play(0,'walk',p.phase,0);
    else batch.play(0,'idle',(.23+index*.27)%1,fall ? 0 : 1);
    mesh.visible = true;
    matrix.makeRotationY(p.yaw);
    if (fall) matrix.multiply(tip.makeRotationX(-fall*Math.PI/2));
    matrix.setPosition(p.x,p.y+rise+(travel ? .02 : .007)+.18*fall,p.z);
    mesh.setMatrixAt(0,matrix);
    mesh.instanceMatrix.needsUpdate = true;
  }};
}
