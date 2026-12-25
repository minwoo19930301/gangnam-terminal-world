// The rear of 발효:곳간 is stepped. Keep the lane at u=19.2 open from
// the counter to the front of the second run of cold cases. Plan and stock
// sources, including what was estimated, are recorded in shinsegae.json.
const provisions=[
  ['된장','숙성 된장',0x805027,0x3c3026,.067,.160],
  ['고추장','순창 고추장',0x782514,0x35251d,.068,.147],
  ['장아찌','오이 장아찌',0x576333,0xb39762,.070,.173],
  ['조청','도라지 조청',0x8e4820,0x9a7544,.064,.156],
  ['생강청','생강청',0xc67b26,0x26211c,.049,.293],
  ['숙성액','매실 숙성액',0x814325,0x29231a,.055,.312]
];

// A paper wrap has its own UVs on the curved surface. The remaining
// vertices sample the unprinted white margin, tinted by the glass colour.
function provisionPaper(K){
  const T=K.THREE;
  const paper=K.texture('ssg_pantry_wraps',1024,512,(g,w,h)=>{
    g.fillStyle='#fff';g.fillRect(0,0,w,h);
    for(let j=0;j<provisions.length;j++){
      const x=j%4*256,y=Math.floor(j/4)*256,vertical=j>3;
      g.save();g.translate(x+128,y+128);
      g.fillStyle='#f3e9d8';g.fillRect(-128,-128,256,256);
      g.strokeStyle='#ab9b86';g.lineWidth=2;g.strokeRect(-115,-108,230,216);
      g.fillStyle='#5a4132';g.textAlign='center';g.textBaseline='middle';
      g.font='bold 23px serif';g.fillText('발효:곳간',0,-77);
      g.fillStyle='#3b2820';
      if(vertical){
        g.font='bold 31px serif';[...provisions[j][0]].forEach((c,i)=>g.fillText(c,0,-26+36*i));
      }else{
        g.font='bold 44px serif';g.fillText(provisions[j][1],0,-6,195);
        g.fillStyle='#ab9782';g.fillRect(-71,45,142,3);g.fillRect(-51,61,102,3);
      }
      g.fillStyle='#a44935';g.fillRect(67,55,29,31);
      g.font='bold 18px serif';g.fillStyle='#eee2ca';g.fillText('곳',81,71);
      g.restore();
    }
  });
  return new T.MeshPhongMaterial({map:K.T.surface(paper).tex,vertexColors:true,
    shininess:42,specular:0x493f35});
}

function preserve(T,id){
  const [,,body,cap]=provisions[id],tall=id>3;
  const wall=tall?[[0,.90],[.03,1],[.07,1],[.56,1],[.64,.91],[.71,.46],[.876,.46]]:
    [[0,.83],[.068,1],[.17,1],[.726,1],[.79,.94],[.825,.81]];
  const lid=tall?[[.874,.52],[.978,.52],[1,.42]]:[[.823,.94],[.948,.94],[1,.83]];
  const rgb=[],uv=[],positions=[],indices=[],c=new T.Color();
  const sides=8;
  function rings(profile,paint,wrap=false){
    for(let j=0;j<profile.length;j++){
      const [h,r]=profile[j];
      for(let i=0;i<=sides;i++){
        const a=2*Math.PI*i/sides-Math.PI,idx=positions.length/3;
        positions.push(-Math.sin(a)*r,h,-Math.cos(a)*r);
        c.setHex(paint);
        const tone=j===0?.48:j===1?.8:.99;
        rgb.push(c.r*tone,c.g*tone,c.b*tone);uv.push(.94,.16);
        // Skip the strip covered by paper. Duplicate its seam vertices
        // below to keep printing from stretching across shoulder and foot.
        if(j&&i&&!(wrap&&j===3&&(i>2&&i<=6))){
          const a=idx-sides-2,b=a+1;
          indices.push(a,b,idx,idx,idx-1,a);
        }
      }
    }
  }
  rings(wall,body,true);
  rings(lid,cap);
  const last=positions.length/3-sides-1;
  for(let i=1;i<sides-1;i++)indices.push(last,last+i,last+i+1);
  for(let j=0;j<=1;j++){
    for(let i=0;i<=4;i++){
      const k=positions.length/3,a=2*Math.PI*(i-2)/sides;
      positions.push(-Math.sin(a),wall[2+j][0],-Math.cos(a));
      const bright=.81+.16*Math.cos(a);
      rgb.push(bright,bright,bright);
      uv.push((id%4+.025+.95*i/4)/4,1-(Math.floor(id/4)+.97-j*.94)/2);
      if(j&&i)indices.push(k-6,k-5,k,k,k-1,k-6);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingBox();
  return geo;
}

// Heat-sealed top, folded gusset and deliberately uneven sides. This is a
// soft packet, not a cuboid with its front label hanging in space. The two
// papers share a canvas and a material, independent of packet dimensions.
function riceBags(K,items){
  const T=K.THREE;
  const key=K.texture('ssg_pantry_grain',512,512,(g,w,h)=>{
    const rnd=K.rand(215);
    g.fillStyle='#d7b684';g.fillRect(0,0,w,h);
    for(let i=0;i<7000;i++){
      g.fillStyle=i%2?'#75542c32':'#f8e7cd40';g.fillRect(rnd()*w,rnd()*h,1.2,2.5);
    }
    g.strokeStyle='#78564465';g.lineWidth=1;
    for(let i=-w;i<w;i+=6){
      g.beginPath();g.moveTo(i,0);g.lineTo(i+h,h);g.stroke();
      g.beginPath();g.moveTo(i,h);g.lineTo(i+h,0);g.stroke();
    }
    for(const y of [6,9,13,17,495,498,501]){g.fillStyle='#6c482c4a';g.fillRect(0,y,w,1)}
    for(let j=0;j<2;j++){
      const x=128+j*256;
      g.fillStyle=j?'#ece3d1':'#f1ebdf';g.fillRect(x-65,142,130,248);
      g.strokeStyle='#9e8f77';g.strokeRect(x-59,149,118,233);
      g.fillStyle='#4a3c2b';g.textAlign='center';
      g.font='bold 17px serif';g.fillText('발효:곳간',x,182);
      g.font='bold 30px serif';
      [...(j?'소식재배미':'미숫가루')].forEach((c,i)=>g.fillText(c,x+24,227+i*34));
      g.fillStyle='#c3b69e';for(let i=0;i<3;i++)g.fillRect(x-28+i*8,205,3,89-12*i);
      g.fillStyle='#b84528';g.fillRect(x-36,333,19,20);
    }
  });
  const mat=new T.MeshLambertMaterial({map:K.T.surface(key).tex,vertexColors:true,side:T.DoubleSide});
  const matrix=new T.Matrix4(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0);
  const v=new T.Vector3(),s=new T.Vector3(),c=new T.Color();
  for(const type of [0,1]){
    const pins=items.filter(i=>i.type===type);
    if(!pins.length)continue;
    const positions=[],uv=[],idx=[],colors=[];
    for(const side of [-1,1]){
      let row=0;
      for(const [h,x,d,z]of [[0,.43,.0,.04],[.024,.43,.49,0],[.13,.51,.52,0],[.54,.46,.5,.04],[.896,.46,.33,.07],[.958,.5,.023,.08],[1,.515,0,.09]]){
        for(let i=0;i<=6;i++){
          const k=positions.length/3,a=(i-3)/3;
          positions.push(a*x,h,side*d*(1-a**4)+z);
          uv.push((type+.5+a*.47)/2,1-.004-(1-h)*.992);
          const tone=(1-a**4*.153)*(h<.1?.67:h>.95?.82:1);
          colors.push(tone,tone,tone);
          if(i&&row)idx.push(k-8,k-7,k,k,k-1,k-8);
        }
        row++;
      }
    }
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geom.setIndex(idx);geom.computeVertexNormals();geom.computeBoundingBox();
    const mesh=new T.InstancedMesh(geom,mat,pins.length);
    mesh.name='발효:곳간 · '+(type?'쌀':'미숫가루');
    for(const [i,p]of pins.entries()){
      matrix.compose(v.set(p.x,p.y,p.z),q.setFromAxisAngle(axis,p.yaw),s.set(p.w,p.h,p.d));
      mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,c.setScalar(.87+.11*(i%7)/6));
    }
    mesh.computeBoundingBox();mesh.computeBoundingSphere();
    K.addMesh(mesh,{stationaryInstances:true});
  }
}

export function fermentDisplays(K,{P,RA,y,box,sign,rect}){
  const T=K.THREE,rand=K.rand(8854),metal={tex:'metal',color:0x262521,gloss:.56};
  const seal=0x151613,brass={tex:'metal',color:0xc6a567,gloss:.55};
  const oak={tex:'wood',color:0xcdaa75},cream=0xf5ead6,lip=0xb19a72,lit={tex:'emit',color:0xffefd4};
  const piece=(u,v,w,d,h,t,mat)=>box(u,v,w,d,y+h,t,mat,{solid:false});
  const reflections=K.texture('ssg_pantry_cold_light',256,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,w,h*.064);
    for(const [p,a]of [[0,.048],[.018,.162],[.035,.074],[.31,.025],[.36,.036],[.375,.171],[.49,.128],[.515,.045],[.95,.012],[1,.056]])
      grad.addColorStop(p,'rgba(237,245,243,'+a+')');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  },[1.411,2.014],{transparent:true});
  const glass=K.material('ssg_pantry_cooler_glass',new T.MeshPhongMaterial({
    map:K.T.surface(reflections).tex,color:0xedf7f4,specular:0xa2b29f,transparent:true,opacity:.82,depthWrite:false,shininess:60
  }));
  const shadow=K.texture('ssg_pantry_stock_shadow',96,96,(g,w,h)=>{
    const grad=g.createRadialGradient(48,48,6,48,48,46);
    grad.addColorStop(0,'#3b25159e');grad.addColorStop(.62,'#3b251537');grad.addColorStop(1,'#3b251500');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
  },[1,1],{transparent:true});
  const stock=provisions.map(()=>[]);
  function coldCase(left,right,back,first){
    const count=6,span=(right-left)/count,mid=(right+left)/2,w=right-left;
    piece(mid,back-.35,w,.6,0,.269,metal);
    piece(mid,back-.091,w,.082,.269,2.395,cream);
    // The cream interior lies behind the stock. Only the bottom and top
    // have full depth along the run. The customer-facing glass has a
    // single continuous collider, independent of the decorative mullions.
    const face=back-.762;
    K.phys.addWall(...P(left+.21,face+.337),...P(right-.21,face+.337),y,y+2.65,.372,'shinsegae');
    piece(mid,back-.387,w,.71,2.31,.365,metal);
    piece(mid,back-.421,w,.72,.201,.083,seal);
    piece(mid,face-.01,w,.045,2.626,.02,brass);
    piece(mid,face-.015,w,.007,.277,2.031,glass);
    piece(mid,back-.423,w,.704,2.303,.037,seal);
    piece(mid,face+.107,w-.078,.075,2.295,.008,lit);
    for(let i=0;i<=count;i++){
      const at=left+span*i;
      piece(at,face,.045,.078,.24,2.103,metal);
      if(i===0||i===count)piece(at,back-.414,.068,.64,.04,2.614,metal);
      if(i%2)for(const side of [-1,1]){
        piece(at+.055*side,face-.086,.021,.029,.984,.61,brass);
        for(const h of [1,1.56])piece(at+.055*side,face-.044,.023,.08,h,.022,metal);
      }
    }
    for(let row=0;row<5;row++){
      const surface=.31+row*.399;
      piece(mid,back-.401,w-.068,.598,surface-.044,.044,cream);
      piece(mid,face+.058,w-.068,.036,surface-.044,.043,metal);
      piece(mid,face+.033,w-.068,.014,surface-.013,.01,lip);
      if(row>0)piece(mid,face+.109,w-.124,.039,surface-.048,.004,lit);
      for(let i=0;i<count;i++){
        const id=first+Math.floor(i/2);
        const [,,,,r,h]=provisions[id],x=left+span*(i+.5);
        const slots=(id>3?9:6)-(row%2);
        const skip=(row*11+i*2+first)%13;
        piece(x,face+.037,.14,.007,surface-.035,.027,0xf4ecdf);
        for(let n=0;n<slots;n++){
          if(n===skip&&i%2&&row!==0)continue;
          const u=x+(n-(slots-1)*.5)*((span-.12)/slots);
          const v=face+.174+.052*rand();
          const [wx,wz]=P(u,v);
          const scale=.92+.155*rand()+.048*(row%2);
          const r2=r*1.87;
          K.quad(shadow,[[wx-r2,y+surface+.002,wz-r2],[wx+r2,y+surface+.002,wz-r2],
            [wx+r2,y+surface+.002,wz+r2],[wx-r2,y+surface+.002,wz+r2]],[0,1,0]);
          stock[id].push({wx,wz,base:y+surface,r:r*scale,h:h*(scale+.027*rand()),yaw:RA+(rand()-.5)*.31});
        }
      }
    }
    for(let i=0;i<3;i++){
      sign(provisions[first+i][0],left+(1+i*2)*span,face-.017,y+2.475,'N',1.27,.166,
        {bg:null,fg:'#f4e5c9',pxPerM:186,bold:false,offset:.007});
    }
  }
  coldCase(10.68,19.09,74.24,0);
  coldCase(19.92,26.98,78.76,3);
    // Only the short, two-sided legs fit the dry goods. Starting on the
  // inside of a wall, 'out' always means towards the customer. The front
  // board and the handles agree with a single full-height collision plane.
  const bags=[];
  function dryCase(u,from,end,side,bays,group){
    const mid=(from+end)/2,d=end-from,pitch=d/bays;
    const rail=(out,v,w,length,a,b,mat)=>piece(u+out*side,v,w,length,a,b,mat);
    const heading=side>0?'E':'W';
    K.phys.addWall(...P(u+.303*side,from+.20),...P(u+.303*side,end-.20),y,y+2.48,.309,'shinsegae');
    rail(.037,mid,.069,d,0,3.25,oak);
    rail(.317,mid,.55,d,0,.492,seal);
    rail(.311,mid,.584,d,.481,.073,cream);
    rail(.211,mid,.333,d,.551,1.72,0xcdbc9d);
    rail(.32,mid,.646,d,2.283,.412,metal);
    rail(.624,mid,.06,d,2.646,.026,brass);
    rail(.301,mid,.553,d,2.695,.555,oak);
    for(let i=0;i<=bays;i++){
      const a=from+i*pitch;
      rail(.328,a,.593,.052,.539,1.78,metal);
      if(i===bays)break;
      const v=a+pitch/2;
      rail(.597,v,.023,pitch-.017,.118,.361,oak);
      rail(.614,v,.015,.151,.395,.021,lip);
      sign(group&&i===0?'선물세트':(i%2?'쌀':'미숫가루'),u+.66*side,v,y+2.479,heading,
        pitch-.14,.145,{bg:null,fg:'#f3e8d3',pxPerM:170,bold:false,offset:.004});
      for(let j=0;j<4;j++){
        const shelf=.556+j*.431;
        rail(.377,v,.506,pitch-.036,shelf-.036,.036,oak);
        rail(.641,v,.021,pitch-.035,shelf-.033,.029,lip);
        rail(.647,v,.019,.17,shelf-.031,.026,cream);
        rail(.534,v,.047,pitch-.095,shelf+.388,.007,lit);
        if(group&&i===0){
          // Wrapped kraft gift boxes have a separate top and embossed belt.
          const n=Math.floor((pitch-.03)/.32),sz=(pitch-.042)/n;
          for(let k=0;k<n;k++){
            const z=v+(k-(n-1)/2)*sz,w=sz-.03;
            rail(.494,z,.209,w,shelf,.238,0xb58656);
            rail(.494,z,.214,w+.008,shelf+.23,.051,0xd3a776);
            rail(.492,z+sz*.208,.227,.052,shelf,.287,k%2?0x504136:0x74312b);
            rail(.604,z-sz*.09,.01,.09,shelf+.083,.057,0x482c1c);
          }
        }else{
          const n=Math.floor((pitch-.03)/.225),sz=(pitch-.042)/n;
          for(let k=0;k<n;k++){
            if(k===1&&j===2&&i%2)continue;
            const z=v+(k-(n-1)/2)*sz;
            const [wx,wz]=P(u+side*(.493+.029*rand()),z);
            bags.push({type:i%2,x:wx,z:wz,y:y+shelf,w:sz*(.835+.11*rand()),d:.128,
              h:.29+.062*rand(),yaw:RA-side*Math.PI/2+(rand()-.5)*.14});
          }
        }
      }
    }
  }
  dryCase(19.294,74.414,77.937,1,3,true);
  dryCase(27.154,75.68,77.93,-1,2,false);
  dryCase(27.154,67.665,71.99,-1,3,true);
  riceBags(K,bags);

  // Narrow fluted door returns flank the two openings on the plan.
  for(const v of [72.134,75.546]){
    piece(27.224,v,.374,.31,0,2.958,oak);
    for(let k=-2;k<=2;k++)piece(27.41,v+k*.056,.029,.019,.122,2.692,lip);
    piece(27.234,v,.408,.343,0,.128,metal);
    piece(27.046,v,.042,.282,.166,2.565,metal);
  }
  piece(27.247,73.84,.449,3.869,2.69,.574,metal);
  piece(27.492,73.84,.042,3.849,2.708,.031,brass);
  piece(27.027,73.84,.067,3.10,2.679,.017,lit);
  sign('발효:곳간',27.48,73.84,y+2.966,'E',1.97,.268,
    {bg:null,fg:'#fff9ea',bold:false,pxPerM:173});

  const mat=provisionPaper(K);
  const matrix=new T.Matrix4(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0);
  const v=new T.Vector3(),s=new T.Vector3(),c=new T.Color();
  for(const [id,items] of stock.entries()){
    const mesh=new T.InstancedMesh(preserve(T,id),mat,items.length);
    mesh.name='발효:곳간 · '+provisions[id][0];
    for(const [i,p] of items.entries()){
      matrix.compose(v.set(p.wx,p.base,p.wz),q.setFromAxisAngle(axis,p.yaw),s.set(p.r,p.h,p.r));
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,c.setScalar(.91+.09*rand()));
    }
    mesh.computeBoundingBox();mesh.computeBoundingSphere();
    K.addMesh(mesh,{stationaryInstances:true});
  }
  // Stepped soffit ends at each actual rear wall. No single slab crosses
  // the plan's white notch or the public corridor in front of the store.
  for(const [lo,hi,back]of [[10.54,19.21,74.24],[19.21,27.12,78.76]]){
    const mid=(lo+hi)/2,w=hi-lo,d=back-67.42,z=back-d/2;
    piece(mid,z,w,d,3.25,.155,cream);
    piece(mid,back-.577,w,1.154,2.675,.575,oak);
    piece(mid,back-1.157,w,.03,2.685,.04,lit);
    piece(mid,back-1.17,w,.028,2.66,.025,metal);
    for(const side of [-1,1]){
      const u=mid+(w/2-.63)*side;
      piece(u,z-.39,.17,d-1.72,3.221,.03,lip);
      for(let j=0;j<4;j++)piece(u,z-.39+(j-1.5)*(d-2.15)/4,.122,.122,3.209,.014,lit);
    }
    K.phys.addCeiling(rect(lo,67.42,hi,back),y+3.25);
  }
}
