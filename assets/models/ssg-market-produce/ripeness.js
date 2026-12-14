// Original approximation of the produce-counter attachment shown in the
// Sep 2026 on-site report. No branded interface or measurement is simulated.
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function placeRipenessScanner(K, x, y, z, yaw) {
  const T=K.THREE, pieces=[];
  const shade=(geo,tone)=>{
    const c=new T.Color(tone), a=new Float32Array(geo.attributes.position.count*3);
    for(let i=0;i<a.length;i+=3)c.toArray(a,i);
    geo.deleteAttribute('uv');
    geo.setAttribute('color',new T.Float32BufferAttribute(a,3));
    if(!geo.index){pieces.push(geo);return;}
    pieces.push(geo.toNonIndexed());geo.dispose();
  };
  function panel(w,h,d,cx,cy,cz,tone){
    const points=[[-.36,-.5],[.36,-.5],[.5,-.4],[.5,.44],[.43,.5],[-.43,.5],[-.5,.44],[-.5,-.4]];
    const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a*w,b*h)));
    const g=new T.ExtrudeGeometry(shape,{depth:d,bevelEnabled:false}).translate(cx,cy,cz-d/2);
    shade(g,tone);
  }
  panel(.20,.035,.23,0,.018,-.028,0x30302d);
  shade(new T.CylinderGeometry(.022,.027,.36,16).translate(0,.196,-.038),0x25292a);
  panel(.225,.545,.065,0,.59,-.023,0x252728);
  panel(.247,.053,.073,0,.343,-.002,0x202221);
  panel(.176,.295,.008,0,.683,.015,0x111b22);
  panel(.181,.012,.013,0,.533,.015,0x727774);
  const angle=.27, axis=new T.Vector3(0,-Math.sin(angle),Math.cos(angle));
  const center=new T.Vector3(0,.395,.095),rot=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),axis);
  for(const [radius,at,len,col] of [[.085,0,.128,0x333739],[.089,.065,.016,0x1c2425],[.074,.074,.011,0x142729]]){
    const p=center.clone().addScaledVector(axis,at);
    shade(new T.CylinderGeometry(radius*.96,radius,len,24).applyQuaternion(rot).translate(p.x,p.y,p.z),col);
  }
  for(let i=0;i<24;i++){
    const a=i*2*Math.PI/24;
    const r=new T.Vector3(Math.cos(a)*.086,Math.sin(a)*.086,0).applyAxisAngle(new T.Vector3(1,0,0),angle).add(center);
    shade(new T.BoxGeometry(.007,.005,.101).rotateZ(a).rotateX(angle).translate(r.x,r.y,r.z),0x5c6263);
  }
  const combined=mergeGeometries(pieces);
  const body=new T.Mesh(combined,new T.MeshLambertMaterial({vertexColors:true}));
  body.name='신세계 마켓 · 아보카도 숙도 측정기';
  const nose=center.clone().addScaledVector(axis,.077);
  const glow=new T.Mesh(new T.TorusGeometry(.073,.0062,7,32),new T.MeshBasicMaterial({color:0x67efcf}));
  glow.rotation.x=angle;glow.position.copy(nose);body.add(glow);
  body.position.set(x,y,z);body.rotation.y=yaw;K.addMesh(body);
  for(const g of pieces)g.dispose();
  const cx=x+Math.sin(yaw)*.022,cz=z+Math.cos(yaw)*.022;
  K.sign(['아보카도','숙도 확인'],{x:cx,y:y+.722,z:cz,w:.154,h:.116,rotY:yaw,
    bg:null,fg:'#85dbe9',pxPerM:510,padding:.02,bold:false,offset:.002});
}
