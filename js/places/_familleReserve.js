import {bayFrame,blackened,walnut,bronze,gold,brushed,opal,
  contact,planter,cafeCup,cafeSetting} from './_familleCraft.js';

const dark={color:0x34271f,gloss:.3};
const shell={color:0xf0e3cf,gloss:.39};

// The north face follows the changing angle of the two real gallery edges.
// The central crest is an original brass coffee and star motif. No raster
// from the location photography is used as a storefront or a texture.
function reserveSeal(K) {
  return K.texture('famReserveEmblem',512,512,(g,w,h)=>{
    g.save();g.translate(w/2,h/2);
    const ring=(r,c,l=0)=>{
      g.beginPath();g.arc(0,0,r,0,2*Math.PI);
      if(l){g.strokeStyle=c;g.lineWidth=l;g.stroke();}
      else{g.fillStyle=c;g.fill();}
    };
    const radial=g.createRadialGradient(0,0,2,0,0,250);
    radial.addColorStop(0,'#38534a');radial.addColorStop(1,'#19251f');
    ring(256,radial);
    for(const [r,k] of [[246,4],[236,1],[168,2],[161,1]])ring(r,'#d6ae6c',k);
    g.fillStyle='#ffe8b7';g.textAlign='center';g.textBaseline='middle';g.font='bold 36px Georgia';
    function word(str,arc,start,dir=1){
      for(let i=0;i<str.length;i++){
        g.save();g.rotate(start+arc*(i/(str.length-1)-.5));
        g.translate(0,-201);if(dir<0)g.rotate(Math.PI);g.fillText(str[i],0,0);g.restore();
      }
    }
    word('STARBUCKS',2.409,0);
    word('RESERVE',-1.858,Math.PI,-1);
    for(const x of [-199,199]){g.save();g.translate(x,0);ring(6,'#d9ac69');g.restore();}
    g.beginPath();
    for(let i=0;i<10;i++){
      const a=i*Math.PI/5,r=i%2?16:38;
      g.lineTo(Math.sin(a)*r,-104-Math.cos(a)*r);
    }
    g.closePath();g.fillStyle='#efca85';g.fill();
    g.font='bold 130px Georgia';g.fillText('R',0,18);
    g.font='26px Georgia';g.fillText('8 0 0',0,111);
    g.restore();
  },[1,1]);
}

export function reserveFront(K,{y3,cx,cz,northRim,entryTubeWorld:beam}) {
  const lattice=0x6a4531;
  const cedar=[{tex:'wood',color:0xb98553},{tex:'wood',color:0xc89963},
    {tex:'wood',color:0x8b5d40},{tex:'wood',color:0xae7753}];
  for(let j=1;j<northRim.length;j++){
    const a=northRim[j-1],b=northRim[j];
    const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
    const f=bayFrame(K,(a[0]+b[0])/2,(a[1]+b[1])/2,y3,Math.atan2(a[1]-b[1],b[0]-a[0]));
    const count=Math.round(length/1.33);
    // Stop at the pitched liner. Small side clearances let the roof light
    // vary between the timber triangles, as in the café photographs.
    const height=u=>{
      const p=f.at(u,.06);
      return Math.max(3.22,Math.min(5.38,6.13-(Math.hypot(p.x-cx,p.z-cz)-12)*.494));
    };
    const loc=(x,y,v=0)=>f.xyz(x,.087+v,y);
    const r=f.at(0).rotY,normal=[Math.sin(r),0,Math.cos(r)];
    for(let i=0;i<count;i++){
      const l=(i/count-.5)*length,u=((i+1)/count-.5)*length;
      const hl=height(l),hu=height(u);
      const rows=[[.069,1.071,.069,1.071],[1.986,3.165,1.986,3.165],
        [3.165,hl,3.165,hu]];
      for(const [k,[lo,hi,bo,to]] of rows.entries()){
        if(hi-lo<.19||to-bo<.19)continue;
        const a=loc(l,lo),b=loc(u,bo),c=loc(u,to),d=loc(l,hi);
        const mid=loc((l+u)/2,(lo+hi+bo+to)/4);
        const verts=[a,b,c,d];
        for(let n=0;n<4;n++){
          const mat=k===0?cedar[(i+n+j)%4]:
            n===0||n===2?cedar[(i+k+n)%4]:(i+n+j)%2===0?shell:'glass';
          const tx=[[0,0],[1,0],[1,1],[0,1]];
          for(const dir of [-1,1]){
            const j=(n+1)%4;
            K.quad(mat,[verts[n],verts[j],mid,mid],normal.map(q=>q*dir),
              [tx[n],tx[j],[.5,.5],[.5,.5]]);
          }
        }
        beam(loc(l,lo,.018),loc(u,to,.018),.041,lattice);
        beam(loc(l,hi,.018),loc(u,bo,.018),.041,lattice);
        beam(loc(l,hi,.024),loc(u,to,.024),.068,lattice);
      }
      beam(loc(l,.041,.019),loc(l,hl,.019),.076,bronze);
    }
    beam(loc(length/2,.042),loc(length/2,height(length/2)),.074,bronze);
    for(const [h,d,mat] of [[.104,.148,dark],[1.096,.123,bronze],[1.96,.073,bronze],[1.901,.024,opal]])
      f.box(0,.074,h,length,.151,d,mat);
    f.box(0,.039,1.223,length,.028,.641,'glass');
  }
  const [x,z]=northRim[1],f=bayFrame(K,x,z+.63,y3,-.284),centre=2.587;
  const badge=reserveSeal(K),radius=1.423;
  const normal=[Math.sin(-.284),0,Math.cos(-.284)];
  const point=(i,r,d)=>f.xyz(Math.sin(i)*r,d,centre+Math.cos(i)*r);
  const uv=a=>[.5+.5*Math.sin(a),.5+.5*Math.cos(a)];
  for(let i=0;i<48;i++){
    const a=i*Math.PI/24,b=(i+1)*Math.PI/24;
    for(const dir of [1,-1]){
      const depth=dir*.118;
      K.quad(badge,[point(a,radius,depth),point(b,radius,depth),point(a,0,depth),point(a,0,depth)],
        normal.map(v=>v*dir),[uv(dir*a),uv(dir*b),[.5,.5],[.5,.5]]);
    }
    const mid=(a+b)/2;
    K.quad(bronze,[point(a,radius,-.118),point(b,radius,-.118),point(b,radius,.118),point(a,radius,.118)],
      [Math.sin(mid)*normal[2],Math.cos(mid),-Math.sin(mid)*normal[0]]);
    beam(point(a,radius,.129),point(b,radius,.129),.068,gold);
    beam(point(a,radius+.054,.035),point(b,radius+.054,.035),.036,opal);
  }
  for(const side of [-1,1]){
    f.box(side*.874,-.364,.65,.144,.687,.083,bronze);
    f.box(side*.874,-.364,3.51,.121,.687,.079,bronze);
  }
}

// Structural lantern, outer compression ring and the white steel frame below
// the pitched glazing. All members follow the original sixteen radial bays.
export function lantern(K,{cx,cz,roofY,entryTubeWorld:beam},rings){
  const polar=(i,r,y)=>[cx+r*Math.cos(i*Math.PI/8),y,cz+r*Math.sin(i*Math.PI/8)];
  const pearl={color:0xe3e1d8,gloss:.42};
  const brace={color:0xb5b4a8,gloss:.32};
  const lower=roofY-2.69;
  const glass=K.material('famLanternGlass',new K.THREE.MeshLambertMaterial({
    color:0x81b2b5,transparent:true,opacity:.35,depthWrite:false,side:K.THREE.DoubleSide
  }));
  for(let i=0;i<16;i++){
    const next=i+1,top=roofY-.624;
    const a=polar(i,4.65,top),b=polar(next,4.65,top),tip=polar(i,0,roofY);
    K.quad(glass,[a,b,tip,tip],[0,1,0]);
    beam(a,tip,.129,pearl);
    for(const [r,h,t,m] of [[.767,roofY-.16,.096,brace],[2.35,roofY-.366,.072,brace],
      [4.56,top-.018,.117,pearl],[4.493,lower+.385,.151,pearl],[4.519,lower,.129,pearl],
      [4.517,lower-.097,.056,opal],[11.786,rings[3][1]-.32,.115,pearl]]){
      beam(polar(i,r,h),polar(next,r,h),t,m);
    }
    beam(polar(i,4.56,top),polar(i,4.493,lower),.093,pearl);
    beam(polar(i,4.493,lower),polar(next,4.493,lower+.385),.049,brace);
    beam(polar(next,4.493,lower),polar(i,4.493,lower+.385),.049,brace);
    const outer=polar(i,11.786,rings[3][1]-.32),inner=polar(i,4.513,lower);
    beam(outer,inner,.157,pearl);
    // The inner tension ring sits below the compression ring. Alternating
    // V struts carry the two rows of electric downlights.
    for(const end of [i,next]){
      beam(polar(end,4.493,lower),polar(i+.5,3.97,lower-.619),.062,pearl);
      beam(polar(end,4.493,lower+.385),polar(i+.5,4.493,lower),.045,brace);
    }
    beam(polar(i+.5,3.97,lower-.619),polar(i+1.5,3.97,lower-.619),.094,bronze);
    for(const n of [i+.273,i+.728]){
      const [x,y,z]=polar(n,4.423,lower-.218);
      K.cyl({x,y,z,r:.148,h:.178,seg:10,mat:bronze,solid:false});
      K.cyl({x,y:y-.021,z,r:.127,h:.024,seg:10,mat:opal,solid:false});
    }
  }
  K.cyl({x:cx,y:roofY-.286,z:cz,r:.429,h:.217,seg:16,mat:bronze,solid:false});
  K.cyl({x:cx,y:roofY-.32,z:cz,r:.316,h:.046,seg:16,mat:opal,solid:false});
}


function loungeTree(K,{x,z,y,h,rot,beam,finish}) {
  const f=bayFrame(K,x,z,y,rot);
  const elm={tex:'wood',color:0x996240};
  contact(K,f,0,0,1.553,1.457);
  f.disk(0,0,.016,.327,.085,dark,12);
  f.disk(0,0,.083,.312,.067,bronze,12);
  f.disk(0,0,.135,.261,h-.975,finish.reeds,16);
  for(let i=0;i<10;i++){
    const a=i*Math.PI/5,b=(i+1)*Math.PI/5;
    const pt=(a,r,dy)=>f.xyz(r*Math.cos(a),r*Math.sin(a),dy);
    const ring=[[.261,h-.883],[.314,h-.654],[.508,h-.403],[.944,h-.076]];
    const yaw=(a+b)*.5-rot;
    for(let j=1;j<ring.length;j++){
      const [r0,y0]=ring[j-1],[r1,y1]=ring[j],angle=Math.atan2(r1-r0,y1-y0);
      K.quad(i%2?elm:walnut,[pt(a,r0,y0),pt(b,r0,y0),pt(b,r1,y1),pt(a,r1,y1)],
        [Math.cos(yaw)*Math.cos(angle),-Math.sin(angle),Math.sin(yaw)*Math.cos(angle)]);
      beam(pt(a,r0+.015,y0),pt(a,r1+.016,y1),.033,dark);
    }
  }
  f.disk(0,0,h-.082,.955,.068,dark,10);
  for(const d of [1,-1]){
    f.box(0,d*.258,1.804,.078,.105,.427,dark);
    f.box(0,d*.308,1.861,.053,.034,.297,opal);
  }
  // Glazed opal pendants, threaded armature and stem.
  for(const [dx,dz,base,r] of [[-.792,.163,2.574,.222],[.513,-.623,2.911,.173]]){
    beam(f.xyz(dx,dz,h-.077),f.xyz(dx,dz,base+.127),.021,dark);
    f.disk(dx,dz,base+r-.021,.077,.069,bronze,10);
    const [ox,oy,oz]=f.xyz(dx,dz,base);
    K.dome({x:ox,y:oy,z:oz,rx:r,ry:r,rz:r,hemi:false,seg:12,rings:6,mat:opal,solid:false});
    for(let j=0;j<6;j++){
      const a=j*Math.PI/6;
      const p=k=>f.xyz(dx+1.068*r*Math.sin(k)*Math.cos(a),
        dz+1.068*r*Math.sin(k)*Math.sin(a),base+r*Math.cos(k));
      for(let n=0;n<8;n++)beam(p(n*Math.PI/4),p((n+1)*Math.PI/4),.012,bronze);
    }
  }
}

function backbar(K,{cx,cz,y3,finish}){
  // These positions meet the actual collection of pastry cases, painted
  // menus and other items in the existing Blender coffee-trees model.
  const f=bayFrame(K,cx+14.02,cz-.9,y3,-Math.PI/2);
  const {box,disk,sign}=f;
  const shale={color:0x423d34,gloss:.46};
  contact(K,f,0,.119,5.861,2.25);
  box(0,0,0,4.8,1.054,.118,dark,true);
  box(0,0,.107,4.8,1.08,.873,finish.reeds,true);
  box(0,.523,.152,4.792,.054,.022,bronze);
  box(0,0,.98,4.90,1.167,.08,shale);
  box(0,.546,.94,4.69,.052,.021,opal);
  box(-.04,-1.56,0,4.95,.261,2.59,walnut);
  box(0,-1.31,.81,4.80,.513,.066,shale);
  box(0,-1.023,1.771,4.581,.094,.037,opal);
  for(const side of [-1,1]){
    box(side*2.416,-1.317,0,.105,.393,2.91,bronze);
    box(side*2.412,-1.081,.896,.037,.047,1.807,opal);
    box(side*2.359,.566,.154,.063,.022,.767,gold);
  }
  box(0,-1.363,2.923,4.961,.412,.068,bronze);
  box(0,-1.231,2.911,4.752,.089,.012,opal);
  sign('STARBUCKS   RESERVE',0,.55,.553,3.566,.357,'#f0d8a5');
  for(const [u,v] of [[.899,-1.154],[1.464,-1.154],[2.078,.216]]){
    disk(u,v,1.061,.103,.173,dark);
    disk(u,v,1.231,.127,.176,0x6c4229);
    disk(u,v,1.409,.127,.026,bronze);
  }
  for(const u of [1.567,1.781])cafeCup(f,u,.099,1.063,true);
  box(1.912,-1.231,.895,.847,.434,.141,dark);
  const staff=f.at(1.178,-.847);
  K.person(staff.x,y3,staff.z,{rotY:staff.rotY,shirt:0x355749,h:1.747});
  // A lower oak tasting rail turns into the ample space at the south end.
  const g=bayFrame(K,cx+13.05,cz+3.329,y3,-1.218);
  g.box(0,0,.011,2.748,.781,.971,finish.reeds,true);
  g.box(0,0,1,2.904,.854,.087,shale);
  g.box(0,.394,.983,2.639,.027,.036,opal);
  g.sign('RESERVE',0,.402,.648,1.684,.248);
  g.box(0,-.351,1.099,2.321,.091,.074,bronze);
  for(let i=-2;i<=2;i++){
    const u=i*.414;
    g.disk(u,-.093,1.087,.072,.146,brushed);
    g.disk(u,-.093,1.224,.068,.043,dark);
    g.box(u,.076,1.087,.139,.164,.013,0xeeebdf);
    g.disk(u,.086,1.103,.057,.061,0xf3f0e4);
    g.disk(u,.086,1.165,.047,.005,0x543221);
  }
}

export function reserveCafe(K,layout,forest) {
  const {cx,cz,y3,entryTubeWorld:beam,finish}=layout;
  backbar(K,layout);
  for(const [dx,dz,h,rot] of [[9.423,5.082,5.502,.897],[-7.647,9.118,4.814,.13],
      [2.415,10.991,5.071,-.262],[10.875,-6.659,4.523,.557]]){
    loungeTree(K,{x:cx+dx,z:cz+dz,y:y3,h,rot,beam,finish});
  }
  // The corner rooms are tangent to the glazed drum. Stop before both
  // garden and street doors, and preserve the continuous 1.8 m lift aisle.
  for (const [start,end] of [[-157,-119],[52,65],[89,114]]){
    const edge=(theta,r)=>[cx+r*Math.cos(theta),cz+r*Math.sin(theta)];
    for(let deg=start;deg<end;deg+=6){
      const a=deg*Math.PI/180,b=Math.min(deg+6,end)*Math.PI/180;
      const p=edge(a,13.44),q=edge(b,13.44);
      K.wall(...p,...q,y3,y3+1.12,{mat:walnut,thick:.168,solid:false});
      K.wall(...p,...q,y3+.485,y3+.598,{mat:0x485246,thick:.733,solid:false});
      K.wall(...p,...q,y3+1.086,y3+1.143,{mat:bronze,thick:.195,solid:false});
      const l=edge(a,13.71),r=edge(b,13.71),mid=(a+b)/2;
      const u=(deg-start)/45,v=(Math.min(deg+6,end)-start)/45;
      const plane=[[l[0],y3+.72,l[1]],[r[0],y3+.72,r[1]],[r[0],y3+3.08,r[1]],[l[0],y3+3.08,l[1]]];
      for(const normal of [-1,1]){
        K.quad(forest,plane,[normal*Math.cos(mid),0,normal*Math.sin(mid)],[[u,0],[v,0],[v,1],[u,1]]);
      }
      K.wall(...l,...r,y3+3.08,y3+3.16,{mat:walnut,thick:.123,solid:false});
      K.wall(...l,...r,y3+3.036,y3+3.064,{mat:opal,thick:.087,solid:false});
      K.cyl({x:l[0],z:l[1],y:y3+.632,r:.038,h:2.538,seg:6,mat:bronze,solid:false});
    }
  }
  for(const [u,v,rot,shirt] of [
    [-9.13,-6.682,1.32],[-10.98,-4.186,.464,0xa07f67],[-12.401,-1.43,.086],[-11.042,4.561,1.4,0x535b74],
    [-8.627,6.241,-.342],[-5.953,9.66,.313,0x51604e],[-2.806,11.534,-.26],[.644,11.737,.11,0x39443b],
    [7.879,8.746,-.798,0x705345],[9.356,-4.374,-1.52],[9.584,.324,-1.412,0x626c83]]){
    cafeSetting(K,{x:cx+u,z:cz+v,y:y3,rot,occupant:shirt,round:Math.abs(v)>2,
      cushion:shirt?0x745044:0x344941,turn:u<0?-1:1});
  }
  for(const [u,v,scale] of [[-9.4,3.553,1.136],[-7.455,-3.645,1.341],[8.797,-2.141,1.256],
    [-7.377,7.939,.941],[6.859,11.127,1.571],[-11.334,5.972,1.339],[6.184,-9.06,1.417]]){
    planter(K,cx+u,cz+v,y3,beam,scale,0x987e52);
  }
  // Two full-height reversible low-iron glass screens protect the entrance
  // without running across either comb plate or the stair/elevator approach.
  for(const [u,v,rot] of [[5.814,8.64,.53],[-5.845,8.717,-.58],[-12.52,-6.245,.546]]){
    const f=bayFrame(K,cx+u,cz+v,y3,rot);
    f.box(0,0,.122,2.669,.054,2.12,'glass');
    f.box(0,0,0,2.737,.129,.119,bronze);
    f.box(0,0,2.243,2.711,.124,.057,bronze);
    f.box(0,0,1.069,2.622,.066,.058,0xe0d9d0);
    for(const side of [-1,1])f.box(side*1.331,0,.068,.061,.095,2.206,dark);
    f.box(0,.014,.273,.854,.178,.593,dark);
    f.sign('STARBUCKS',0,.113,.669,.791,.144);
    f.sign('RESERVE',0,.113,.478,.704,.119);
    const rear=bayFrame(K,cx+u,cz+v,y3,rot+Math.PI);
    rear.sign('STARBUCKS',0,.081,.669,.791,.144);
    rear.sign('RESERVE',0,.081,.478,.704,.119);
  }
  for(const [u,v,rot] of [[-10.684,2.751,-1.56],[10.639,-2.913,-1.304],
      [11.442,-2.276,-1.531],[-6.568,7.578,2.883],[4.734,9.934,-2.54]]){
    K.person(cx+u,y3,cz+v,{rotY:rot});
  }
}

