import {boxSilhouette} from '../interior-architecture/box-silhouette.js';
import {placeSingleDetail} from '../interior-architecture/single-detail.js';

export function placeAisleDirectory(K,gate,at,angle) {
  const fallback=boxSilhouette(K.THREE,[
    [0,2.07,0,2.26,.665,.042,0xf4f4f1],
    [0,2.043,0,2.267,.027,.055,0xa81623],
    [0,2.735,0,2.267,.027,.055,0xa81623],
    ...[-.89,.89].map(x=>[x,2.762,0,.018,.235,.018,0xa2a6a5])
  ]);
  return placeSingleDetail(K,{
    name:'다이소 · GATE '+gate+' 매장 안내도',
    file:'../daiso-aisle-directory/gate-'+gate+'.glb',
    at,angle,fallback,fallbackMaterial:new K.THREE.MeshLambertMaterial({vertexColors:true}),
    range:11,exitRange:13,eyeHeight:2.4,floorTolerance:1.75
  });
}
