// Adapted from GTA-Times-Square by Patrick Sun (MIT): src/fx/index.js.
// A small fixed pool instead of the original particle renderer. LICENSES/GTA-Times-Square-MIT.txt
import * as THREE from 'three';

export function createEffects(scene) {
  const group = new THREE.Group();
  group.name = 'action effects';
  scene.add(group);
  const cube = new THREE.BoxGeometry(1, 1, 1);
  const light = new THREE.OctahedronGeometry(1);
  function part(shape, color) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent:true, depthWrite:false, toneMapped:false });
    mat.defines = { BANPO_RIGID:1 };
    const mesh = new THREE.Mesh(shape, mat);
    mesh.visible = false;
    group.add(mesh);
    return mesh;
  }
  const flash = part(light, 0xffdb8b);
  const streaks = Array.from({length:9}, () => ({
    mesh:part(cube, 0xffe0a0), from:new THREE.Vector3(), dir:new THREE.Vector3()
  }));
  const sparks = Array.from({length:32}, () => ({
    mesh:part(light, 0xffc076), velocity:new THREE.Vector3()
  }));
  let next = 0, nextSpark = 0, glow = 0;
  function start(pos, dir) {
    flash.visible = true;
    flash.position.copy(pos).addScaledVector(dir,.07);
    flash.scale.set(.085,.085,.18);
    flash.lookAt(pos);
    glow = .065;
  }
  function tracer(from, to) {
    const dist = from.distanceTo(to);
    if (dist < 2.5) return;
    const s = streaks[next++ % streaks.length];
    s.half = Math.min(4.5, dist * .3);
    s.travel = dist - 2*s.half;
    s.life = Math.max(.034, s.travel/300);
    s.age = 0;
    s.dir.subVectors(to, from).normalize();
    s.from.copy(from).addScaledVector(s.dir,s.half);
    s.mesh.scale.set(.012,.012,2*s.half);
    s.mesh.position.copy(s.from);
    s.mesh.lookAt(to);
    s.mesh.visible = true;
  }
  function impact(pos) {
    for (let i=0;i<5;i++) {
      const s = sparks[nextSpark++ % sparks.length];
      s.life = .08 + Math.random()*.14;
      s.velocity.set(Math.random()-.5, Math.random(), Math.random()-.5).multiplyScalar(2.6);
      s.mesh.position.copy(pos);
      s.mesh.visible = true;
      s.mesh.scale.setScalar(.028);
    }
  }
  // One animated game prop with a short, expanding colour burst.
  const orb = part(light,0xffb037);
  const bloom = part(new THREE.IcosahedronGeometry(1,1),0xff8831);
  const heading = new THREE.Vector3();
  let travel = 0, distance = 0, burstAge = 0, contact;
  function launch(from, dir, range, callback) {
    orb.position.copy(from);
    orb.scale.set(.14,.14,.36);
    heading.copy(dir);
    orb.lookAt(from.clone().add(dir));
    orb.visible = true;
    contact = callback;
    distance = range;
    travel = 0;
  }
  function step(dt) {
    if (orb.visible) {
      const len = Math.min(48*dt,distance-travel);
      const end = contact(orb.position,heading,len);
      orb.position.copy(end.point);
      travel += len;
      if (end.hit || travel >= distance) {
        orb.visible = false;
        bloom.visible = true;
        bloom.position.copy(end.point);
        impact(end.point);
        burstAge = 0;
      }
    }
    if (bloom.visible) {
      burstAge += dt;
      const t = Math.min(1,burstAge/.48);
      bloom.material.opacity = .9*(1-t)**2;
      bloom.scale.setScalar(.3+2.1*Math.sqrt(t));
      bloom.visible = t < 1;
    }
    if (flash.visible) {
      glow -= dt;
      flash.visible = glow > 0;
      flash.material.opacity = Math.min(1, Math.max(0, glow/.045));
    }
    for (const s of streaks) if (s.mesh.visible) {
      s.age += dt;
      const u = Math.min(1, s.age/s.life);
      s.mesh.visible = u < 1;
      s.mesh.position.copy(s.from).addScaledVector(s.dir, u*s.travel);
      s.mesh.material.opacity = .65*(1-u);
    }
    for (const s of sparks) if (s.mesh.visible) {
      s.life -= dt;
      s.mesh.visible = s.life > 0;
      s.mesh.position.addScaledVector(s.velocity,dt);
      s.velocity.y -= 7*dt;
      s.mesh.material.opacity = Math.max(0,Math.min(1,s.life*9));
    }
  }
  return { start, tracer, impact, launch, step, clear: () => { for(const m of group.children) m.visible=false; } };
}
