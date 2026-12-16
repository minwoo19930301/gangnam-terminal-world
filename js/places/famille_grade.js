// Eight 17 cm risers down from the Honam concourse. The B1 and 2F
// structural datums stay fixed when the retail floor is recessed.
export const familleY = -1.36;

// Use inside withTerrainSurface. These registrations are in absolute world
// coordinates, unlike the kit's floor-relative primitives and point lights.
export function retailKit(K) {
  const kit=Object.create(K);
  kit.addMesh=(mesh,options)=>{
    if (!mesh.isPointLight) mesh.position.y+=familleY;
    return K.addMesh(mesh,options);
  };
  // Deferred stock, trim and window visibility are specified relative to
  // the shop's own floor. The camera is in the terminal coordinate frame.
  const floorBounds=o=>{
    const next={...o};
    for(const key of ['y','y0','y1','eyeMin','eyeMax']){
      if(Number.isFinite(o[key])) next[key]=o[key]+familleY;
    }
    return next;
  };
  kit.detail=(o,draw)=>{
    const detail=floorBounds(o);
    if(o.visibleFrom) detail.visibleFrom=(x,y,z)=>o.visibleFrom(x,y-familleY,z);
    return K.detail(detail,draw);
  };
  kit.occludingSlab=o=>K.occludingSlab(floorBounds(o));
  kit.occludingWall=o=>K.occludingWall(floorBounds(o));
  kit.spawn=o=>K.spawn({...o,y:(o.y??0)+familleY});
  kit.interact=o=>K.interact(o.y==null?o:{...o,y:o.y+familleY});
  return kit;
}
