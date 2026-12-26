// Built detail the walk has left behind is not drawn: beyond the build range, or behind one whole slab.
// It never hides what an opening, the slab's edge or a missing slab leaves in view. node tests/detail-retire.mjs
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit } from '../js/kit.js';
import { createPhysics } from '../js/physics.js';

const ctx = new Proxy({}, {get: () => () => {}});
globalThis.__makeCanvas = (width,height) => ({width,height,getContext:() => ctx});

const phys = createPhysics();
const plate = [[-20,-20],[20,-20],[20,20],[-20,20]];
phys.addCeiling(plate,4,{holes:[[[6,6],[10,6],[10,10],[6,10]]]});
phys.addCeiling(plate,8);
const hides = (eye,box) => phys.slabHidesBox(...eye,...box);
assert.equal(hides([0,1.6,0],[-10,-10,-5,-5,4.3,8]),true,'a room on the floor above, slab between');
assert.equal(hides([0,1.6,0],[5,5,11,11,4.3,8]),false,'a room at the opening in that slab');
assert.equal(hides([0,1.6,0],[11,-3,15,3,4.3,8]),true,'beside the opening, clear of it');
assert.equal(hides([30,1.6,0],[14,-3,19,3,4.3,8]),false,'seen from outside the slab, over its edge');
assert.equal(hides([0,1.6,0],[-10,-10,-5,-5,0,3]),false,'the same storey');
assert.equal(hides([0,9.6,0],[-10,-10,-5,-5,4.3,8.3]),true,'a room below, under its own ceiling');
assert.equal(hides([0,9.6,0],[-1,-1,1,1,8.9,8.97]),false,'a plate on a table of this floor: the floor under it is no ceiling');
assert.equal(hides([0,13,0],[-10,-10,-5,-5,8.3,12]),false,'no slab over that room');
// an L-shaped slab: the box's shadow crosses the notch although its four corners are on the slab
const notch = createPhysics();
notch.addCeiling([[-20,-20],[20,-20],[20,20],[2,20],[2,5],[-2,5],[-2,20],[-20,20]],4);
assert.equal(notch.slabHidesBox(0,1.6,-10,-8,8,8,12,4.3,8),false,'a notch in the outline between the corners');
assert.equal(notch.slabHidesBox(0,1.6,-10,-8,-8,8,-4,4.3,8),true,'the whole part of the same slab');

const scene = new THREE.Scene();
const kit = createKit(THREE,scene,{osm:{},phys});
kit._.setCurrent('gotomall');
kit.detail({rect:[0,0,4,4],y0:0,y1:3,name:'near'},() => kit.box({x:2,z:2,y:0,w:1,h:1,d:1,mat:0xffffff}));
kit.detail({rect:[-10,-10,-5,-5],y0:4.3,y1:8,name:'upstairs'},() => kit.box({x:-7,z:-7,y:4.3,w:1,h:1,d:1,mat:0xffffff}));
kit.detail({rect:[6,6,10,10],y0:4.3,y1:8,name:'at the opening'},() => kit.box({x:8,z:8,y:4.3,w:1,h:1,d:1,mat:0xffffff}));
kit._.buildAllDetail();
kit._.finalize();
const [near,upstairs,opening] = kit._.details;
const shown = d => d.renderables.length>0 && d.renderables.every(o => o.layers.isEnabled(0));
const at = (x,y,z) => kit._.cull(x,y,z,true);
at(2,1.6,2);
assert.ok(shown(near) && !shown(upstairs) && shown(opening),'from the lower floor');
at(-7,5.9,-7);
assert.ok(!shown(near) && shown(upstairs) && shown(opening),'from the upper floor');
at(2,1.6,2);
assert.ok(shown(near),'back downstairs at once');
// range: the default build reach is 45 m; hidden 30 m beyond it, shown again 14 m beyond it
at(4+74,1.6,2); assert.ok(shown(near),'74 m away');
at(4+76,1.6,2); assert.ok(!shown(near),'76 m away');
at(4+62,1.6,2); assert.ok(!shown(near),'coming back, 62 m: still hidden');
at(4+58,1.6,2); assert.ok(shown(near),'coming back, 58 m');
console.log('OK — whole slab, opening, slab edge, notch, own ceiling, thin group, return visit and range margins');
