// Famille 2F, the pockets and return walk around the smaller FP212 room.
// The position of each opening is inherited from the floorplan and the
// existing room measurements. The fit-out in between is interpretive.
import {terminalPoint as P,terminalRotation as R} from './sweet-park-plan.js';
import {bayFrame,bronze,gold,brushed,blackened,walnut,opal,brickArch,
  contact,leafSpray,annulus,cafeCup} from './_familleCraft.js';
import {suitcase} from './_familleSouthHall.js';
import {vessel} from './_familleShowcase.js';

const pi=Math.PI,N=R+pi,S=R,E=R+pi/2,W=R-pi/2,side=[-1,1];
const dark={color:0x242c2a,gloss:.29},brass={color:0xb59055,gloss:.53};
const bead={color:0x75604b,gloss:.32},tone=0xede0c6,brick='ccFamBuffBrick';
const cone={tex:'emit',color:0xffe0ac},soft={tex:'emit',color:0xfff1d8};
const oak={tex:'wood',color:0x956b43,scale:[1.16,1.16]};
const smoked={tex:'wood',color:0x533929,scale:[1.13,1.13]};
const white=0xece7d9,deepGreen=0x314944,soil=0x412d21;
const outline=(s0,t0,s1,t1)=>[P(s0,t0),P(s1,t0),P(s1,t1),P(s0,t1)];

// A continuous, shoe-height curb and iron handrail define the hole even
// when the balusters are too far away to load. Each corner post is shared.
export function atriumRailing(k){
  const corners=new Set();
  return (s0,t0,s1,t1)=>{
    const len=Math.hypot(s1-s0,t1-t0);
    if(len<.015)return;
    const ds=(s1-s0)/len,dt=(t1-t0)/len;
    const at=d=>[s0+ds*d,t0+dt*d];
    const f=k.frame(...at(len/2),R-Math.atan2(ds,dt));
    k.K.phys.addWall(...P(s0,t0),...P(s1,t1),5,6.05,.044,'centralcity');
    f.box(0,0,-.004,len,.119,.101,deepGreen);
    f.box(0,0,.094,len,.067,.038,dark);
    f.box(0,0,.937,len,.053,.059,dark);
    f.box(0,0,.996,len,.089,.043,smoked);
    f.box(0,0,1.036,len,.079,.016,bead);
    const n=Math.max(1,Math.round(len/1.57)),pitch=len/n;
    for(let i=0;i<=n;i++){
      const key=at(i*pitch).map(v=>v.toFixed(3)).join('/');
      if(corners.has(key))continue;
      corners.add(key);
      f.box(i*pitch-len/2,0,.038,.069,.069,.981,dark);
    }
    const sector=8;
    for(let first=0;first<n;first+=sector){
      const count=Math.min(sector,n-first);
      const centre=at((first+count*.5)*pitch),width=count*pitch;
      const extent=[Math.abs(ds)*width/2+.163,Math.abs(dt)*width/2+.163];
      const poly=outline(centre[0]-extent[0],centre[1]-extent[1],centre[0]+extent[0],centre[1]+extent[1]);
      // Visible from both the bridge and the ground-floor street.
      k.K.detail({name:'파미에스테이션 · 회랑 철제 난간',floor:'2F',poly,y0:-1.36,y1:6.23,visualOnly:true},()=>{
        for(let i=first;i<first+count;i++){
          const x=(i+.5)*pitch-len/2;
          const slots=Math.max(1,Math.round(pitch/.142)),dx=pitch/slots;
          for(let j=1;j<slots;j++){
            const q=x+dx*j-pitch/2;
            f.box(q,0,.104,.018,.02,.856,dark);
          }
          for(const h of [.21,.832])f.box(x,0,h,pitch-.059,.033,.024,dark);
          for(const h of [.142,.884]){
            f.box(x-pitch/2,0,h,.101,.105,.056,bronze);
            f.box(x-pitch/2,0,h+.051,.083,.091,.021,brass);
          }
          if(pitch<.8)continue;
          f.box(x,0,.448,.132,.037,.145,brass);
          f.box(x,0,.463,.093,.048,.116,deepGreen);
          for(const m of side)for(const p of side){
            k.beam(f.xyz(x,0,.518+m*.306),f.xyz(x+p*dx*1.45,0,.516),.024,dark);
          }
        }
      });
    }
  };
}

function gardenArt(k){
  // Enamel garden panels in four glaze families, not historic wall signs.
  // Underpaint a grid, then fire the broken-colour leaves and bright veins.
  return Array.from({length:4},(_,i)=>k.K.texture('famGardenInlay'+i,640,320,(g,w,h)=>{
    const r=k.K.rand(1791+11*i);
    const tables=[
      ['#274644','#325451','#43685d','#799470','#d0b070','#eda675'],
      ['#5c3730','#793f32','#9a644d','#cf9564','#edc78d','#9caa94'],
      ['#273a43','#294e60','#386870','#689194','#baac7e','#ddae72'],
      ['#4c4b32','#646545','#8f9262','#b2a75e','#dcba7d','#d49561']
    ];
    const colors=tables[i];
    const fill=g.createLinearGradient(0,0,w,h);
    fill.addColorStop(0,colors[0]);fill.addColorStop(.61,colors[1]);fill.addColorStop(1,colors[0]);
    g.fillStyle=fill;g.fillRect(0,0,w,h);
    for(let j=0;j<3;j++){
      const x=142+176*j; const y=58+r()*125;
      g.beginPath();g.arc(x,y,j===i%3?42:15,0,2*pi);
      g.fillStyle=colors[j===i%3?5:2];g.fill();
    }
    const twig=(x,y,theta,size,n)=>{
      const sn=Math.sin(theta),cs=Math.cos(theta),tip=[x+size*sn,y-size*cs];
      g.strokeStyle=colors[4];g.lineWidth=n*.91;
      g.beginPath();g.moveTo(x,y);
      g.quadraticCurveTo(x+size*(sn*.47-.112*cs),y-size*(cs*.47+.112*sn),...tip);g.stroke();
      for(let a=0;a<6;a++){
        const p=.224+.133*a,l=(a%2?1:-1),t=theta+l*(.61+.54*r());
        const b=x+p*size*sn-size*.207*cs*p*(1-p),c=y-p*size*cs-size*.207*sn*p*(1-p);
        const u=Math.sin(t),v=Math.cos(t),e=(.172+.158*r())*size;
        g.fillStyle=colors[2+Math.floor(r()*3)];
        g.beginPath();g.moveTo(b,c);
        g.quadraticCurveTo(b+e*(u*.61-v*.31),c-e*(v*.61+u*.31),b+e*u,c-e*v);
        g.quadraticCurveTo(b+e*(u*.35+v*.42),c-e*(v*.35-u*.42),b,c);g.fill();
        g.strokeStyle=colors[0];g.lineWidth=.87;g.beginPath();g.moveTo(b,c);g.lineTo(b+.79*e*u,c-.79*e*v);g.stroke();
      }
      if(n>1)for(const m of side)twig(...tip,theta+m*(.29+r()*.65),size*.669,n-1);
    };
    for(let j=0;j<6;j++)twig(53+j*101,341,.732*r()-.374,73+59*r(),3);
    for(let j=0;j<13000;j++){
      g.fillStyle=j%3?'#fffadd23':'#170f092c';g.fillRect(r()*w,r()*h,1+.8*r(),1+.8*r());
    }
    for(let j=1;j<16;j++){
      g.fillStyle='#292c2452';g.fillRect(40*j,0,2,h);
      g.fillStyle='#ffe6c140';g.fillRect(40*j+2,0,1,h);
    }
    for(let j=1;j<8;j++){
      g.fillStyle='#302c265a';g.fillRect(0,40*j,w,2);
      g.fillStyle='#ffe4af42';g.fillRect(0,40*j+2,w,1);
    }
  }));
}

function lamp(k,f,x,z,y=2.73,r=.138){
  f.disk(x,z,3.39,.121,.112,dark,10);
  f.disk(x,z,y+r*1.212,.014,3.454-y-r*1.212,dark,7);
  f.disk(x,z,y+r,.066,.087,bronze,10);
  vessel(k.K,f,x,z,y-r,r,r*2,[[.144,0],[.636,.078],[.944,.339],[1,.5],[.919,.749],[.672,.905],[.337,1]],soft,14);
  f.disk(x,z,y-.023,r+.009,.036,brass,13);
}


// The plaster backing of this wall is shared by FP212 and the terminal.
// Cap it in wainscot and ceramic panels. Nothing projects more than 17 cm
// into the 2.35 m return corridor beside the coffee bar.
function rearWall(k){
  const art=gardenArt(k);
  const f=k.frame(168.643,16.303,S);
  f.box(0,.061,.018,35.141,.112,.781,k.reeds);
  f.box(0,.116,.019,35.201,.083,.117,dark);
  f.box(0,.081,.723,35.211,.187,.063,oak);
  f.box(0,.092,.783,35.211,.123,.029,bead);
  f.box(0,.058,3.304,35.234,.198,.156,smoked);
  f.box(0,.099,3.289,35.166,.097,.025,soft);
  for(let j=-3;j<=3;j++){
    const x=j*5.007;
    f.box(x,.019,1.064,3.673,.069,1.874,smoked);
    f.box(x,.06,1.098,3.615,.051,1.805,brass);
    f.box(x,.086,1.119,3.559,.031,1.761,dark);
    f.face(art[(j+3)%4],x,.109,1.147,3.433,1.716);
    f.box(x,.064,2.947,2.379,.133,.069,bronze);
    f.box(x,.083,2.934,2.283,.082,.029,soft);
    for(const m of side){
      const u=x+2.201*m;
      f.box(u,.035,.093,.219,.089,3.211,oak);
      f.box(u,.086,.124,.091,.051,3.183,bronze);
      f.box(u,.102,1.281,.112,.072,.984,soft);
      for(const y of [1.266,1.736,2.218])f.box(u,.132,y,.174,.056,.063,dark);
    }
  }
  k.detail('파미에스테이션 · 하프커피 뒤 회랑',[168.58,10.193,171.022,22.473],()=>{
    const w=k.frame(169.803,16.338,S);
    w.box(0,0,3.519,12.071,2.388,.063,tone);
    for(let j=-4;j<=4;j++){
      const q=j*1.328;
      w.box(q,0,3.287,.11,2.398,.267,smoked);
      w.box(q,0,3.268,.067,1.613,.036,opal);
    }
    for(const m of side)w.box(0,m*.943,3.341,11.982,.083,.203,oak);
    const g=k.frame(170.946,16.318,N);
    g.box(0,.04,.018,11.914,.111,.146,dark);
    g.box(0,.056,3.272,11.916,.122,.129,smoked);
    for(let j=-2;j<=2;j++){
      const d=j*2.336;
      g.box(d,.055,.039,.112,.131,3.263,smoked);
      g.box(d,.008,.723,2.166,.133,.067,oak);
      g.box(d,.078,.179,.261,.059,.137,bronze);
    }
    k.box(169.787,16.3,.009,1.73,11.816,.022,k.limestone);
    for(const m of side)k.box(169.787+m*.87,16.3,.022,.024,11.843,.017,bronze);
  },true);
}

function coffer(k,s,t,ds,dt,turn=false){
  // The upper floor remains intact. Diffusing panels sit below its slab.
  const f=k.frame(s,t,turn?E:S),w=turn?ds:dt,d=turn?dt:ds;
  f.box(0,0,3.571,w,d,.081,tone);
  for(const m of side){
    f.box(m*(w*.5-.181),0,3.369,.337,d,.236,smoked);
    f.box(m*(w*.5-.37),0,3.391,.073,d,.131,bead);
    f.box(m*(w*.5-.411),0,3.496,.048,d,.082,opal);
    f.box(0,m*(d*.5-.18),3.339,w-.682,.345,.273,oak);
    f.box(0,m*(d*.5-.363),3.347,w-.713,.054,.169,bronze);
  }
  const cols=Math.max(2,Math.round((w-.72)/1.539)),rows=Math.max(2,Math.round((d-.72)/2.29));
  const cw=(w-.866)/cols,ch=(d-.817)/rows;
  for(let i=0;i<=cols;i++){
    const x=(i-cols/2)*cw;
    f.box(x,0,3.4,.087,d-.741,.214,dark);
    f.box(x,0,3.381,.126,d-.752,.032,bead);
    if(i===cols)continue;
    for(let j=0;j<rows;j++){
      const y=(j-(rows-1)/2)*ch;
      const mid=x+cw/2;
      f.box(mid,y,3.529,cw-.062,ch-.059,.039,(i+j)%2?white:0xf8ead4);
      f.box(mid,y,3.476,cw-.075,.027,.103,brass);
      if(i===1||i===cols-2){
        f.box(mid,y,3.514,cw-.211,ch-.226,.051,soft);
        for(const z of side)f.box(mid,y+z*(ch/2-.134),3.502,cw-.139,.048,.068,bead);
      }
    }
  }
  for(let j=0;j<=rows;j++){
    const y=(j-rows/2)*ch;
    f.box(0,y,3.291,w-.793,.13,.241,oak);
    f.box(0,y,3.266,w-.763,.164,.038,bronze);
    for(const m of side){
      const x=m*(w/2-.732);
      k.beam(f.xyz(x-m*.572,y,3.268),f.xyz(x+m*.27,y,2.977),.083,oak);
      f.box(x+m*.261,y,2.926,.12,.179,.467,bead);
    }
  }
}

function indoorGrove(k,s,t){
  const f=k.frame(s,t,S);
  contact(k.K,f,0,0,4.737,4.692,.047);
  f.disk(0,0,.033,1.188,.513,deepGreen,26,true);
  f.disk(0,0,.052,1.189,.077,dark,26);
  f.disk(0,0,.524,1.218,.054,brass,26);
  f.disk(0,0,.579,1.122,.019,soil,26);
  for(let i=0;i<21;i++){
    const a=i*2*pi/21;
    k.beam(f.xyz(1.187*Math.cos(a),1.187*Math.sin(a),.117),
      f.xyz(1.187*Math.cos(a),1.187*Math.sin(a),.527),.033,bead);
  }
  const stone=[0xc5b7a7,0xb6af9f,0x756450,0x67564b,0xae8c6c];
  const r=k.K.rand(318);
  for(let i=0;i<65;i++){
    const a=i*2.4,d=.327+r()*.707;
    f.disk(Math.cos(a)*d,Math.sin(a)*d,.588,.048+r()*.093,.026+r()*.082,stone[i%5],7);
  }
  // Stagger the trunks and turn the fans to keep light between the crowns.
  for(let j=0;j<3;j++){
    const a=.4+j*2.21,h=1.239+.287*j,c=Math.cos(a),b=Math.sin(a);
    const p=f.xyz(c*.16,b*.16,.584),q=f.xyz(c*.213,b*.213,1.062);
    const tip=f.xyz(c*.547,b*.547,h);
    k.beam(p,q,.102,0x705238);k.beam(q,tip,.077,0x856349);
    leafSpray(k.K,bayFrame(k.K,tip[0],tip[2],k.Y,R+a),k.beam,0,0,h,1.375);
    leafSpray(k.K,f,k.beam,.617*c,.644*b,.627,.831);
  }
  for(const m of side){
    // Segmented oak seats with a continuous padded edge face outwards.
    const bench=k.frame(s+m*1.447,t,m>0?S:N);
    bench.box(0,.017,.053,2.049,.567,.346,smoked,true);
    bench.box(0,.012,.352,2.138,.598,.069,oak);
    bench.box(0,-.225,.264,2.123,.129,.504,oak);
    bench.box(0,-.229,.735,2.154,.133,.067,brass);
    for(const j of [-1,0,1]){
      const x=j*.689;
      bench.box(x,.061,.398,.668,.469,.081,k.material(0x806448));
      bench.box(x,-.149,.481,.667,.109,.255,k.material(0x39554c));
      bench.box(x,.063,.391,.679,.496,.025,bead);
    }
    bench.box(0,.302,.094,1.889,.035,.036,opal);
  }
  k.visitor(s-1.512,t-.641,N+.08,0x405f66,true,'blouson');
  k.visitor(s+1.503,t+.067,S+.086,0x8e635e,true,'cardigan');
}


function rearPocket(k){
  const shade=k.material(deepGreen),brown=k.material(0xa66e3f);
  k.detail('파미에스테이션 · 벽감 정원',[168.68,-1.323,180.17,10.274],()=>{
    coffer(k,174.258,4.482,11.146,11.416);
    const s=174.3,t=4.723;
    const f=k.frame(s,t,S);
    f.disk(0,0,.018,3.047,.019,k.limestone,39);
    for(const [r,w,c]of [[2.961,.08,smoked],[2.855,.032,brass],[2.553,.267,k.ceramic],[2.509,.038,smoked]])
      annulus(k.K,...P(s,t),5.041,r,r+w,c,true,44);
    indoorGrove(k,s,t);
    // Benches recede into three blind brick arches on the brick return.
    const ws=[171.757,174.536,177.315];
    ws.forEach((s0,i)=>{
      const b=k.frame(s0,-1.126,E);
      brickArch(k.K,b,{span:2.432,spring:1.74,crown:3.012,top:3.249,depth:.221,
        pier:.168,rim:.139,brick,solid:false,ashlar:true});
      b.box(0,-.109,.151,2.389,.118,1.581,oak);
      b.box(0,.003,.738,2.409,.111,.971,smoked);
      b.box(0,.084,.711,2.316,.086,.791,i===1?brown:shade);
      b.box(0,.096,1.522,2.362,.087,.053,brass);
      b.box(0,.307,.041,2.396,.701,.378,smoked,true);
      b.box(0,.327,.343,2.399,.713,.071,oak);
      for(const j of [-1,0,1]){
        const x=j*.773;
        b.box(x,.368,.386,.752,.601,.096,i===1?brown:shade);
        b.box(x,.091,.421,.753,.133,.773,i===1?brown:shade);
      }
      for(const m of side){
        b.box(m*1.172,.334,.122,.062,.709,.509,oak);
        b.box(m*1.172,.34,.623,.081,.754,.038,bronze);
      }
      b.box(0,.652,.096,2.239,.057,.057,opal);
      const centre=b.xyz(0,.031,2.109);
      // Caged wall light, not an unsupported exterior window.
      b.disk(0,.162,1.739,.127,.437,soft,11);
      for(const y of [1.686,2.137])b.disk(0,.162,y,.166,.069,bronze,11);
      for(const m of side)b.box(.086*m,.269,1.689,.026,.028,.479,bronze);
      k.beam(centre,b.xyz(0,.168,2.164),.047,bronze);
      if(!i||i===2){
        b.disk(.207,1.192,.055,.187,.046,blackened,13);
        b.disk(.207,1.192,.093,.043,.521,bronze,10);
        b.disk(.207,1.192,.573,.369,.067,oak,17,true);
        b.disk(.207,1.192,.635,.352,.014,k.limestone,17);
        cafeCup(b,.259,1.148,.652,i===2);
      }
    });
    k.visitor(171.421,-.742,E-.116,0x845441,true,'shirt');
    k.visitor(174.531,-.751,E+.307,0x556774,true,'knit');
    k.visitor(175.302,-.739,E-.492,0x6e714f,true,'jacket');
    suitcase(k,174.027,-.398,R+.12,0x536857);
    const q=k.frame(180.626,4.961,N);
    for(const m of side){
      const g=k.frame(174.316+3.519*m,8.437);
      lamp(k,g,0,0,2.671,.194);
      lamp(k,q,2.31*m,0,2.568);
    }
  });
}

function longTable(k,s,t){
  const f=k.frame(s,t,W);
  contact(k.K,f,0,0,5.326,1.726,.036);
  f.box(0,0,.712,4.773,1.118,.102,smoked,true);
  f.box(0,0,.783,4.741,1.094,.056,oak);
  f.box(0,0,.837,4.611,1.016,.013,k.limestone);
  for(const m of side){
    f.box(m*1.696,0,.09,.318,.703,.673,k.reeds);
    f.box(m*1.696,0,.046,.444,.736,.102,deepGreen);
    f.box(m*1.696,0,.652,.383,.726,.072,bronze);
  }
  for(const x of [-1.663,-.551,.551,1.663]){
    for(const m of side){
      const b=k.frame(s+x,t+m*.861,m>0?W:E);
      b.disk(0,0,.033,.241,.046,bronze,11);
      b.disk(0,0,.071,.054,.348,dark,8);
      b.disk(0,0,.361,.191,.058,brass,10);
      b.disk(0,0,.406,.25,.067,k.material(0x454f45),16,true);
      b.box(0,-.189,.437,.339,.07,.327,oak);
      b.box(0,-.202,.726,.387,.082,.093,smoked);
      for(const p of side)b.box(.163*p,-.213,.421,.031,.051,.39,brass);
    }
    if(Math.abs(x)>.7)lamp(k,f,x,0,2.432,.164);
    const g=x>0?.357:-.347;
    if(x<-.8||x>.1)cafeCup(f,x,g,.854,x<0);
    const lampY=1.386;
    f.disk(x,0,.858,.083,.046,brass,9);
    f.disk(x,0,.9,.024,.445,dark,8);
    f.box(x,0,lampY-.077,.428,.172,.088,deepGreen);
    f.box(x,0,lampY-.092,.387,.151,.022,opal);
  }
  // Open folio and folded station information.
  for(let j=0;j<3;j++)f.box(-.54+.031*j,.276,.853+.009*j,.392,.228,.008,j===2?white:0x9a9581);
  f.box(-.549,.269,.879,.071,.169,.005,deepGreen);
  for(let i=0;i<4;i++)f.box(-.403,.239+.021*i,.878,.142,.007,.007,brass);
  k.visitor(s-1.661,t+.852,W+.071,0x6c4548,true,'shirt');
  k.visitor(s+.556,t-.861,E-.091,0x735c49,true,'cardigan');
  k.visitor(s+1.665,t-.86,E+.114,0x475359,true,'knit');
}

function windowPocket(k){
  k.detail('파미에스테이션 · 아치창과 긴 탁자',[168.573,22.3,180.013,33.962],()=>{
    coffer(k,174.264,28.122,11.148,11.514,true);
    longTable(k,174.811,27.339);
    // Match both semicircular openings and the original clear panes at t=33.97.
    // A slim jamb and sill retain the arcade beyond. No new centre wall.
    const trim=k.frame(175.085,33.891,W);
    trim.box(0,.016,.076,7.533,.171,.418,k.reeds);
    trim.box(0,.099,.463,7.551,.279,.084,oak);
    trim.box(0,.158,.522,7.586,.232,.029,bead);
    for(const s of [173.32,176.84]){
      const f=k.frame(s,33.872,W);
      for(const x of [-1.401,-.681,0,.681,1.401]){
        const high=1.643+1.403*Math.sqrt(Math.max(0,1-(x/1.412)**2));
        f.box(x,0,.553,.047,.066,high-.554,dark);
      }
      f.box(0,.027,1.642,2.841,.087,.062,bronze);
      f.box(0,.057,.671,2.852,.077,.054,dark);
      const along=(a,r)=>f.xyz(r*Math.cos(a),.051,1.635+r*Math.sin(a));
      for(let i=0;i<22;i++){
        const a=i*pi/22,b=(i+1)*pi/22;
        for(const r of [1.398,1.473])k.beam(along(a,r),along(b,r),r<1.43?.058:.049,bronze);
        if(i%2===0&&i)k.beam(along(a,1.389),along(a,1.504),.051,brass);
      }
      f.box(0,.249,.946,2.784,.539,.093,smoked,true);
      f.box(0,.251,1.036,2.719,.479,.017,oak);
      for(const m of side){
        f.box(1.165*m,.222,.021,.056,.477,.987,dark);
        f.box(1.175*m,.257,.037,.128,.528,.082,bronze);
        k.beam(f.xyz(m*1.186,.44,.942),f.xyz(m*1.186,.029,.69),.044,dark);
      }
      f.disk(.609,.21,1.056,.064,.019,bronze,12);
      f.disk(.609,.21,1.073,.056,.104,tone,12);
      f.disk(.609,.21,1.171,.062,.019,white,12);
      lamp(k,f,0,.277,2.67,.143);
    }
    k.visitor(177.532,32.948,E-.117,0x6a6353,false,'cardigan');
    suitcase(k,177.949,32.783,R+.61,0x99463d);
    for(const s of [171.127,178.955]){
      const f=k.frame(s,33.113);
      f.disk(0,0,.057,.333,.142,dark,14);
      vessel(k.K,f,0,0,.111,.392,.556,[[.744,0],[.961,.536],[1,1]],deepGreen,16);
      f.disk(0,0,.623,.386,.076,bead,17,true);
      f.disk(0,0,.686,.339,.028,soil,15);
      leafSpray(k.K,f,k.beam,0,0,.689,1.319);
    }
    for(const m of side)lamp(k,k.frame(174.251+m*3.24,24.578),0,0,2.776,.174);
    const a=k.frame(175.084,30.462,W);
    for(const [x,h] of [[-3.421,2.58],[.012,2.671],[3.44,2.514]])lamp(k,a,x,0,h,.122);
  });
}


export function gardenLounge(k){
  rearWall(k);
  rearPocket(k);
  windowPocket(k);
}

