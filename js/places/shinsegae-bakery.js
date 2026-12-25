// BO&MIE's counter still uses its own detailed pastry asset. These batches
// supply the separate back bar, within the stepped bakery footprint only.
const goods=[
  ['르방','LEVAIN',.245,.179,.135],
  ['크로아상','CROISSANT',.182,.109,.094],
  ['비엔누아즈','VIENNOISE',.151,.147,.082],
  ['쇼콜라 비엔누아즈','CHOCOLAT',.232,.097,.087]
];
const pi=Math.PI;
const metal={tex:'metal',color:0xa77c42,gloss:.51},lit={tex:'emit',color:0xffeecb};
const shade=0x493523,ivory=0xf4e8d7,black=0x221b19;

function flourAndCrust(K){
  const rand=K.rand(4382);
  const key=K.texture('ssg_bakery_flour',512,512,(g,w,h)=>{
    for(let type=0;type<4;type++){
      g.save();g.translate(type%2*256,Math.floor(type/2)*256);
      g.fillStyle=['#d0a766','#ec8e39','#efc172','#e6a255'][type];g.fillRect(0,0,256,256);
      for(let i=0;i<4100;i++){
        g.fillStyle=i%2===1?'#78442135':'#fff8c344';g.fillRect(256*rand(),256*rand(),rand()*3,rand()*2);
      }
      if(type===0){
        for(let i=0;i<1050;i++){
          const x=rand()*256,y=rand()*256;
          g.fillStyle='#fbf4d569';g.fillRect(x,y,1.4+rand()*4,1+rand()*2);
        }
        for(let i=0;i<4;i++){
          g.beginPath();g.moveTo(32+48*i,66);g.quadraticCurveTo(57+48*i,115,48+48*i,193);
          for(const [width,color]of [[11,'#9f5a30'],[6,'#f6cf8d'],[2,'#fff3c7']]){
            g.lineWidth=width;g.strokeStyle=color;g.stroke();
          }
        }
      }else if(type===3){
        for(let n=0;n<62;n++){
          const x=rand()*237+8,y=rand()*230+13;
          g.save();g.translate(x,y);g.rotate(pi*rand());
          g.fillStyle='#64331f';g.fillRect(-4,-4,10,9);
          g.fillStyle='#48251d';g.fillRect(-4,-3,7,7);
          g.fillStyle='#e6a86e';g.fillRect(-2,-3,4,1.5);
          g.restore();
        }
      }else{
        const amount=type===2?240:85;
        for(let k=0;k<amount;k++){
          const x=rand()*246,y=rand()*246;
          g.fillStyle=k%4===0?'#b8783d':'#ffe7b9';g.fillRect(x,y,rand()*4+.72,1.25);
        }
      }
      g.restore();
    }
  });
  return new K.THREE.MeshPhongMaterial({map:K.T.surface(key).tex,vertexColors:true,
    specular:0x2c1c11,shininess:17});
}

// The crescent has folded, overlapping pastry bands. The small ring and
// both loaves have their own sections, silhouettes and browning patterns.
function dough(T,kind){
  const pos=[],uv=[],col=[],index=[];
  const ring=kind===2,fold=kind===1;
  const n=ring?14:fold?28:kind===3?21:13,m=fold?8:9;
  for(let j=0;j<=n;j++){
    const u=j/n,t=u*2-1,tip=Math.abs(t);
    for(let i=0;i<=m;i++){
      const v=i/m,a=(v-.5)*2*pi;
      let x,y,z,brown;
      if(ring){
        const b=2*pi*u,r=.282+.227*Math.cos(a);
        x=Math.cos(b)*r;
        y=.45+.475*Math.sin(a)+.025*Math.sin(5*b);
        z=Math.sin(b)*r;
        brown=.68+.24*Math.cos(7*b+a*.36)**2;
      }else{
        const [rounded,score]=fold?[.52,7]:kind===0?[.48,4]:[.56,5];
        const crust=fold?Math.pow(1-tip**1.3,.68)*.83+.147:Math.max(.035,(1-tip**2.48)**rounded);
        const k=(u*score+.04*Math.sin(a)+.18)%1;
        const cut=fold?Math.sin(pi*k)**2:kind===3?Math.max(0,1-k*3)*Math.max(0,Math.cos(a)):0;
        const r=crust*(fold?.794+.192*cut:1-.16*cut);
        x=t*.5+(fold?.008*Math.sin(a):0);
        z=.499*r*Math.sin(a)+(fold?.344*t*t:0);
        y=.46+.511*r*Math.cos(a)+(fold?-.224*tip**1.6:0);
        if(!fold)y-=.16*(1-crust);
        brown=fold?.61+.52*cut:.91+.19*cut;
      }
      const tone=Math.max(.29,brown*Math.min(1,.475+Math.max(0,y)*.97));
      const k=pos.length/3;
      pos.push(x,Math.max(0,y),z);
      col.push(tone,tone*(.77+.23*tone),tone*(.68+.32*tone));
      uv.push((kind%2+.025+u*.95)/2,1-(Math.floor(kind/2)+.025+v*.95)/2);
      if(i&&j)index.push(k-m-2,k-m-1,k,k,k-1,k-m-2);
    }
  }
  if(!ring){
    const a=n*(m+1);
    for(let i=1;i<m-1;i++)index.push(0,i+1,i,a,a+i,a+i+1);
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geom.setAttribute('color',new T.Float32BufferAttribute(col,3));
  geom.setIndex(index);geom.computeVertexNormals();geom.computeBoundingBox();
  return geom;
}

function bake(K,pins){
  const T=K.THREE,mat=flourAndCrust(K);
  const m=new T.Matrix4(),q=new T.Quaternion(),axis=new T.Vector3(0,1,0);
  const point=new T.Vector3(),size=new T.Vector3(),c=new T.Color();
  for(const [id,items]of pins.entries()){
    const [name,,width,depth,height]=goods[id],mesh=new T.InstancedMesh(dough(T,id),mat,items.length);
    mesh.name='보앤미 · '+name;
    for(const [i,p]of items.entries()){
      const f=p.scale;
      m.compose(point.set(p.x,p.y,p.z),q.setFromAxisAngle(axis,p.yaw),size.set(width*f,height*f,depth*f));
      mesh.setMatrixAt(i,m);mesh.setColorAt(i,c.setScalar(p.tint));
    }
    mesh.computeBoundingBox();mesh.computeBoundingSphere();
    K.addMesh(mesh,{stationaryInstances:true});
  }
}

function timber(K,name,pale=false){
  return K.texture('ssg_bakery_'+name,512,512,(g,w,h)=>{
    const rand=K.rand(pale?840:4814);
    const palette=pale?['#e9d7c5','#ecdfcf','#eee1d0','#e9decd','#ddccba']:
      ['#bc8e5c','#bc9058','#caa26e','#ba8a50','#bf8f59'];
    g.fillStyle=pale?'#b3a59a':'#785439';g.fillRect(0,0,w,h);
    for(let i=0;i<8;i++){
      const t=(i%3)*83;
      for(let j=-1;j<3;j++){
        const y=t+j*256;
        g.fillStyle=palette[Math.floor(rand()*palette.length)];
        g.fillRect(i*64+1,y+1,63,255);
      }
      for(let j=0;j<52;j++){
        const x=i*64+2+rand()*60,span=rand()*4;
        g.beginPath();g.moveTo(x,0);
        g.bezierCurveTo(x-span,h*.23,x+span,h*.58,x,h);
        g.strokeStyle=j%3===1?'rgba(80,51,28,.09)':'rgba(249,220,178,.13)';
        g.lineWidth=rand()+.34;g.stroke();
      }
    }
  },pale?[1.48,2.27]:[1.632,2.81]);
}

// Thin brass ribs over a faceted inner shade, as in the operator's opening
// photograph. Opaque triangles face the customer below each pendant.
function pendant(K,P,u,v,y){
  const [x,z]=P(u,v);
  const point=(r,a,h)=>[x+r*Math.cos(a),y+h,z+r*Math.sin(a)];
  const cylinder=(a,r,h,mat,n=8)=>K.cyl({x,z,y:y+a,r,h,mat,seg:n,solid:false});
  cylinder(3.326,.083,.082,shade);
  cylinder(2.631,.009,.732,black,5);
  cylinder(2.563,.046,.143,metal);
  cylinder(2.358,.125,.088,lit,12);
  cylinder(2.213,.365,.018,metal,24);
  cylinder(2.198,.335,.022,lit,24);
  for(let i=0;i<24;i++){
    const a=2*pi*i/24,b=a+2*pi/24;
    const normal=[Math.cos(a)*.80,.6,Math.sin(a)*.80];
    K.quad(i%2?0xc58d42:0xe0ab5c,[point(.352,a,2.223),point(.352,b,2.223),
      point(.047,b,2.59),point(.047,a,2.59)],normal);
    K.quad(metal,[point(.371,a-.024,2.222),point(.371,a+.024,2.222),
      point(.052,a+.083,2.594),point(.052,a-.083,2.594)],normal);
  }
}

// Four letterpress-style menu panels, with original line drawings of the
// shelf stock. They share one atlas and use the existing stair-side frames.
function press(K){
  return K.texture('ssg_bakery_plates',1024,768,(g,w,h)=>{
    const rand=K.rand(961);
    for(const [id,[ko,en]]of goods.entries()){
      const ink=id%2?'#744322':'#584535';
      g.save();g.translate(id%2*512,Math.floor(id/2)*384);
      g.fillStyle=id%2?'#f1dfbf':'#eee4d5';g.fillRect(0,0,512,384);
      g.lineWidth=1;g.strokeStyle='#b59569';g.strokeRect(18,18,476,348);
      g.textAlign='center';g.fillStyle=ink;g.font='bold 17px Georgia,serif';
      g.fillText('B O   &   M I E',256,56);
      g.font='bold 34px Georgia,serif';g.fillText(en,256,291);
      g.font='21px serif';g.fillText(ko,256,327);
      g.strokeStyle=ink;g.lineWidth=2.6;
      function ellipse(x,y,a,b,r=0){
        g.beginPath();g.ellipse(x,y,a,b,r,0,2*pi);g.stroke();
      }
      g.save();g.translate(256,161);g.rotate(-.13);
      if(id===0){
        ellipse(0,0,115,59);ellipse(0,3,113,51);
        for(let k=0;k<5;k++){
          const x=(k-2)*35,z=34-4*Math.abs(k-2);
          g.beginPath();g.moveTo(x-15,-z);
          g.bezierCurveTo(x+12,-z+3,x+18,z-10,x+12,z);
          g.quadraticCurveTo(x+2,0,x-15,-z);g.stroke();
        }
      }else if(id===1){
        for(let k=-4;k<=4;k++){
          const t=Math.abs(k);
          ellipse(k*23,t*t*1.62-8,19,52-t*8,k*.144);
          g.lineWidth=1;ellipse(k*23+4,t*t*1.62-8,17,49-t*8,k*.144);g.lineWidth=2.6;
        }
      }else if(id===2){
        ellipse(0,0,82,58);ellipse(0,6,78,54);ellipse(0,-5,24,16);
        for(let j=0;j<154;j++){
          const a=rand()*2*pi,r=30+rand()*46;
          g.fillRect(r*Math.cos(a),r*.66*Math.sin(a)-4,2,3);
        }
      }else{
        ellipse(0,0,121,43);
        for(let i=0;i<7;i++){
          const x=(i-3)*28;
          g.beginPath();g.moveTo(x-16,19);g.quadraticCurveTo(x-4,-11,x+12,-28);g.stroke();
        }
        for(let j=0;j<34;j++)g.fillRect(rand()*174-87,rand()*42-20,4+rand()*4,4);
      }
      g.restore();
      g.fillStyle='#4b2b161c';for(let k=0;k<4701;k++)g.fillRect(rand()*512,rand()*384,1,1);
      g.restore();
    }
  });
}

export function bakeryRoom(K,{P,RA,y,box,sign,rect,finish,fillFixture}){
  const rand=K.rand(367),pins=goods.map(()=>[]);
  const shadow=K.texture('ssg_pastry_shadow',128,96,(g,w,h)=>{
    g.translate(w/2,h/2);g.scale(1,.75);
    const grad=g.createRadialGradient(0,0,3,0,0,62);
    grad.addColorStop(0,'#5e3a19cf');grad.addColorStop(.61,'#4122086d');grad.addColorStop(1,'#4f280600');
    g.fillStyle=grad;g.fillRect(-64,-64,128,128);
  },[1,1],{transparent:true});
  const backlight=K.texture('ssg_bakery_case_liner',128,192,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#83542e');grad.addColorStop(.055,'#ffebbf');
    grad.addColorStop(.23,'#ffe8b8');grad.addColorStop(.79,'#c4a874');grad.addColorStop(1,'#9a7746');
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    g.fillStyle='#8d56291b';
    for(let i=0;i<=w;i+=8)g.fillRect(i,0,1,h);
  });
  const wallPanel=K.texture('ssg_bakery_reed',128,128,(g,w,h)=>{
    g.fillStyle='#e9d4b8';g.fillRect(0,0,w,h);
    for(let i=0;i<128;i+=8){
      g.fillStyle='#c19f76';g.fillRect(i,0,1,h);g.fillStyle='#efdec9';g.fillRect(i+2,0,2,h);
    }
  },[.52,.52]);
  function darken(u,v,w,d,a){
    K.quad(shadow,[[-w,-d],[w,-d],[w,d],[-w,d]].map(([du,dv])=>{
      const [x,z]=P(u+du,v+dv);return [x,y+a,z];
    }),[0,1,0]);
  }
  const oak=timber(K,'rack'),floor=timber(K,'limed',true);
  const wood={tex:oak,color:0xffead1},paper=0xe9d2ae;
  const piece=(u,v,w,d,h,t,m)=>box(u,v,w,d,y+h,t,m,{solid:false});
  const text=(s,u,v,a,w,h,fg='#30231b')=>sign(s,u,v,y+a,'N',w,h,
    {fg,bg:null,bold:h>.09,font:'sans-serif',offset:.003,pxPerM:h>.09?241:707});
  // Keep the white customer aisle and stair footprint outside the overlay.
  for(const r of [[5.65,67.431,10.382,78.744],[1.49,76.32,5.65,78.744]]){
    finish(r,y+.017,{tex:floor,gloss:.17},[1.48,2.27]);
    const [a,b,c,d]=r;
    piece((a+c)/2,(b+d)/2,c-a,d-b,3.411,.119,ivory);
    K.phys.addCeiling(rect(...r),y+3.411);
  }
  // White coffer on the aisle. A partial timber canopy belongs to the
  // cabinet, short of the public route and the existing exit door.
  piece(8.005,72.421,4.681,9.762,3.333,.077,ivory);
  for(const u of [5.84,10.208]){
    piece(u,72.48,.094,9.48,3.308,.024,metal);
    piece(u,72.42,.043,9.303,3.299,.01,lit);
  }
  for(const u of [6.386,9.644])for(let i=0;i<4;i++){
    const v=68.384+i*2.265,[x,z]=P(u,v);
    K.cyl({x,z,y:y+3.315,h:.018,r:.094,mat:shade,seg:10,solid:false});
    K.cyl({x,z,y:y+3.309,h:.019,r:.058,mat:lit,seg:10,solid:false});
  }
  for(const p of [[8.581,71.245],[8.581,72.956],[6.93,75.807]])pendant(K,P,...p,y);

  const left=1.792,right=10.332,width=right-left,mid=(left+right)/2;
  fillFixture(mid,78.347,width,.754,2.697);
  piece(mid,78.699,width,.099,.026,3.301,wood);
  piece(mid,78.353,width,.619,.015,.212,shade);
  piece(mid,78.045,width-.057,.017,.163,.045,lit);
  piece(mid,78.332,width,.728,.207,.427,wood);
  piece(mid,78.321,width+.032,.789,.592,.07,{tex:'marble',color:0xeaddcc});
  piece(mid,78.098,width,1.286,3.019,.305,shade);
  for(let j=0;j<9;j++)piece(mid,77.524+j*.142,width,.112,2.993,.194,wood);
  piece(mid,77.48,width,.079,2.989,.028,lit);
  piece(mid,78.481,width,.435,2.156,.947,wood);
  piece(mid,78.19,width,.669,2.113,.069,shade);
  piece(mid,77.873,width-.044,.042,2.115,.02,metal);
  piece(mid,78.049,width-.06,.039,2.102,.014,lit);
  const bays=5,span=width/bays;
  for(let i=0;i<=bays;i++){
    const u=left+i*span;
    piece(u,78.351,.066,.674,.635,2.5,wood);
    piece(u,78.003,.021,.029,.706,1.97,metal);
    if(i===bays)break;
    const a=u+span/2;
    for(const side of [-1,1]){
      const x=a+side*span*.242;
      piece(x,77.963,span*.479,.025,.214,.364,wood);
      piece(x,77.941,.158,.041,.485,.023,metal);
    }
    if(i===1||i===3){
      piece(a,78.225,span-.126,.087,2.311,.562,lit);
      piece(a,78.161,span-.056,.035,2.881,.029,metal);
      text('BO&MIE',a,78.174,2.645,1.169,.327,'#231a13');
      text('P A R I S',a,78.173,2.446,.74,.089,'#372c1e');
    }else{
      for(let k=0;k<9;k++)piece(a+(k-4)*.178,78.249,.057,.061,2.20,.814,wood);
      piece(a,78.198,span-.082,.082,2.248,.029,lit);
    }
    for(let j=0;j<3;j++){
      const h=.663+j*.467,id=[[0,2,3],[1,1,0],[3,2,3],[0,3,0],[2,1,2]][i][j];
      if(j){
        piece(a,78.322,span-.058,.69,h-.054,.054,wood);
        piece(a,77.963,span-.034,.024,h-.03,.019,metal);
        piece(a,78.046,span-.065,.038,h-.062,.011,lit);
      }
      const trayW=span-.104;
      const panelPoint=(du,dy)=>{
        const [x,z]=P(a+du,78.623);return [x,y+h+dy,z];
      };
      K.quad(backlight,[panelPoint(trayW/2,0),panelPoint(-trayW/2,0),
        panelPoint(-trayW/2,.412),panelPoint(trayW/2,.412)],[-Math.sin(RA),0,-Math.cos(RA)]);
      piece(a,78.284,trayW,.577,h,.019,shade);
      piece(a,78.286,trayW-.028,.518,h+.018,.006,paper);
      for(const side of [-1,1]){
        piece(a,78.284+side*.277,trayW,.017,h+.011,.028,metal);
        piece(a+side*(trayW/2-.009),78.283,.018,.553,h+.016,.035,wood);
      }
      const columns=[5,7,8,5][id];
      for(let n=0;n<columns;n++){
        if(n===i+1&&j%2)continue;
        const x=a+(n-(columns-1)/2)*(trayW-.052)/columns;
        for(let row=0;row<(j===1?2:1);row++){
          const u=x+(rand()-.5)*.023,v=78.19+row*.217+.037*(rand()-.5);
          const [wx,wz]=P(u,v);
          darken(u,v,goods[id][2]*.66,goods[id][3]*.69,h+.026);
          pins[id].push({x:wx,y:y+h+.024,z:wz,
            scale:.93+rand()*.116,yaw:RA+rand()*.267-.119,tint:.846+rand()*.154});
        }
      }
      const offset=a+(i%2===0?.444:-.444);
      piece(offset,77.951,.382,.026,h-.061,.146,black);
      piece(offset,77.935,.361,.009,h-.051,.126,0xfcf3dd);
      text(goods[id][0],offset,77.928,h+.026,.333,.054);
      text(goods[id][1],offset,77.928,h-.021,.267,.033,'#775632');
    }
  }
  bake(K,pins);

  // The full-height wall to the left of the display is not a service
  // door. Return the cabinet finish along that edge without glazing the
  // door in the opposite staircase wall.
  for(let j=0;j<6;j++){
    const v=68.449+j*1.49;
    piece(10.357,v,.061,1.462,.019,3.29,j%3===0?wood:wallPanel);
    piece(10.317,v-.731,.034,.016,.102,3.049,metal);
  }
  piece(10.317,72.228,.042,9.064,.026,.115,shade);
  piece(10.31,72.273,.051,9.073,2.753,.081,shade);
  piece(10.309,72.273,.038,9.038,2.737,.017,lit);
  // A pale reeded return wraps the blank stair shaft. Leave the 2 m
  // access from v=74.20 to 76.20 and its illuminated exit sign exposed.
  piece(5.947,70.654,.041,6.628,.048,2.686,wallPanel);
  piece(5.979,70.654,.038,6.629,.048,.111,shade);
  piece(5.993,70.654,.056,6.629,2.686,.118,metal);
  piece(6.011,70.654,.054,6.629,2.659,.021,lit);
  for(const v of [67.477,69.073,70.663,72.243,73.834]){
    piece(5.994,v,.061,.042,.158,2.516,metal);
  }
  for(const v of [68.302,69.875,71.472,73.019]){
    piece(6.04,v,.039,1.121,1.127,.892,shade);
    piece(6.062,v,.013,1.075,1.153,.841,ivory);
  }
  const plates=press(K);
  for(const [i,v]of [68.302,69.875,71.472,73.019].entries()){
    const at=(w,h)=>{const [x,z]=P(6.074,v-w);return [x,y+h,z];};
    const a=i%2*.5+.003,b=.5-Math.floor(i/2)*.5+.003;
    K.quad(plates,[at(-.528,1.176),at(.528,1.176),at(.528,1.971),at(-.528,1.971)],
      [Math.cos(RA),0,-Math.sin(RA)],[[a,b],[a+.494,b],[a+.494,b+.494],[a,b+.494]]);
  }
  for(const [height,tint]of [[2.705,metal],[3.328,shade]])
    piece(8.142,67.245,4.363,.184,height,.063,tint);
  // Lintel spans the doorway, not the walking surface.
  piece(8.142,67.314,4.351,.217,2.737,.566,black);
  piece(8.142,67.178,4.318,.047,2.695,.024,lit);
  sign('BO&MIE',10.301,72.104,y+2.197,'W',1.853,.411,
    {bg:'#f8efdb',fg:'#30241a',pxPerM:182,offset:.025});
}
