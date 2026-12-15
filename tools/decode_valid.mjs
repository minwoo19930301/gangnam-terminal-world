// Expand the two local MIT-licensed VALID GLBs for Blender, which doesn't
// read EXT_meshopt_compression. The game never requests these intermediates.
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { MeshoptDecoder } from 'meshoptimizer';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const destination = process.argv[2];
await mkdir(destination, {recursive:true});
await MeshoptDecoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({'meshopt.decoder':MeshoptDecoder});
for (const sex of ['M','F']) {
  const doc = await io.read('assets/models/people/valid/Asian_'+sex+'_1_Casual.glb');
  for (const ext of doc.getRoot().listExtensionsUsed()) {
    if (ext.extensionName === 'EXT_meshopt_compression') ext.dispose();
  }
  await io.write(path.join(destination, sex+'.glb'), doc);
}
