// Run the same game contact checks used by the occupied car in arcade.step.
import assert from 'node:assert/strict';
import { createActionWorld } from '../js/action/world.js';

const walker = (x,z,y=0) => ({x,y,z,alive:true,down:0});
const pedestrian = walker(0,3), visitor = walker(.84,6), escort = walker(-.5,8);
const pedestrians = {
  walkers:[pedestrian,walker(0,4,3),walker(1.35,5),{...walker(.4,5),alive:false}],
  visitStationary(visit,from,dir,radius) {
    assert.equal(dir,null);
    if (Math.hypot(visitor.x-from.x,visitor.z-from.z)<radius) visit(visitor);
  },
};
const response = {officers:[walker(20,0),escort]};
const {vehicleContacts} = createActionWorld({pedestrians,response});
const car = {pos:{x:0,y:0,z:0},heading:0,speed:10,spec:{W:2,L:4}};
function check(vehicle) {
  const hit = [];
  const count = vehicleContacts(vehicle,(actor,amount)=>{
    assert.equal(amount,100);
    actor.down=3;
    hit.push(actor);
  });
  assert.equal(count,hit.length);
  return hit;
}
assert.deepEqual(check(car),[],'boarding');
car.pos.z=8;
assert.deepEqual(check(car),[pedestrian,escort,visitor],'swept contact includes the entire squad and visitors, excludes a second floor');
car.pos.z=9;
assert.deepEqual(check(car),[],'one reaction per fall');
const rear = walker(0,5);
pedestrians.walkers.push(rear);
car.speed=-.7; car.pos.z=6;
assert.deepEqual(check(car),[],'slow movement');
car.speed=-5; car.pos.z=4;
assert.deepEqual(check(car),[rear],'reverse');
const side = walker(4,0);
pedestrians.walkers.push(side);
const bus = {pos:{x:0,y:0,z:0},heading:Math.PI/2,speed:10,spec:{W:2.5,L:11}};
assert.deepEqual(check(bus),[],'change vehicle');
bus.pos.x=.5;
assert.deepEqual(check(bus),[side],'full bus dimensions and heading');
const other = walker(50,0);
pedestrians.walkers.push(other);
bus.pos.x=50;
assert.deepEqual(check(bus),[],'teleport');
assert.deepEqual(check(null),[],'exploration');
bus.pos.x=49;
assert.deepEqual(check(bus),[],'reset on leaving action mode');
assert.equal(other.down,0);
console.log('OK: occupied vehicle contacts, multiple actors, floor isolation, reverse, bus size and reset');
