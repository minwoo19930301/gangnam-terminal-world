// Flower-market stock for the four upper retail floors. These templates
// contain curled physical petals, stems, leaves, wrapping and vessels.
// Build each shape once and share the meshes between stalls.
import {relief} from '../banpo_relief.js';

const tau=Math.PI*2,pi=Math.PI;
const leaves=[0x3b602f,0x537442,0x305138,0x577644,0x708553,0x637651];
const hues=[
  [0xf8edde,0xe7d1b5,0xe9bd8d],[0xf2d274,0xf7d960,0xf7af37],
  [0xf1abb6,0xf5cbd2,0xd27994],[0xb58abc,0xe0bee1,0x9775ae],
  [0xce5361,0xa6495d,0xe6797f],[0x9eb5d3,0x95a6c7,0xa89ec3],
  [0xdda767,0xe9c4a8,0xc49b72],[0xc7d894,0xe8efd5,0xaaba85],
];
const cos=Math.cos,sin=Math.sin;
const move=([x,y,z],a,r,h,s=0)=>[x+r*cos(a)-s*sin(a),y+h,z+r*sin(a)+s*cos(a)];

// Double-sided geometry uses independently folded surfaces rather than
// billboard planes. The normals on the central crease belong to each fold.
function model(T){
  const points=[],color=[],c=new T.Color(),idx=[];
  function add(p,paint,tone){
    points.push(...p);c.setHex(paint);color.push(c.r*tone,c.g*tone,c.b*tone);
  }
  function face(p,q,r,s,paint,tone=1){
    const i=points.length/3;
    add(p,paint,tone*.96);add(q,paint,tone);add(r,paint,tone*1.026);
    idx.push(i,i+1,i+2);
    if(s){add(s,paint,tone);idx.push(i,i+2,i+3)}
  }
  function stem(a,b,r,paint,n=4){
    const horizontal=Math.abs(a[1]-b[1])<.027;
    const p=(c,t)=>horizontal?[c[0]+cos(t)*r,c[1]+sin(t)*r,c[2]]:move(c,t,r,0);
    for(let i=0;i<n;i++){
      const t=i*tau/n,u=t+tau/n;
      face(p(a,t),p(b,t),p(b,u),p(a,u),paint);
    }
  }
  function leaf(p,a,r,h,w,paint,crease=.022,tip=0){
    const end=move(p,a,r,h+tip),left=move(p,a,r*.463,h*.632,w),right=move(p,a,r*.438,h*.619,-w);
    const center=move(p,a,r*.51,h*.69+crease);
    face(p,left,end,center,paint,.834);
    face(p,center,end,right,paint,1.076);
  }
  function lathe(profile,n=12){
    for(let j=1;j<profile.length;j++){
      const [r0,y0,m]=profile[j-1],[r1,y1]=profile[j];
      for(let i=0;i<n;i++){
        const a=i*tau/n,b=a+tau/n;
        face([cos(a)*r0,y0,sin(a)*r0],[cos(a)*r1,y1,sin(a)*r1],
          [cos(b)*r1,y1,sin(b)*r1],[cos(b)*r0,y0,sin(b)*r0],m,.953+.043*cos(a));
      }
    }
  }
  function done(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
    geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere();
    return geo;
  }
  return {face,stem,leaf,lathe,done};
}

function flower(m,p,heading,kind,colors){
  const {face,leaf}=m;
  const count=kind===1?12:kind===2?6:kind===3?8:kind===4?6:10;
  const lean=kind===2?.014:.038;
  const q=(a,r,h,side=0)=>move(p,a,r,h-lean*cos(a-heading)*r/.092,side);
  for(let i=0;i<count;i++){
    const a=tau*i/count+heading,tint=colors[i%3];
    if(kind===1){
      // Rolled, nested petals, with one flared corner on each outer lip.
      const large=i<7,r=large?.06:.036,h=large?.064:.084;
      const b=q(a-.659,r,.054),c=q(a-.043,r,h+.007),d=q(a+.746,r-.008,h);
      face(p,q(a-.561,.043,.023),b,c,tint,.872);
      face(p,c,d,q(a+.42,.037,.039),tint,1.033);
    }else if(kind===2){
      // Tulip: a deep closed cup. The inner whorl rises above the outer.
      const r=i%2?.041:.033,h=i%2?.09:.112;
      const l=q(a-.562,r,.065),t=q(a,.027,h+.011),r1=q(a+.547,r,.071);
      face(p,l,t,r1,tint);
      face(l,q(a-.337,r*.923,h+.009),t,null,tint);
      face(t,q(a+.398,r*.914,h-.007),r1,null,tint);
    }else if(kind===3){
      // Multi-floret head, including a top cluster.
      const center=i<5?q(a,.056,.014):q(a,.033,.044);
      for(let t=0;t<4;t++){
        const phi=a+t*pi/2;
        face(center,move(center,phi,.027,.012,.019),move(center,phi,.032,.024),
          move(center,phi,.027,.012,-.019),colors[(i+t)%3],t%2?.965:1.078);
      }
    }else if(kind===4){
      leaf(p,a,.108,.036,.031,tint,.024,.036);
      face(q(a,.037,.004),q(a,.052,.061),q(a,.061,.014),null,colors[(i+1)%3],.914);
    }else{
      const base=q(a,.014,.013),l=q(a-.234,.061,.01),r=q(a+.241,.057,.013);
      const tip=q(a,.093,.012+.018*sin(2.41*i)),b=q(a,.048,.022);
      face(base,l,tip,b,tint,.94);face(base,b,tip,r,tint);
    }
  }
  if(kind!==2){
    const c=kind===0?0xdf8d23:colors[0],h=kind===1?.081:kind===3?.065:.022;
    for(let i=0;i<7;i++){
      const a=tau*i/7;
      face(q(a,.002,h+.017),q(a,.028,h),q(a+tau/7,.028,h),null,c,.89+.06*(i%3));
    }
  }
}

function bouquet(T,kind,color){
  const m=model(T),n=kind===5?11:kind===4?5:kind===2?9:7;
  const brow=hues[color%hues.length];
  for(let j=0;j<n;j++){
    const a=j*2.399+(kind*.744),radius=j===0?.027:.109+.056*cos(j*2.971);
    const height=.536-.047*(j%3)+.089*sin(j*1.377)+.071*(kind===5);
    const top=[radius*cos(a),height,radius*sin(a)];
    m.stem([.034*cos(a),.004,.034*sin(a)],top,.0061,leaves[(j+3)%6],3);
    for(let i=0;i<(kind===5?6:3);i++){
      const t=.277+.124*i,angle=a+.271+i*2.514;
      const base=[top[0]*t,top[1]*t,top[2]*t];
      m.leaf(base,angle,kind===5?.086:.123,.092+.023*cos(i*1.76),
        kind===5?.044:kind===2?.018:.032,leaves[(i+j)%6],.013,kind===2?.089:0);
    }
    if(kind!==5)flower(m,top,a,kind,brow);
  }
  return m.done();
}

function vine(T,color){
  const m=model(T);
  for(let k=0;k<3;k++){
    let p=[0,0,0];
    for(let i=0;i<13-k;i++){
      const a=2.491*i+k*1.974;
      const q=[.078*cos(a*.333)+k*.061,-i*.082-.056,.119*sin(a*.311)];
      m.stem(p,q,.004,leaves[k],3);
      m.leaf(q,a,.118,-.069,.064,leaves[(i+k)%6],.02,-.023);
      m.leaf(q,a+2.263,.103,-.097,.046,leaves[(i+k+3)%6],.011);
      if(i%5===2&&color<3)flower(m,q,a,0,hues[color]);
      p=q;
    }
  }
  return m.done();
}

function pot(T,color){
  const m=model(T),c=[0x995950,0xac4840,0xe9e5d9,0x46738d,0x436147,0x3d4847][color%6];
  m.lathe([[.149,0,c],[.161,.016,c],[.199,.309,c],[.211,.317,0xb4b5a9],
    [.213,.351,c],[.187,.357,c],[.183,.294,0x223529],[.001,.292,0x273928]],12);
  return m.done();
}

function paper(T,color){
  const m=model(T),c=[0xe4d8ba,0xcba578,0xe6d3d4,0xb3b6af][color%4];
  for(let i=0;i<12;i++){
    const a=i*taus,b=a+taus;
    const p=(t,d,h)=>[cos(t)*d,h,sin(t)*d];
    const r=i%2?.223:.202,h=.331+.047*Math.sin(i*1.735);
    m.face(p(a,.088,.021),p(a,r,h),p(b,r,h-.022),p(b,.084,.021),c,i%2?.955:1);
    m.face(p(a,r,h),p(a+.028,.254,h+.063),p(b,r,h-.022),null,c,.879);
  }
  m.lathe([[.116,.071,0x9c7356],[.123,.096,c]],12);
  return m.done();
}
const taus=tau/12;

function vessel(T,color){
  const m=model(T),c=[0xc4bbad,0xddd8c9,0x979c8d,0xd3b9a4,0xbfcac7,0x627276][color%6];
  const edge=color===1?0xd0af68:0xaba893;
  const body=[[[.139,.028],[.178,.199],[.151,.322],[.084,.386],[.082,.564]],
    [[.12,.012],[.146,.086],[.147,.442],[.152,.478],[.161,.579]],
    [[.13,.014],[.222,.095],[.245,.216],[.202,.311],[.092,.379],[.079,.485]]][color%3];
  const [r,h]=body.at(-1);
  m.lathe([...body.map(([a,b])=>[a,b,c]),[r+.022,h+.016,edge],[r+.022,h+.037,edge],
    [r-.012,h+.049,c],[r-.018,h-.027,0x536461],[.001,h-.086,0x4d5954]],16);
  return m.done();
}

const factories=[bouquet,pot,paper,vessel,vine];

export function flora(L){
  const {K,P,R}=L,T=K.THREE,geometry=new Map();
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const glass=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,
    specular:0xfff8eb,color:0xe8f4f6,shininess:63,transparent:true,opacity:.32,depthWrite:false});
  for(const item of [mat,glass])item.defines={BANPO_RIGID:1};

  // A batch is one short counter. Culling and streaming keep a distant
  // booth from forcing a full market level into the render list.
  return function stock(name){
    const sets=new Map();
    function add(type,variant,color,u,v,y,scale=1,turn=0){
      const key=[type,variant,color].join('/'),[x,z]=P(u,v);
      if(!sets.has(key))sets.set(key,{type,variant,color,instances:[]});
      sets.get(key).instances.push([x,y+relief(x,z),z,scale,turn]);
    }
    function flush(){
      for(const [key,{type,variant,color,instances}] of sets){
        const code=type===5?3:type;
        if(!geometry.has(key))geometry.set(key,factories[code](T,variant,color));
        const mesh=new T.InstancedMesh(geometry.get(key),type===5?glass:mat,instances.length);
        const matrix=new T.Matrix4();
        for(const [i,[x,y,z,s,turn]]of instances.entries()){
          matrix.makeRotationY(R+turn);
          matrix.scale(new T.Vector3(s,s,s));
          matrix.setPosition(x,y,z);
          mesh.setMatrixAt(i,matrix);
        }
        mesh.name=name+' · '+['절화','물통','포장지','화병','넝쿨','유리병'][type];
        mesh.computeBoundingSphere();
        K.addMesh(mesh,{stationaryInstances:true});
      }
    }
    return {
      bouquet:(u,v,y,span,kind,color,a=0)=>add(0,kind,color,u,v,y,span,a),
      bucket:(u,v,y,s,k)=>add(1,k,0,u,v,y,s),
      paper:(u,v,y,s,k)=>add(2,k,0,u,v,y,s),
      vessel:(u,v,y,s,k,transparent=false)=>add(transparent?5:3,k,0,u,v,y,s),
      vine:(u,v,y,s,k)=>add(4,k,0,u,v,y,s),
      flush,
    };
  };
}
