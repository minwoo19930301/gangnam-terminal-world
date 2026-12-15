// Adapted from GTA-Times-Square by Patrick Sun (MIT), src/game/{player,weapons,wheel}.js
// and src/core/input.js. See LICENSES/GTA-Times-Square-MIT.txt.
import { Vector3 } from 'three';
import { keyIs } from './keys.js';
import { createActionSound } from './action/sound.js';
import { createActionWorld } from './action/world.js';
import { createEffects } from './action/effects.js';
import { createLoadout, jitter, falloff } from './action/loadout.js';
import { createWheel } from './action/wheel.js';

export function createArcade({ canvas, camera, scene, available, mouseActive, player, sound, response, actionVehicle, ...world }) {
  const hud = document.getElementById('arcade');
  const label = hud.querySelector('b'), count = hud.querySelector('strong'), icon = hud.querySelector('img');
  const audio = createActionSound(sound);
  const W = createLoadout(audio);
  const { cast, vehicleContacts } = createActionWorld({...world,response});
  function react(actor, amount) {
    if (response.officers.includes(actor)) response.react(amount,actor);
    else world.pedestrians?.react(actor,amount);
  }
  const normal = camera.fov;
  const rig = { distance: 4, side: .55, up: 1.72 };
  const damp = (a,b,k,dt) => a + (b-a) * (1-Math.exp(-k*dt));
  let aiming = false, pending = false, held = false, lastSlot = 1, active = false;
  let fired = false, scoped = false, hitTime = 0, wheel, fx;
  function release() {
    aiming = held = pending = false;
    wheel?.close();
  }
  const acceptsMouse = e => mouseActive() && available() && !e.sourceCapabilities?.firesTouchEvents;
  canvas.addEventListener('contextmenu', e => { if (acceptsMouse(e)) e.preventDefault(); });
  canvas.addEventListener('mousedown', e => {
    if (!acceptsMouse(e) || wheel?.open) return;
    const key = { code: `Mouse${e.button}` };
    if (keyIs('aim', key)) aiming = true;
    if (keyIs('fire', key)) held = pending = true;
  });
  window.addEventListener('mouseup', e => {
    const key = { code: `Mouse${e.button}` };
    if (keyIs('aim', key)) aiming = false;
    if (keyIs('fire', key)) held = false;
  });

  function equip(index) {
    W.equip(index);
    if (index) lastSlot = index;
    held = pending = false;
  }
  function choose(index) {
    if (wheel?.open) wheel.select(index);
    else equip(index);
  }
  canvas.addEventListener('wheel', e => {
    if (!acceptsMouse(e) || !e.deltaY) return;
    e.preventDefault();
    const i = wheel?.open ? wheel.index : W.index;
    choose((i+W.items.length+Math.sign(e.deltaY)) % W.items.length);
  }, { passive:false });
  let openedAt = 0;
  function press(e) {
    if (!available()) return false;
    if (keyIs('weapon', e)) {
      if (!e.repeat) {
        release();
        openedAt = performance.now();
        wheel ??= createWheel(W.items, canvas);
        wheel.show(W.index);
      }
      return true;
    }
    const i = W.items.findIndex((_, i) => keyIs(i ? 'weapon'+i : 'unarmed', e));
    if (i >= 0) {
      if (!e.repeat) choose(i);
      return true;
    }
    if (W.current.melee || !keyIs('reload', e)) return false;
    if (!e.repeat && !wheel?.open) W.reload();
    return true;
  }
  window.addEventListener('keyup', e => {
    if (!keyIs('weapon', e) || !wheel?.open) return;
    const i = wheel.index;
    wheel.close();
    if (!available()) return;
    if (i === W.index && performance.now()-openedAt < 180) equip(i ? 0 : lastSlot);
    else equip(i);
  });
  function project(fov) {
    if (Math.abs(camera.fov-fov) > 1e-6) { camera.fov = fov; camera.updateProjectionMatrix(); }
  }
  function step(dt, avatar, driving) {
    // On foot and while exploring, clear the previous driving sample.
    if (vehicleContacts(driving && actionVehicle?.(),react)) {
      audio.panic(world.pedestrians?.scatter(player));
      response.notify();
    }
    const canUse = available();
    if (!canUse && (active || wheel?.open)) release();
    if (!canUse) {
      if (active) {
        if (!driving) project(normal);
        avatar?.setAction(null);
        hud.hidden = true;
        document.body.classList.remove('action-view','action-scope','action-hit');
        fx?.clear();
        hitTime = 0;
        fired = active = scoped = false;
      }
      return null;
    }
    if (!active) {
      wheel ??= createWheel(W.items,canvas);
      active = true;
      hud.hidden = false;
      document.body.classList.add('action-view');
    }
    fx?.step(dt);
    hitTime = Math.max(0,hitTime-dt);
    fired = W.update(dt, held, pending);
    pending = false;
    scoped = !!W.current.scope && aiming && !W.reloading;
    document.body.classList.toggle('action-scope',scoped);
    rig.distance = damp(rig.distance, aiming ? 2.3 : 4, 10, dt);
    rig.side = damp(rig.side, aiming ? .9 : .55, 12, dt);
    rig.up = damp(rig.up, aiming ? 1.92 : 1.72, 12, dt);
    rig.kick = W.kick;
    project(scoped ? W.current.scope : damp(camera.fov, aiming ? 46 : 58, 8, dt));
    avatar.setAction(W.current.id, aiming || fired || W.age < .2, Math.max(0,.1-W.age), W.current.melee ? W.age : W.progress);
    return rig;
  }

  const start = new Vector3(), dir = new Vector3(), forward = new Vector3();
  function fire(avatar) {
    const d = W.current;
    fx ??= createEffects(scene);
    camera.getWorldDirection(forward);
    if (d.melee) {
      start.set(player.x,player.y+world.relief(player.x,player.z)+1.22,player.z);
      const hit = cast(start,forward,1.55);
      if (hit.walker) {
        react(hit.walker,35);
        hitTime = .15;
        audio.panic(world.pedestrians?.scatter(player));
        response.notify();
      }
      return;
    }
    if (scoped || !avatar.shotOrigin(start)) {
      start.copy(camera.position).addScaledVector(forward,.6);
      start.y -= .1;
    }
    fx.start(start,forward);
    if (d.id === 'launcher') {
      const focus = cast(camera.position,forward,d.range);
      dir.subVectors(focus.point,start).normalize();
      fx.launch(start,dir,d.range,(from,heading,len) => {
        const hit = cast(from,heading,len);
        if (hit.hit) {
          audio.burst();
          if (hit.walker) { react(hit.walker,100); hitTime = .19; }
        }
        return hit;
      });
    }
    const spread = scoped ? 0 : aiming ? d.spreadAim : d.spread;
    for (let i=0; i<(d.pellets ?? 0); i++) {
      dir.copy(forward);
      if (spread) jitter(dir,spread);
      const focus = cast(camera.position, dir, d.range);
      // A shoulder camera can see around a corner that still blocks the character.
      dir.subVectors(focus.point,start);
      const len = dir.length();
      if (len < .001) continue;
      const contact = cast(start,dir.normalize(),len);
      const hit = contact.hit ? contact : focus;
      if (i%3 === 0) fx.tracer(start,hit.point);
      if (hit.walker) {
        hitTime = .19;
        react(hit.walker,d.damage*falloff(d,hit.dist));
      } else if (hit.hit) fx.impact(hit.point);
    }
    audio.panic(world.pedestrians?.scatter(player));
    response.notify();
    W.finish(player);
  }
  function render(avatar) {
    if (!active) return;
    if (fired) fire(avatar);
    document.body.classList.toggle('action-hit', hitTime > 0);
    const name = W.reloading ? '재장전 중' : W.current.name;
    if (label.textContent !== name) label.textContent = name;
    const ammo = W.current.melee ? '' : String(W.current.ammo);
    count.nextElementSibling.hidden = !!W.current.melee;
    if (count.textContent !== ammo) count.textContent = ammo;
    const uri = wheel.icon(W.index);
    if (uri && icon.getAttribute('src') !== uri) icon.src = uri;
    icon.hidden = !uri;
  }
  return {
    press, step, render, release,
    reset() { release(); equip(0); },
    mouseMove(dx,dy) {
      if (!wheel?.open) return false;
      wheel.move(dx,dy);
      return true;
    },
    get scoped() { return scoped; },
    get choosing() { return !!wheel?.open; },
    get id() { return W.current.id; },
    get ammo() { return W.current.ammo; },
    get aiming() { return aiming; },
    get reloading() { return W.reloading; }
  };
}
