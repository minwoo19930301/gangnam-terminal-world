// The shelf positions are in the same world frame as their existing wood or stone surfaces.
import {finishOf} from '../../../js/shopping/finishes.js';
import {hatShape} from '../../../js/shopping/hat-shape.js';
import {detailResource} from '../../../js/detail-module.js';
import {loadArchitecture} from '../interior-architecture/model.js';

const resources = new Map();

export function displayGoods(K, {name, shape, productName, positions, angle, ground, floor = '1F', floorY = 0,
  scale = [1, 1, 1], height = .22, bothSides = false}) {
  // Named samples share a batch only with identical finishes and cuts.
  const finish = productName && finishOf({shape,name:productName});
  const cut = shape === 'hat' && hatShape(productName);
  const key = finish || cut ? [shape,finish?.color,cut].join('/') : shape;
  let resource = resources.get(key);
  if (!resource) {
    resource = detailResource(async () => {
      const parts = await loadArchitecture('../shopping-goods/' + shape + '.glb');
      if (cut) {
        const {fitHatParts} = await import('../../../js/shopping/hat-model.js');
        fitHatParts(parts,cut);
      }
      // The shelf's terrain datum is already applied to the group. At the west
      // end of Gotomall a second shader displacement would bury shoes in their shelves.
      for (const part of parts) {
        for (const mat of [].concat(part.material)) {
          if (finish && finish.color!==finish.original && mat.name===finish.material) mat.color.setHex(finish.color);
          mat.defines = {...mat.defines, BANPO_RIGID:1};
          mat.needsUpdate = true;
        }
      }
      return parts;
    });
    resources.set(key, resource);
  }
  const xs = positions.map(([x]) => x), ys = positions.map(([,y]) => y), zs = positions.map(([,,z]) => z);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
  const directionX = Math.sin(angle), directionZ = Math.cos(angle);
  // Show the product from the customer side, on the same floor. A shop across the hall,
  // the upper galleries, and a distant map arrival should not request its close-up stock.
  function visibleFrom(x,y,z) {
    const dx=x-cx, dz=z-cz;
    return y>floorY-.45 && y<floorY+2.95 && dx*dx+dz*dz<=42.25 && (bothSides || dx*directionX+dz*directionZ>-.48);
  }
  K.detail({name,floor,visualOnly:true,resource,visibleFrom,
    rect:[Math.min(...xs)-.15,Math.min(...zs)-.15,Math.max(...xs)+.15,Math.max(...zs)+.15],
    y0:Math.min(...ys)-.005,y1:Math.max(...ys)+height}, () => {
    const T=K.THREE, root=new T.Group(), transform=new T.Object3D(), matrix=new T.Matrix4();
    root.name=name;
    root.userData.terrainApplied=true;
    root.position.set(cx,ground,cz);
    for(const part of resource.value) {
      part.updateWorldMatrix(true,false);
      // Keep the artist's materials; copies of a product on one fixture share their draw calls.
      const copies=new T.InstancedMesh(part.geometry,part.material,positions.length);
      transform.scale.fromArray(scale);
      for(let i=0;i<positions.length;i++){
        const [x,y,z]=positions[i];
        transform.position.set(x-cx,y,z-cz);
        transform.rotation.y=angle;
        transform.updateMatrix();
        copies.setMatrixAt(i,matrix.multiplyMatrices(transform.matrix,part.matrixWorld));
      }
      copies.computeBoundingSphere();
      root.add(copies);
    }
    K.addMesh(root);
  });
}
