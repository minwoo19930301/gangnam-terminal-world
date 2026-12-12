// node tools/build_luxury_workshop.mjs [optional-render.png]
// Makes an editable workshop from the actual assembled high-detail car meshes, not placeholder assets.
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import * as THREE from 'three';
import { CAR_SPECS, PASSENGER_BODIES, carContacts } from '../js/cars/specs.js';

const root = fileURLToPath(new URL('../',import.meta.url));
const tmp = await mkdtemp(join(tmpdir(),'banpo-coachwork-'));
try {
  const blender = process.env.BLENDER || 'blender';
  const authoring = join(tmp,'authoring.blend');
  const generated = spawnSync(blender, [
    '-b','-t','2','--python-exit-code','1','--python',join(root,'tools/model_luxury_coachwork.py'),'--',authoring
  ], {stdio:'inherit'});
  if (generated.error || generated.status) throw generated.error || new Error('Blender authoring: '+generated.status);
  const { carBuilder } = await import('../js/cars/details.js');
  const entries = {};
  const { buildCar } = carBuilder(THREE);
  const compact = g => ({v:g.p, t:g.idx});
  for (const id of PASSENGER_BODIES) {
    const spec=CAR_SPECS[id], c=buildCar(spec,2), [t]=carContacts(id);
    entries[id] = {
      parts: [...c.parts.map].filter(([,g])=>g.idx.length).map(([n,g])=>[n,compact(g)]),
      wheels:c.anchors.wheels.map(p=>[Math.sign(p.x)*t,spec.wr,p.z]),
      wheelGeo:Object.entries(c.wheel).map(([n,g])=>[n,compact(g)]),
    };
  }
  const interchange = join(tmp,'workshop.json');
  await writeFile(interchange, JSON.stringify(entries));
  const result = spawnSync(blender, [
    '-b','-t','4','--python-exit-code','1','--python',join(root,'tools/save_luxury_workshop.py'),
    '--',interchange,authoring,join(root,'assets/models/fleet/banpo-luxury-workshop.blend'), ...process.argv.slice(2)
  ], {stdio:'inherit'});
  if (result.error || result.status) throw result.error || new Error('Blender process exited: '+result.status);
} finally {
  await rm(tmp,{recursive:true,force:true});
}
