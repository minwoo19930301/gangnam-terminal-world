// Keep the display's warm cabinet lighting visible underground through the standard glTF material.
import {NodeIO} from '@gltf-transform/core';
import {ALL_EXTENSIONS,EXTMeshoptCompression,KHRMaterialsUnlit} from '@gltf-transform/extensions';
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer';
import {fileURLToPath} from 'node:url';

await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready]);
const file=fileURLToPath(new URL('./counter.glb',import.meta.url));
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder
});
const doc=await io.read(file);
const mat=doc.createMaterial('Warm cabinet lighting');
mat.setExtension('KHR_materials_unlit',doc.createExtension(KHRMaterialsUnlit).createUnlit());
for(const mesh of doc.getRoot().listMeshes()){
  for(const primitive of mesh.listPrimitives()){
    const tint=primitive.getAttribute('COLOR_0'),normals=primitive.getAttribute('NORMAL');
    const rgb=[],n=[];
    for(let i=0;i<tint.getCount();i++){
      tint.getElement(i,rgb);normals.getElement(i,n);
      const lit=Math.max(0,n[0]*-.28+n[1]*.83+n[2]*.48);
      const strength=.72+.28*lit;
      for(let j=0;j<3;j++)rgb[j]*=strength;
      tint.setElement(i,rgb);
    }
    primitive.setMaterial(mat);
  }
}
doc.createExtension(EXTMeshoptCompression).setRequired(true)
  .setEncoderOptions({method:EXTMeshoptCompression.EncoderMethod.QUANTIZE});
await io.write(file,doc);
