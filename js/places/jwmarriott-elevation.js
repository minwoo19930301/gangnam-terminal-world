// JW Marriott Seoul. HAEAHN project 3123, photographs 1, 5 and 8, and the
// current hotel exterior in Marriott's gallery. The existing shaft, transfer
// floors and pierced bedroom walls determine the fit. All offsets here are
// architectural finishes. Walking and support stay with the hotel module.
import {exteriorReliefEnabled, relief} from '../banpo_relief.js';

function fade(g, x0, y0, x1, y1, stops) {
  const f = g.createLinearGradient(x0, y0, x1, y1);
  for(const [p,c] of stops)f.addColorStop(p,c);
  return f;
}

// One ribbon is sixteen panes wide. Dark painted steel, pleated curtains,
// neighbouring high-rises and a separate occupancy map for the lighting pass.
// The seed stays fixed as the sun moves. No per-window mesh or timer.
function windows(g,w,h,light) {
  const width = w/16;
  const sky = fade(g,0,0,0,h,[
    [0,'#24415a'],[.186,'#486884'],[.57,'#7498ae'],[.674,'#617983'],[1,'#183249']]);
  g.fillStyle=light?'#040708':sky;
  g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++){
    const x=i*width, side = (i%2)*2-1;
    const occupied=[1,2,6,11,12,14].includes(i);
    const r=Math.sin(i*461.2)*.5+.5;
    const margin=(i%3===1?.06:.29+r*.22)*width;
    const left=x+(side===1?width-margin:0);
    if(light){
      g.fillStyle=occupied?fade(g,x,h*.11,x+side*8,h,[
        [0,'#523324'],[.18,'#b3885c'],[.46,'#e1b680'],[1,'#865539']]):'#070c11';
      g.fillRect(x+2,0,width-3,h);
      if(occupied){
        const lamp=g.createRadialGradient(x+width*.48,h*.72,1,x+width*.5,h*.71,h*.41);
        lamp.addColorStop(0,'#fff3bd');lamp.addColorStop(.22,'#ffd393b0');lamp.addColorStop(1,'#fdad6800');
        g.fillStyle=lamp; g.fillRect(x+3,0,width-7,h);
        g.fillStyle='#4d2d21';g.fillRect(x+6,h*.82,width*.59,h*.25);
        g.fillStyle='#1f141096';g.fillRect(left,0,margin,h);
      }
    }else{
      g.fillStyle=i%4===2?'#1a293f4f':'#cadfe10d';
      g.fillRect(x,.01,width,h);
      // Detail in the distance is deliberately softer than the metal arrises.
      for(let j=0;j<3;j++){
        const a=x+j*width/3;
        const top=h*(.512+.172*Math.sin((i*3+j)*4.22));
        g.fillStyle=j%2?'#15273972':'#10293986';
        g.fillRect(a,top,width/3+.1,h-top);
        g.fillStyle='#a7c0c349';
        g.fillRect(a+2.3,top+2,1,h-top);
        for(let k=top+3;k<h;k+=6)g.fillRect(a+5,k,width/3-8,.88);
      }
      g.fillStyle=occupied?'#d3c39b30':'#b8c6cf29';
      g.fillRect(left,0,margin,h);
      g.fillStyle='#1529422d';
      for(let c=1;c<margin-2;c+=3.5)g.fillRect(left+c,.5,1.2,h);
      g.fillStyle=fade(g,x,0,x+width*.62,h,[[0,'#e4f5fe38'],[1,'#c8e5ff00']]);
      g.fillRect(x+1.5,0,width-.8,h*.33);
    }
    g.fillStyle=light?'#030505':'#172531';
    g.fillRect(x,0,i%2?2:3.25,h);
    if(!light){g.fillStyle='#e3e4e388';g.fillRect(x+(i%2?1.75:3),0,.85,h);}
  }
  g.fillStyle=fade(g,0,0,0,h,[[0,'#030f19cd'],[.14,'#0e1a2500'],[.87,'#00000000'],[1,'#080f19a7']]);
  g.fillRect(0,0,w,h);
}

function limestone(g,w,h){
  const pieces=8;
  g.fillStyle='#d6cdbc';g.fillRect(0,0,w,h);
  for(let i=0;i<pieces;i++){
    const x=w/pieces*i;
    g.fillStyle=['#e3daca','#d9d2c6','#e4ded2','#e8e0d2','#ded7cc'][i%5];
    g.fillRect(x,0,w/pieces,h);
    g.fillStyle='#988f82';g.fillRect(x,0,1.08,h);
    g.fillStyle='#fff5e9';g.fillRect(x+1,0,1,h);
  }
  for(let i=0;i<2750;i++){
    const x=(i*19.7047)%w,y=(i*27.22)%h;
    g.fillStyle=i%3===0?'#75583c1a':'#ffffec23';
    g.fillRect(x,y,i%11+.2,.71);
  }
  g.fillStyle=fade(g,0,0,0,h,[[0,'#67534144'],[.125,'#f2f3e600'],[.88,'#d2b69900'],[1,'#59462c36']]);
  g.fillRect(0,0,w,h);
  g.fillStyle='#978e83';g.fillRect(0,h*.49,w,.91);
  g.fillStyle='#f0e9dd';g.fillRect(0,h*.5,w,.88);
}

export function hotelGlass(K){
  K.texture('jwSkyPane',1024,128,(g,w,h)=>windows(g,w,h,false));
  K.texture('jwWindowGlow',1024,128,(g,w,h)=>windows(g,w,h,true));
  K.texture('jwAshlar',512,96,limestone);
  K.texture('jwFascia',1024,128,(g,w,h)=>{
    g.textAlign='center';g.textBaseline='middle';
    g.font='500 115px Georgia,serif';
    g.fillStyle='#fffdf4';g.fillText('JW MARRIOTT',w*.5,h*.532,w*.96);
  });
  const T=K.THREE;
  const map=key=>K.T.surface(key).tex;
  const facade=new T.MeshLambertMaterial({map:map('jwSkyPane'),emissiveMap:map('jwWindowGlow'),
    vertexColors:true,emissive:0xffe5cb,emissiveIntensity:.031});
  const shade=facade.clone();
  shade.emissive.setHex(0x18202c);
  K.material('jwSkyQuiet',shade);
  const fascia=new T.MeshLambertMaterial({map:map('jwFascia'),alphaTest:.13,vertexColors:true,
    emissive:0xfff5e6,emissiveMap:map('jwFascia'),emissiveIntensity:.48});
  K.material('jwFasciaShade',new T.MeshLambertMaterial({map:map('jwFascia'),alphaTest:.23,color:0x52514c}));
  K.material('jwSkyPane',facade);
  K.material('jwFascia',fascia);
  K.onSolarAltitude?.(angle=>{
    const day=T.MathUtils.smoothstep(angle,-5.5,9);
    facade.emissiveIntensity=.817-.783*day;
    shade.emissiveIntensity=.26-.244*day;
    fascia.emissiveIntensity=1.07-.59*day;
  });
}

// Faces use a left-to-right coordinate in metres, seen from outside.
// Each ribbon projects beyond its glazing and returns around both corners.
export function hotelSkyline(K,{P,Y,ROOF,CROWN,windows:openings}){
  const ext=exteriorReliefEnabled();
  const centre=relief(...P(4,32));
  const points = [
    [[-8,58],[16,58],0,1],
    [[16,58],[16,6],1,0],
    [[16,6],[-8,6],0,-1],
    [[-8,6],[-8,58],-1,0],
  ];
  const warm={tex:'jwAshlar',color:0xfff6ed};
  const edge=0xc5bcae, sill=0x778087;
  const rise=ext?Y['8F']:Y['12F'];
  K.withTerrainAnchor(...P(4,32),()=>{
    for(const [side,[[u,v],[u1,v1],a,b]]of points.entries()){
      const width=Math.hypot(u1-u,v1-v);
      const xy=(x,d)=>P(u+x*b+d*a,v-x*a+d*b);
      const xyz=(x,y,d)=>{const [X,Z]=xy(x,d);return [X,y,Z];};
      const [X,Z]=xy(0,0),[Nx,Nz]=xy(0,1);
      const n=[Nx-X,0,Nz-Z];
      const panel=(mat,x0,x1,y0,y1,d=0.31,u0=0,u1=1,v0=0,v1=1)=>{
        K.quad(mat,[xyz(x0,y0,d),xyz(x1,y0,d),xyz(x1,y1,d),xyz(x0,y1,d)],n,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]);
      };
      const lip=(y,d0,d1,c,up)=>{
        K.quad(c,[xyz(-d0,y,d0),xyz(width+d0,y,d0),xyz(width+d1,y,d1),xyz(-d1,y,d1)],[0,up?1:-1,0]);
      };
      const rail=(y,h,d,color)=>{
        panel(color,-d,width+d,y,y+h,d);
        lip(y,.272,d,0x615f5d,false);lip(y+h,.272,d,edge,true);
      };
      // Reflections wrap clockwise. Choose a whole number of bays to avoid
      // a half mullion at the outer corner or an obvious vertical repeat.
      const bays=Math.round(width/1.5);
      const sheet=(low,high,i,hole,tint)=>{
        const put=(l,r)=>{
          for(let group=0;group<bays;group+=4){
            // The same warm pane must not repeat at regular horizontal
            // intervals. Start each cluster of four on another mullion.
            const unit=width/bays;
            const left=Math.max(l,group?group*unit:-.27);
            const right=Math.min(r,group+4>=bays?width+.27:(group+4)*unit);
            if(right<=left)continue;
            const rand=K.rand(39107+i*17386817+side*10487+group*1234921);
            const offset=Math.floor(rand()*16);
            const uv=x=>(offset+x/unit-group)/16;
            panel({tex:rand()<.155?'jwSkyQuiet':'jwSkyPane',color:tint},left,right,low,high,.27,uv(left),uv(right),.006,.994);
          }
        };
        if(!hole)put(-.27,width+.27);
        else {
          const x=(hole[1]-v)*-a, w=hole[2]/2;
          put(-.27,x-w);put(x+w,width+.27);
        }
      };
      if(ext){
        // Only the exterior has terrain relief. A skirt at the *base* follows
        // it, so the top storeys never inherit a three metre road gradient.
        const pieces=Math.ceil(width/1.82);
        for(let i=0;i<pieces;i++){
          const l=-.28+i/pieces*(width+.56),r=-.28+(i+1)/pieces*(width+.56);
          const z=x=>relief(...xy(x,.287))-centre;
          const foot=x=>Y['7F']+z(x)+.214;
          const base=x=>rise+z(x)-.22;
          const low=foot(l),high=foot(r),a0=base(l),a1=base(r);
          const s0=l/width*bays/16,s1=r/width*bays/16;
          K.quad({tex:'jwSkyPane',color:0xabbac0},[
            xyz(l,low,.287),xyz(r,high,.287),xyz(r,a1,.287),xyz(l,a0,.287),
          ],n,[[s0,0],[s1,0],[s1,1],[s0,1]]);
          K.quad(0x514739,[xyz(l,a0-.03,.303),xyz(r,a1-.03,.303),xyz(r,rise+.24,.303),xyz(l,rise+.24,.303)],n);
          K.quad(0xb6aba0,[xyz(l,a0-.05,.32),xyz(r,a1-.05,.32),xyz(r,a1+.222,.32),xyz(l,a0+.222,.32)],n);
          // Matching stone joints continue around the apron and the blank
          // service spandrel above the lower southern wing.
          if(rise-Math.max(a0,a1)>.45){
            K.quad({tex:'jwAshlar',color:0xc4b9a5},[xyz(l,a0+.21,.316),xyz(r,a1+.21,.316),
              xyz(r,rise-.19,.316),xyz(l,rise-.19,.316)],n,[[l/12,0],[r/12,0],[r/12,1],[l/12,1]]);
          }
        }
        for(let f=8;f<12;f++){
          const bottom=Y[f+'F'],top=Y[(f+1)+'F'];
          sheet(bottom+.2,top-.14,f,null,0xc4d1d8);
          panel(warm,-.31,width+.31,bottom-.21,bottom+.36,.31,0,width/12);
          rail(bottom+.345,.063,.365,sill);
        }
      }
      for(let f=12;f<=32;f++){
        const low=Y[f+'F'];
        const hole=!ext&&f===20&&a?openings.find(o=>Math.sign(o[0])===a):null;
        panel(warm,-.312,width+.312,low-.018,low+.933,.312,0,width/12,.02,.48);
        rail(low+.917,.074,.364,edge);
        sheet(low+.944,low+2.742,f,hole,[0xe8eff8,0xf4f8ff,0xdde3ef,0xeff6ff][f%4]);
        rail(low+2.695,.092,.353,sill);
        panel(warm,-.312,width+.312,low+2.783,low+3.591,.312,0,width/12,.512,.98);
      }
      if(ext)for(let i=0;i<2;i++){
        const low=Y['33F']+i*3.6;
        sheet(low,low+3.6,33+i,null,0xc3d0d2);
        rail(low-.072,.405,.357,edge);
      }
      // The current building has pale relief letters directly on cladding
      // along the broad faces, and fine vertical fins at the outer edges.
      panel({tex:'jwSkyQuiet',color:0x707e94},-.36,width+.36,ROOF-.021,ROOF+1.65,.36,0,width/24);
      panel({tex:'jwAshlar',color:0xdedfe2},-.416,width+.416,ROOF+1.633,CROWN,.416,0,width/15,0,2);
      rail(ROOF+1.617,.117,.515,0xb2a997);
      rail(CROWN-.125,.361,.511,0xbeb4a3);
      for(const s of [0,1])for(let j=0;j<4;j++){
        const w=j?0.095:0.211, x=s?width-.22-j*.61:.22+j*.61;
        panel(0xf8f0de,x-w,x+w,ROOF+1.728,CROWN-.046,.512);
        panel(0x8e8b83,x+w,x+w+.121,ROOF+1.728,CROWN-.046,.43);
      }
      if(a){
        const span=29.84,h=3.73;
        for(const [d,c,offset]of [[.451,0x3a3f46,-.13],[.488,0xfaf7ed,0]]){
          const l=(width-span)*.5+offset, y=ROOF+3.081+offset;
          panel({tex:offset?'jwFasciaShade':'jwFascia',color:c},l,l+span,y,y+h,d);
        }
      }
    }
  });
}
