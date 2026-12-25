// Small rotationally symmetric stock. The profile runs from the bottom
// outside edge to the lip, then back down for an open vessel. Units are m.
// The local +Z side carries print, aligned with the fixture's facing angle.
export function vessel(K,{name,rows,sides=10,paint,instances,label}){
  if(!instances.length)return;
  const T=K.THREE,positions=[],colors=[],uv=[],index=[],color=new T.Color();
  function push(h,r,hex,i,u=0,v=0){
    const a=2*Math.PI*(i/sides-.5);
    positions.push(Math.sin(a)*r,h,Math.cos(a)*r);
    color.setHex(hex);
    colors.push(color.r,color.g,color.b);uv.push(u,v);
  }
  const first=Math.floor(sides/4),last=sides-first;
  for(let j=0;j<rows.length;j++){
    const [h,r,hex]=rows[j];
    for(let i=0;i<=sides;i++){
      const k=positions.length/3;
      push(h,r,hex,i);
      if(!i||!j)continue;
      if(label&&j===label.row&&i>first&&i<=last)continue;
      index.push(k-sides-2,k-sides-1,k,k,k-1,k-sides-2);
    }
  }
  if(label){
    const cols=last-first;
    for(let j=0;j<=1;j++){
      const [h,r]=rows[label.row-1+j];
      for(let i=0;i<=cols;i++){
        const k=positions.length/3;
        push(h,r,0xffffff,i+first,label.u+label.w*i/cols,label.v+label.h*j);
        if(i&&j)index.push(k-cols-2,k-cols-1,k,k,k-1,k-cols-2);
      }
    }
  }
  const top=(rows.length-1)*(sides+1);
  for(let i=1;i<sides-1;i++)index.push(top,top+i,top+i+1,0,i+1,i);
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setIndex(index);geom.computeVertexNormals();geom.computeBoundingBox();
  const mesh=new T.InstancedMesh(geom,paint,instances.length);
  const m=new T.Matrix4(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0);
  const position=new T.Vector3(),size=new T.Vector3();
  for(const [i,{x,y,z,yaw=0,r=1,h=1,tint=1}] of instances.entries()){
    m.compose(position.set(x,y,z),q.setFromAxisAngle(axis,yaw),size.set(r,h,r));
    mesh.setMatrixAt(i,m);mesh.setColorAt(i,color.setScalar(tint));
  }
  mesh.name=name;mesh.computeBoundingBox();mesh.computeBoundingSphere();
  K.addMesh(mesh,{stationaryInstances:true});
}
