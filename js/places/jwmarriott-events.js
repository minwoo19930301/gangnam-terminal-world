// Salons and wedding furniture. The hotel publishes the possible room
// combinations, not the exact locations of each chair or attendee.
// Use a covered banquet arrangement in 1–3, classroom seating in 4–5
// and preserve the authored U-layout of Salon 6.
import {finish} from './jwmarriott-trim.js';
import {diningFurniture} from './jwmarriott-seating.js';

const pi=Math.PI,black=0x262326,walnut='jwWalnut',slate='jwDarkMarble';
const bronze={tex:'metal',color:0x8e6943},gold={tex:'metal',color:0xd0ae72};
const amber={tex:'emit',color:0xffe6b3},pearl={tex:'emit',color:0xfff5de};
const chalk=0xf2ebdf,linen=0xe3d7c8,rose=0x9a6d68;
const petals=[0xf7eadf,0xe9b6a9,0xe4dec6,0xa2505d,0xc89882,0xece4d2];
const outfits=['shirt','cardigan','suit','coat','knit','suit','shirt','stripe','suit'];
const colours=[0x5b616b,0x854e47,0x34343e,0x655148,0xbd9e88,0x352c31,0xb6b2b1,0x657364,0x273849];
const skip=['n','s','w','e','top','bottom'];
const glass={tex:'glass',color:0xdee6eb};

function events(K,A){
  const {P,y,B}=A;
  const f=finish(K,A),seats=diningFurniture(K,A);
  const {box,solidBox,round,profile,place,rod}=f,{shade,visitor}=seats;
  const bulb=(x,z,h,r,c,ry=r,seg=6)=>{
    const [a,b]=P(x,z);
    K.dome({x:a,z:b,y:y+h,rx:r,rz:r,ry,mat:c,hemi:false,seg,rings:3});
  };
  function guest(x,z,r,id){
    const i=id%outfits.length;
    visitor(x,z,r,outfits[i],1.624+((31*id)%16)*.01,colours[i]);
  }
  // Each rosette is oriented toward the edge of its arrangement. Fold its
  // petals around a slanted disk so the silhouette holds at eye height.
  function rosette(x,z,h,r,rot,col,tilt=.71){
    const up=Math.sin(tilt),out=Math.cos(tilt),c=Math.cos(rot),s=Math.sin(rot);
    const point=(u,v,t=0)=>f.vertex(x+r*(u*c-v*s*up+t*out*s),h+r*(v*out+t*up),z+r*(-u*s-v*c*up+t*out*c));
    const side=(a,d,t,w=0)=>point(d*Math.cos(a)-w*Math.sin(a),d*Math.sin(a)+w*Math.cos(a),t);
    for(let k=0;k<6;k++){
      const a=k*pi/3+rot*.871;
      const rim=1.04+.149*Math.sin(a*3+rot);
      const l=side(a,.611,.067,-.53),m=side(a,rim,.324),e=side(a,.636,.12,.493);
      const t=side(a,.097,-.129),ridge=side(a,.653,.303);
      for(const sign of [-1,1]){
        const nx=sign*.32*Math.sin(a)-.351*Math.cos(a),ny=-sign*.32*Math.cos(a)-.351*Math.sin(a);
        const pts=sign<0?[t,l,m,ridge]:[t,ridge,m,e];
        f.patch(sign<0?col:0xf8ebd7,pts,nx*c-ny*s*up+out*s,ny*out+up,-nx*s-ny*c*up+out*c);
      }
    }
    bulb(x+s*out*r*.171,z+c*out*r*.171,h+r*up*.171,r*.324,0xdabd86,r*.29,5);
  }
  function basket(x,z,b,size,index=0,lush=false){
    const c=index%2?0x536847:0x455b37;
    const count=lush?21:9;
    const height=b+size*(lush?.614:.488);
    round(x,z,b,size*.124,size*.375,bronze,8);
    round(x,z,b+size*.351,size*.136,size*.031,gold,8);
    for(let j=0;j<count;j++){
      const t=2.399*j+index,a=j/count;
      const d=Math.sqrt(a)*size*(lush?.384:.207);
      const u=x+Math.cos(t)*d,v=z+Math.sin(t)*d,h=height+(.4-a)*size*.254;
      const r=(.083+.025*Math.cos(t*1.641))*size;
      if(lush||j%3===0)rod([x,b+size*.189,z],[u,h,v],size*.008,c,4);
      const colour=petals[(index+j)%petals.length];
      if(j%4===1)bulb(u,v,h,r*.831,c,r,6);
      else if(lush||j%2===0)rosette(u,v,h,r*1.152,pi/2-t,colour,1.45-.955*a);
      else bulb(u,v,h,r*.948,colour,r*.72,7);
      if(lush&&j%3===0)bulb(u*.672+x*.328,v*.672+z*.328,h-.651*r,r,0x65764f,.53*r,6);
    }
  }
  // Low-poly banquet chairs: a skirt, cushion, tapered rising back and
  // a separate band at the waist. One collision body instead of six legs.
  function chair(x,z,r,col=linen,band=bronze,solid=true){
    const at=place(x,z,r);
    const part=(h,w,d,t,c,v=0)=>box(...at(0,v),h,w,d,t,c,r);
    part(.028,.428,.406,.338,col);
    part(.365,.461,.447,.082,col);
    part(.367,.469,.446,.017,band);
    profile(...at(0,-.186),.404,[
      [0,.447,.084],[.238,.439,.079,0,-.021],[.381,.414,.08,0,-.043],
      [.464,.347,.079,0,-.057],[.483,.205,.061,0,-.058]
    ],col,{r,n:8});
    part(.655,.441,.081,.052,band,-.212);
    for(const s of [-1,1]){
      box(...at(s*.137,-.205),.036,.039,.014,.326,col,r);
      box(...at(s*.061,-.255),.659,.093,.025,.043,band,r+.216*s);
    }
    if(solid)B({u:x,v:z,y:y+.143,w:.386,d:.354,h:.492,r,mat:0,solid:true,skip});
  }
  function placeSetting(x,z,r){
    const at=place(x,z,r);
    round(x,z,.771,.126,.015,chalk,9);
    round(x,z,.785,.087,.01,0xfff9ed,8);
    box(x,z,.795,.094,.142,.013,0xd0c0aa,r);
    box(x,z,.808,.099,.027,.006,gold,r);
    for(const side of [-1,1])box(...at(.16*side,0),.781,.017,.165,.009,0xacac9f,r);
    const [a,b]=at(.14,-.117);
    round(a,b,.772,.027,.012,0xddd7c9,5);
    round(a,b,.783,.006,.089,0xc9c5b9,4);
    round(a,b,.872,.035,.062,glass,6);
  }
  function feast(x,z,index,options={}){
    const {guests=[],spin=0,tint=linen,edge=bronze,cloth=0xecdfcc,n=8}=options;
    // Visual pleats and the table edge are separate from the walk obstacle.
    shade(x,z,1.657,1.603,spin);
    B({u:x,v:z,y:y+.071,w:1.112,d:1.142,h:.678,r:spin,mat:0,solid:true,skip});
    profile(x,z,.038,[[0,1.605,1.605],[.113,1.575,1.575],[.676,1.488,1.488],
      [.693,1.533,1.533,0,0,edge],[.73,1.519,1.519,0,0,cloth]],cloth,{rounded:false,n:16});
    for(let j=0;j<n;j++){
      const dir=spin+(j+.5)*2*pi/n,s=Math.sin(dir),c=Math.cos(dir);
      const u=x+s*1.049,v=z+c*1.049;
      chair(u,v,dir+pi,tint,edge);
      placeSetting(x+.538*s,z+.538*c,dir);
      if(guests.includes(j))guest(u,v,dir+pi+.049*Math.sin(j),index+j);
    }
    basket(x,z,.777,.678,index);
  }
  function pendant(x,z,h,w=1.2,depth=.529){
    round(x,z,h-.056,w*.54,.058,bronze,12);
    round(x,z,h-.073,w*.497,.021,amber,12);
    round(x,z,h-depth-.029,w*.416,.026,gold,12);
    for(let i=0;i<14;i++){
      const a=i*pi/7,u=x+w*.432*Math.cos(a),v=z+w*.432*Math.sin(a);
      const d=depth*(.879+.08*Math.sin(i*.767));
      round(u,v,h-d-.072,.031,d,i%3?0xc3b59a:gold,5);
      round(u,v,h-d-.101,.032,.084,pearl,5);
    }
  }
  function lamp(x,z,h){
    round(x,z,h,.091,.025,gold);
    round(x,z,h+.021,.018,.352,bronze);
    round(x,z,h+.269,.137,.186,0xeee0b6);
    round(x,z,h+.254,.138,.019,amber);
  }
  function notes(x,z,h,r=0){
    const at=place(x,z,r);
    box(x,z,h,.267,.189,.013,0x5b514c,r);
    box(x,z,h+.013,.246,.173,.008,chalk,r);
    box(...at(.121,.012),h+.024,.013,.149,.012,black,r+.094);
    for(let j=0;j<3;j++)box(...at(-.025,j*.018-.035),h+.022,.138,.004,.001,0x9b9890,r);
  }
  function monitor(x,z,h,r=0){
    const at=place(x,z,r);
    box(x,z,h,.266,.181,.023,black,r);
    box(x,z,h+.021,.079,.056,.197,0x696462,r);
    box(x,z,h+.135,.527,.049,.302,black,r);
    box(...at(0,.034),h+.148,.499,.025,.276,0x677783,r);
    box(...at(0,.185),h,.414,.121,.016,0x4b4844,r);
    for(let j=-2;j<=2;j++)box(...at(0,.185+j*.017),h+.016,.38,.004,.003,0x272629,r);
    box(...at(.292,.196),h,.06,.088,.027,0x58545b,r);
  }
  function coveredDesk(x,z,r=0,w=2.488,col=0x464444){
    const at=place(x,z,r);
    solidBox(x,z,.055,w,.627,.653,col,r);
    box(x,z,.691,w+.028,.654,.056,0x423b34,r);
    box(...at(0,-.317),.582,w,.039,.051,0x726550,r);
    for(let i=-1;i<=1;i++){
      const a=i*w*.316;
      notes(...at(a,.128),.749,r);
      round(...at(a+.216,-.1),.745,.031,.149,glass,6);
      round(...at(a+.216,-.1),.881,.026,.031,0xcfcbbf,6);
    }
  }
  return {...seats,...f,guest,basket,bulb,rosette,chair,placeSetting,feast,pendant,lamp,notes,monitor,coveredDesk};
}

export function salon(K,A,n,x){
  const {box,solidBox,round,profile,guest,person,chair,feast,pendant,notes,coveredDesk,sign,basket}=events(K,A);
  if(n===6){
    // Match the axes generated by the separately authored Salon 6 asset.
    for(const [side,i]of [[-1,1],[1,1],[-1,4],[1,5]]){
      guest(x+side*2.86,40.9+i*1.05,-side*pi/2,3+i+side);
    }
    guest(x-.47,39.95,0,4);
    return;
  }
  const lecture=n>3,end=n===4?44.007:n===5?51.78:8.21;
  const front=lecture?33.5:27.5,back=lecture?end+.056:7.606;
  const heading=lecture?-1:1,length=Math.abs(front-back),mid=(front+back)*.5;
  // The existing plan includes a rear service strip in the footprint. The
  // finished event space sits in front of it under a lower ceiling.
  box(x,mid,3.482,11.278,length,.086,0xe3d4be);
  for(const side of [-1,1]){
    box(x+side*5.146,mid,3.184,1.106,length,.302,walnut);
    box(x+side*4.571,mid,3.233,.068,length,.066,amber);
    const count=Math.floor(length/2.201);
    for(let j=0;j<count;j++){
      const z=mid+length*((j+.5)/count-.5),w=length/count;
      box(x+side*5.574,z,.073,.123,w-.027,3.082,0x936746);
      box(x+side*5.488,z,.22,.072,w-.137,2.795,j%2?0xa47b58:0xad8264);
      if(j%2)box(x+side*5.43,z,.268,.063,.051,2.687,gold);
      round(x+side*4.973,z,3.157,.075,.039,pearl,8);
    }
    box(x+side*1.086,front+.025*heading,.012,.133,.264,2.731,walnut);
    box(x+side*1.032,front-.15*heading,.012,.026,.056,2.709,gold);
  }
  box(x,front,2.617,2.302,.344,.106,walnut);
  const screen=end+.092*heading,face=lecture?'N':'S';
  box(x,end,.027,10.741,.109,3.387,walnut);
  box(x,screen,.691,5.102,.102,2.299,black);
  box(x,screen+.068*heading,.837,4.821,.058,2.064,lecture?0x485464:0xb7a285);
  sign(lecture?['JW MARRIOTT','CONFERENCE']:['JW MARRIOTT','SALON  '+n],x,screen+.127*heading,
    1.907,2.312,.537,face,null,lecture?'#dddacb':'#fff2d1',{font:'Georgia, serif'});
  for(const side of [-1,1]){
    for(let j=0;j<18;j++)box(x+side*(2.597+.155*j),end+(.169+(j%2)*.029)*heading,.029,
      .151,.132,3.347,j%2?0x57463c:0x69564a);
  }
  if(lecture){
    const rows=n===4?4:6;
    for(let i=0;i<rows;i++)for(const side of [-1,1]){
      const z=36.372+i*(n===4?1.602:2.113),a=x+side*2.497;
      coveredDesk(a,z,pi,3.541,0x4b4545);
      for(const j of [-1,0,1]){
        const u=a+j*1.113,v=z-.673;
        chair(u,v,0,0x604b42,0x917157);
        if((i*2+j*3+side+n)%6===0)guest(u,v,0,i+j+side+n);
      }
    }
    const z=end-.975;
    solidBox(x+3.364,z,.052,.754,.513,1.039,walnut);
    box(x+3.364,z,1.09,.831,.562,.067,bronze);
    notes(x+3.364,z,1.158,pi);
    person(x-1.592,z,-2.913,0x383440,'suit',1.751);
    for(let k=0;k<rows;k++)for(const side of [-1,1]){
      const z=36.135+(length-4.114)*k/(rows-1);
      box(x+side*2.23,z,3.452,2.588,.068,.037,amber);
      box(x+side*2.23,z+.162,3.452,2.588,.052,.036,pearl);
    }
  }else{
    for(const side of [-1,1])for(let k=0;k<3;k++){
      const u=x+side*2.538,z=12.907+k*4.309,index=n*9+k+side;
      feast(u,z,index,{guests:index%3===0?[1,4,5]:index%3===1?[6]:[],tint:n===2?0xb3a28c:0xb59774});
    }
    for(const z of [12.861,17.2,21.547])pendant(x,z,3.459,1.563,.515);
    for(const side of [-1,1]){
      const u=x+side*3.113;
      solidBox(u,25.817,.024,2.187,.724,.874,walnut);
      box(u,25.817,.898,2.324,.793,.064,slate);
      for(let j=-1;j<=1;j++){
        round(u+j*.467,25.737,.968,.143,.103,0xc9b696,9);
        round(u+j*.467,25.737,1.071,.145,.039,chalk,10);
      }
    }
    basket(x+3.433,9.471,.032,1.557,n,true);
    person(x-3.756,24.873,-.233,0x33323b,'suit',1.71);
  }
}

export function prefunction(K,A){
  const {box,solidBox,round,person,monitor,notes,basket,sign,sofa,guest,lamp}=events(K,A);
  for(const [i,z]of [10,30.5].entries()){
    const x=20.104;
    round(x,z,.019,.485,.061,bronze,18,true);
    round(x,z,.064,.402,.769,slate,18,true);
    round(x,z,.831,.467,.055,gold,18);
    basket(x,z,.883,1.721,i+4,true);
  }
  // A low coffer and shaded registration bays finish outside the elevator
  // core and the escalator well. Slot lights follow the turn into the salons.
  for(const [x0,x1,z0,z1]of [[3.659,24.52,7.41,24.135],[3.667,8.712,24.135,39.59],
    [16.097,21.044,24.135,39.59],[3.659,21.044,39.59,53.512]]){
    const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0;
    box(x,z,3.957,w,d,.129,0xe2d0b7);
    for(const s of [-1,1]){
      box(x+s*(w/2-.252),z,3.811,.492,d,.151,walnut);
      box(x+s*(w/2-.492),z,3.804,.049,d,.053,amber);
      box(x,z+s*(d/2-.178),3.841,w,.348,.118,walnut);
    }
    const count=Math.floor(w/2.431);
    for(let i=0;i<count;i++)for(let a=z0+1.517;a<z1-.3;a+=2.774){
      const u=x0+w*(i+.5)/count;
      round(u,a,3.906,.093,.054,bronze,10);
      round(u,a,3.897,.074,.032,pearl,10);
    }
  }
  for(const [x0,x1,z,d]of [[8.87,15.79,24.069,-1],[8.87,15.79,39.641,1]]){
    for(let i=0;i<6;i++){
      const x=x0+(x1-x0)*(i+.5)/6;
      box(x,z,.02,1.109,.069,3.806,walnut);
      box(x,z+d*.068,.181,1.052,.078,3.375,0x9d7757);
      box(x+.496,z+d*.126,.195,.016,.038,3.322,gold);
    }
    box(12.33,z+.132*d,3.492,6.864,.128,.049,amber);
    sign('SALONS    1 – 6',12.33,z+.144*d,2.327,3.485,.549,d<0?'N':'S',null,'#ffedbe');
  }
  for(const [a,b]of [[16.375,27.31],[33.63,53.416]]){
    box(3.657,(a+b)/2,.024,.113,b-a,3.861,0x654834);
    const count=Math.floor((b-a)/2.111);
    for(let i=0;i<count;i++){
      const z=a+(b-a)*(i+.5)/count;
      box(3.743,z,.173,.117,(b-a)/count-.061,3.427,0xb49173);
      box(3.812,z,.531,.017,(b-a)/count-.174,2.69,0xd4c0a7);
      box(3.828,z,3.267,.024,(b-a)/count-.174,.016,amber);
    }
  }
  // The original cross passage continues between all six meeting-room
  // doors. Leave the end of each movable partition and its door clear.
  for(const z of [27.736,33.263]){
    for(const x of [-25.25,-13.75,-2.25]){
      for(const side of [-1,1]){
        box(x+side*3.314,z,.033,4.259,.146,3.492,0x815b41);
        box(x+side*3.292,z+(z<30?.096:-.096),.261,3.891,.069,2.933,0xa78061);
        for(const k of [-1,1])box(x+side*3.29+k*1.831,z+(z<30?.137:-.137),.353,.031,.036,2.749,gold);
      }
      box(x,z,3.318,11.49,.607,.142,walnut);
      box(x,z+(z<30?.318:-.318),3.297,11.47,.041,.034,amber);
    }
  }
  box(-13.74,30.475,3.53,34.569,5.912,.163,0xe9dfce);
  for(let i=0;i<12;i++)for(const z of [28.809,32.182])round(.91-2.802*i,z,3.493,.11,.057,pearl,10);
  for(const z of [28.332,32.648])box(-13.742,z,.017,34.184,.067,.011,0xa38360);
  for(const [x,z]of [[12,19.5],[12,45.5]]){
    solidBox(x,z,.021,.901,4.136,.904,walnut);
    box(x,z,.901,1.042,4.252,.083,slate);
    box(x+.466,z,.277,.041,3.864,.013,gold);
    box(x+.468,z,.848,.051,3.858,.021,amber);
    sign('SALONS   ·   행사 접수',x+.504,z,.567,1.502,.193,'E',null,'#ffeca9');
    notes(x+.301,z+.394,.985,pi/2);
    monitor(x-.181,z-.35,.984,-pi/2);
    lamp(x,z+1.411,.983);
    basket(x,z-1.347,.987,.918,1);
    person(x-.899,z-.021,pi/2,0x34323b,'suit',1.714);
    person(x+1.076,z+.357,-1.774,0x83665a,'shirt',1.702);
  }
  for(const [i,[x,z,r]]of [[9.395,14.926,pi/2],[10.235,50.217,pi/2],[22.219,22.394,-pi/2],
    [4.298,19.287,pi/2],[4.298,47.883,pi/2]].entries()){
    sofa(x,z,r,3.439,i%2?rose:0xa18061);
    const s=Math.sign(r);
    guest(x+s*.057,z-.747,r,i+2);
    if(i%2)guest(x+s*.057,z+.542,r+.153,i+4);
    round(x+s*.956,z,.042,.199,.361,bronze,9);
    round(x+s*.956,z,.404,.401,.059,slate,14);
    notes(x+s*.953,z,.464,r);
  }
  for(const [i,[x,z,a]]of [[-26.755,28.822,-.715],[-11.225,32.093,.245],[-9.626,32.466,1.5],
    [-4.457,28.633,2.091],[6.248,21.266,1.822],[16.776,21.467,-.554],[17.346,21.672,-2.458],
    [20.221,43.151,1.754],[21.046,43.907,-2.945],[13.815,44.711,-1.184],[15.461,48.578,-1.114]].entries()){
    person(x,z,a,colours[i%9],outfits[i%9],1.612+(i*33%17)*.009);
  }
}

// A narrow band of leaves with individual petals and cylindrical vases.
// The cuttings are generated once per bed, never every frame.
function florist(K,A,f){
  const {box,round,bulb,vertex,patch,rosette}=f;
  const greens=[0x5d7445,0x40583b,0x748258,0x68774f,0x4e6543];
  const sprig=(x,z,b,length,a,colour)=>{
    const c=Math.cos(a),s=Math.sin(a);
    const tip=(q,h,t=0)=>vertex(x+length*(s*q+c*t),b+h*length,z+length*(c*q-s*t));
    const root=tip(0,0),end=tip(1,.351),ridge=tip(.52,.442);
    for(const side of [-1,1]){
      const leaf=[root,tip(.48,.312,.198*side),end,ridge];
      patch(colour,leaf,side*c*.28-s*.291,.82,-side*s*.28-c*.291);
      patch(0x46533b,leaf,-side*c*.28+s*.291,-.82,side*s*.28+c*.291);
    }
  };
  function meadow(x,z,width,length,scale,seed){
    const rnd=K.rand(seed);
    // Low, wide opaque planters at the edge of the aisle. Their bases stop
    // flush before both cross-aisles and neither stair to the stage.
    box(x,z,.032,width,length,.199,0x3c342e);
    box(x,z,.191,width+.022,length+.012,.041,bronze);
    const count=Math.round(width*length*44);
    for(let j=0;j<count;j++){
      const u=x+width*(rnd()-.5),v=z+length*(rnd()-.5),a=j*2.399;
      const h=.271+(.113+.149*rnd())*scale;
      const colour=j%5===0?0xe5bcac:petals[(j*2+3)%6];
      if(j%2===0)sprig(u,v,h-.123,.33*scale,a,greens[j%5]);
      const radius=(.053+.045*rnd())*scale;
      if(j%3===0)bulb(u,v,h,radius,greens[j%5],radius*.641,6);
      else rosette(u,v,h,radius*1.35,a,colour,.367+.993*rnd());
      if(j%5===0){
        const t=h+.155*scale;
        round(u,v,h,.007,.165*scale,greens[j%5],4);
        rosette(u,v,t,.113*scale,a+pi,0xf4d3c5,.467+.937*rnd());
        sprig(u,v,h-.024,.24*scale,a+1.331,greens[(j+1)%5]);
      }
    }
  }
  return {sprig,meadow};
}

function drapery(f,x,z,width,base,h,angle,colors){
  const {vertex,place,patch}=f;
  const at=place(x,z,angle),count=Math.ceil(width/.094);
  const point=(k,vertical)=>{
    const [a,b]=at(width*(k/count-.5),.112*Math.sin(k*pi/2)+.021*Math.sin(k*.152)+.048*vertical);
    return vertex(a,base+h*vertical,b);
  };
  for(let k=0;k<count;k++){
    const turn=angle+.617*Math.cos((k+.5)*pi/2);
    patch(colors[k%colors.length],[point(k,0),point(k+1,0),point(k+1,1),point(k,1)],Math.sin(turn),-.02,Math.cos(turn));
  }
}

function ballroomMaterials(K){
  K.texture('jwEventScreen',512,256,(g,w,h)=>{
    const rnd=K.rand(799);
    const base=g.createLinearGradient(0,0,w,h);
    base.addColorStop(0,'#46334a');base.addColorStop(.4,'#c5b0ab');
    base.addColorStop(.737,'#d0c8c1');base.addColorStop(1,'#433a53');
    g.fillStyle=base;g.fillRect(0,0,w,h);
    for(let k=0;k<594;k++){
      const x=w*rnd(),y=h*rnd();
      const edge=Math.hypot(x/w-.49,y/h-.443);
      if(edge<.29+rnd()*.154)continue;
      const n=3+rnd()*14;
      for(let j=0;j<5;j++){
        const a=j*pi*.4;
        g.fillStyle=['#d6b2a2','#bfa0a4','#ecd3ca','#efdcd7','#637255','#c3aa89'][k%6];
        g.beginPath();g.arc(x+n*.526*Math.sin(a),y+n*.572*Math.cos(a),n*.47,0,pi*2);g.fill();
      }
      g.fillStyle='#dba883';g.beginPath();g.arc(x,y,n*.316,0,pi*2);g.fill();
    }
    g.fillStyle='rgba(42,31,42,.156)';
    for(let i=0;i<w;i+=3)g.fillRect(i,0,.361,h);
  });
  K.texture('jwBallVelvet',192,192,(g,w,h)=>{
    const rnd=K.rand(271);
    g.fillStyle='#353241';g.fillRect(0,0,w,h);
    for(let j=0;j<3400;j++){
      g.fillStyle=j%2?'rgba(236,204,167,.079)':'rgba(12,7,4,.121)';
      g.fillRect(rnd()*w,rnd()*h,1+2*rnd(),1);
    }
    for(let j=0;j<8;j++){
      g.strokeStyle='rgba(180,146,112,.31)';g.lineWidth=.895;
      g.beginPath();
      for(let k=0;k<=w;k++)g.lineTo(k,96+79*Math.sin(2*pi*k/w+j*.22));
      g.stroke();
    }
  },[2.3,2.3]);
}

export function ballroom(K,A){
  const f=events(K,A),{box,round,profile,vertex,patch,bulb,feast,person,basket,sign,rod}=f;
  const {meadow}=florist(K,A,f);
  const x=-8.15;
  ballroomMaterials(K);
  // Preserve the 22.3 by 32 m fitted plan. A dark perimeter and an
  // illuminated pale drape echo the hotel wedding reference photos.
  box(x,16,.012,21.956,31.636,.009,'jwBallVelvet');
  box(x,16,6.937,21.972,31.733,.043,0x2b262b);
  box(x,16,6.881,20.891,30.147,.059,0x262326);
  for(const s of [-1,1]){
    const a=x+10.926*s;
    box(a,16,6.735,.245,31.524,.181,0x563c31);
    box(a-.135*s,16,6.742,.036,31.524,.077,amber);
    for(let j=0;j<16;j++){
      const z=1.028+1.993*j;
      const door=s>0&&(Math.abs(z-7.652)<1.882||Math.abs(z-21.565)<1.891);
      const h=door?3.554:.093;
      box(a,z,h,.117,1.954,6.593-h,0x412e2a);
      box(a-.089*s,z,h+.053,.073,1.848,6.409-h,j%2?0x67483c:0x775340);
      box(a-.112*s,z+.926,h,.063,.019,6.414-h,gold);
      if(!door){
        box(a-.133*s,z,.473,.082,1.721,4.268,0x49352e);
        for(let i=-3;i<=3;i++)box(a-.186*s,z+.211*i,.681,.043,.062,3.993,0x674635);
        box(a-.203*s,z,3.132,.071,.127,1.561,amber);
      }
    }
    for(const z of [7.647,21.566]){
      if(s>0){
        for(const offset of [-1.026,1.026])box(a-.122,z+offset,.039,.204,.134,3.449,bronze);
        box(a-.128,z,3.404,.155,2.179,.122,bronze);
        box(a-.134,z,3.384,.133,2.037,.027,amber);
      }
    }
  }
  // Three low, framed door returns, leaving a clear transverse aisle.
  for(const a of [-14.709,x,-1.591]){
    for(const side of [-1,1])box(a+side*1.135,31.759,.022,.144,.244,3.877,walnut);
    box(a,31.733,3.827,2.513,.277,.128,walnut);
    box(a,31.63,3.774,2.281,.081,.077,amber);
  }
  box(x,31.769,4.007,21.526,.112,2.838,walnut);
  for(const a of [x-8.972,x-3.275,x+3.275,x+8.972]){
    box(a,31.735,.042,3.127,.163,3.997,0x47342a);
    box(a,31.623,.274,2.874,.081,3.443,0x674534);
    for(const side of [-1,1])box(a+1.279*side,31.574,.404,.029,.025,3.194,bronze);
  }
  const screenZ=2.064;
  drapery(f,x,1.926,14.178,.76,5.398,0,[0xd2d1d9,0xe8e3de,0xbfbbc1,0xa8acbd]);
  for(const side of [-1,1]){
    drapery(f,x+side*8.744,1.981,3.099,.091,6.232,0,[0x392d39,0x574656,0x40303b]);
    box(x+side*6.974,2.019,.787,.134,.243,5.491,bronze);
    box(x+side*6.919,2.153,.842,.042,.036,5.347,pearl);
    box(x+side*5.113,2.381,.781,2.767,.513,.153,0xf7ebd8);
    for(let k=-4;k<=4;k++)round(x+side*5.113+.303*k,2.381,.941,.067,.066,pearl,9);
    basket(x+side*4.831,2.821,.772,1.541,side>0?1:6,true);
  }
  box(x,screenZ+.184,1.247,6.465,.169,3.886,0x282326);
  const point=(u,h)=>vertex(x+u,h,screenZ+.289);
  patch('jwEventScreen',[point(-3.188,1.294),point(3.188,1.294),point(3.188,5.084),point(-3.188,5.084)],0,0,1);
  sign('JW MARRIOTT',x,screenZ+.311,3.354,2.788,.463,'S',null,'#594533',{font:'Georgia, serif',pxPerM:224});
  sign('S  E  O  U  L',x,screenZ+.319,3.018,.927,.124,'S',null,'#594533',{font:'Georgia, serif',pxPerM:261});
  for(const h of [.151,.453,.695])box(x,3.573,h,13.124,.037,.023,gold);

  // A 21 m runner. The physical stage and both human-scale stairs remain
  // independent, so no visual surface replaces the real step collision.
  box(x,15,.027,2.093,21,.042,0x33303b);
  for(const side of [-1,1]){
    box(x+side*1.032,15,.073,.034,21,.009,gold);
    box(x+side*1.116,15,.025,.087,21.074,.041,bronze);
    for(const [j,[z,d]]of [[5.416,1.609],[13.219,8.686],[18.974,2.539],[24.033,2.618]].entries()){
      meadow(x+1.414*side,z,.587,d,.922,53+j*24+side);
      for(let k=0;k<Math.ceil(d/1.3);k++){
        const b=z-d*.5+(k+.5)*d/Math.ceil(d/1.3);
        round(x+1.103*side,b,.086,.038,.117,pearl,8);
      }
    }
    for(const z of [5.753,12.329,19.341,24.957]){
      const a=x+side*1.72;
      profile(a,z,.037,[[0,.318,.318],[.033,.337,.337],[.099,.173,.173],[.829,.073,.073],[.976,.281,.281]],
        bronze,{rounded:false,n:9});
      basket(a,z,1.015,.834,side>0?1:2,true);
    }
  }
  // A pair of transverse routes aligns with the east door centres. Avoid
  // the former wall-to-wall array of oversized, flat chair covers.
  let index=0;
  for(const z of [5.362,9.716,13.698,17.871,23.835,27.874]){
    for(const u of [-16.837,-12.734,-3.565,.543]){
      const guests=index%5===1?[1,6,7]:index%3===2?[2,4]:index%4===0?[5]:[];
      feast(u,z,index,{guests,n:8,tint:0x483c43,edge:0xc7a787,cloth:index%2?0x514341:0x413b40,spin:.188*(index%2)});
      index++;
    }
  }
  person(-5.437,29.935,-.938,0x6c5051,'coat',1.719);
  person(-4.998,30.452,-1.978,0x302f33,'suit',1.775);
  person(-10.24,27.436,-.161,0x8a756e,'shirt',1.708);
  person(-18.207,20.026,1.501,0x383035,'suit',1.718);
  // Smoky mirrored coffers, suspended crystal rods and festooned pearl
  // strands are visible below the existing seven-metre clear-height datum.
  for(const z of [6.034,13.267,20.483,27.706]){
    for(const a of [x-6.67,x,x+6.67]){
      box(a,z,6.767,5.538,4.844,.116,0x251e23);
      for(const side of [-1,1]){
        box(a+2.633*side,z,6.649,.073,4.691,.123,bronze);
        box(a,z+2.301*side,6.649,5.249,.063,.118,bronze);
        box(a+2.552*side,z,6.658,.051,4.561,.056,amber);
      }
      for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
        const h=.36+.177*Math.cos(i*1.992+j*2.928+z)+(a===x?.931:.261);
        const b=a+i*.836,c=z+j*.733;
        box(b,c,6.69-h,.033,.049,h,0xd8c4a2);
        box(b,c,6.556-h,.067,.071,.239,(i+j)%2?pearl:0xc6b9a8);
        if((i+j)%2===0)round(b,c,6.493-h,.048,.066,amber,6);
      }
    }
  }
  for(const z of [3.728,25.481])for(const side of [-1,1]){
    for(let i=0;i<35;i++){
      const f=i/34,t=pi*f;
      bulb(x+side*(.197+f*6.966),z,6.339-1.728*Math.sin(t),.079,0xd2be9a,.091,7);
    }
  }
}

// Six rooms in the existing consultation wing. The public plans establish
// the banquet floors, but the adjoining support spaces and fittings are
// inferred. Each bridal display has a continuous dress, a hem and shoulders.
function gowns(f){
  const {box,round,rod,profile,place,bulb}=f;
  return (x,z,b,r,index,scale=1,hanging=false)=>{
    const at=place(x,z,r),color=[0xf4ede2,0xf1e0cf,0xe9e4da,0xe8d5ca,0xe9dbc3][index%5];
    const full=(index%3===0?1.073:index%3===1?.797:.902)*scale;
    const waist=1.046+index%3*.053;
    const skirt=[[0,full,full*.952],[.043,full+.021,full*.986],[.123,full*.987,full*.95],
      [.411,full*.774,full*.702],[.759,full*.502,full*.484],[waist,.255,.213]];
    profile(x,z,b,skirt,color,{r,n:16,rounded:false});
    profile(x,z,b+waist,[[0,.255,.212],[.027,.263,.234,0,0,0xd5b69e],
      [.078,.279,.239],[.233,.367,.253],[.287,.37,.247],[.33,.361,.212]],color,{r,n:13,rounded:false});
    for(let j=0;j<12;j++){
      const phi=pi*j/6;
      const points=skirt.map(([h,w,d])=>{
        const [a,v]=at((w*.5+.007)*Math.sin(phi),(d*.5+.006)*Math.cos(phi));
        return [a,b+h,v];
      });
      for(let k=1;k<points.length;k++)rod(points[k-1],points[k],.006,j%3?0xe4daca:0xfffaf2,4);
    }
    for(const side of [-1,1]){
      const point=(u,h,d)=>{const [a,v]=at(u*side,d);return [a,b+waist+h,v];};
      rod(point(.121,.264,.082),point(.137,.451,0),.019,0xf3eee4);
      rod(point(.137,.451,0),point(.14,.287,-.083),.019,0xebe6dc);
      if(index%2===0){
        rod(point(.137,.405,0),point(.234,.173,-.061),.042,color,8);
        rod(point(.234,.195,-.056),point(.244,-.042,.066),.031,color,8);
      }
    }
    for(let i=0;i<8;i++){
      const [a,v]=at(0,.113+.023*Math.sin(i*pi/9));
      bulb(a,v,b+waist+.049+i*.032,.008,gold,.009,4);
    }
    if(hanging){
      for(const s of [-1,1]){
        const [a,v]=at(s*.166,0);
        rod([a,b+waist+.421,v],[x,b+waist+.499,z],.014,walnut);
      }
      round(x,z,b+waist+.492,.008,.26,bronze,6);
    }else{
      const t=waist+.409;
      profile(x,z,b+t-.076,[[0,.273,.17],[.05,.297,.158],[.096,.127,.118],[.188,.114,.104]],
        0xc6ad8d,{r,n:11,rounded:false});
      round(x,z,b+t+.113,.061,.021,gold);
      round(x,z,b+t+.13,.037,.063,bronze,8);
      round(x,z,b-.047,.052,.205,bronze);
      round(x,z,b-.093,.184,.059,bronze);
    }
  };
}

export function weddingStudio(K,A,index,z0,z1){
  const f=events(K,A),gown=gowns(f);
  const {box,solidBox,round,guest,person,sign,basket,pendant,barrel,sofa,monitor,notes,lamp,chair}=f;
  const z=(z0+z1)*.5,d=z1-z0,desk=index===2||index===3;
  // Fitted opening centres are the same as the glazed frontage.
  for(const s of [-1,1]){
    box(4.813,z0+1.352+s*.664,.017,.144,.076,2.913,bronze);
    box(-3.481,z+s*(d*.5-.171),.004,16.683,.067,.164,0x815f4b);
    box(-3.481,z+s*(d*.5-.219),3.494,16.736,.291,.293,0xb29178);
    box(-3.481,z+s*(d*.5-.38),3.536,16.679,.035,.061,amber);
  }
  box(-3.496,z,3.775,16.687,d-.094,.081,desk?0xd9d3c7:0xf2e4d4);
  for(const x of [-10.083,-6.277,-2.551,1.356])for(const s of [-1,1]){
    round(x,z+s*d*.35,3.741,.083,.041,bronze,7);
    round(x,z+s*d*.35,3.736,.047,.017,pearl,7);
  }
  for(let j=0;j<7;j++){
    const v=z+d*((j+.5)/7-.5);
    box(-11.819,v,.097,.147,d/7-.021,3.534,index===5?walnut:0xb6927b);
    box(-11.733,v,.329,.043,d/7-.104,3.083,index===5?0x916847:0xe5d4c3);
  }
  if(index<2){
    const a=-3.436;
    pendant(a,z,3.712,1.229,.742);
    round(a,z,.057,.247,.651,bronze,12);
    round(a,z,.689,.739,.071,0xe7dfd2,22);
    round(a,z,.745,.739,.018,gold,22);
    basket(a,z,.761,.642,2);
    for(const r of [0,pi/2,pi,pi*1.5]){
      const u=a+1.099*Math.sin(r),v=z+1.099*Math.cos(r);
      barrel(u,v,r+pi,index===0?0xb58c7a:0xbe968e);
      if(r!==pi)guest(u,v,r+pi,Math.round(r)+index+2);
      notes(a+.492*Math.sin(r),z+.492*Math.cos(r),.766,r);
    }
    sofa(-9.167,z,pi/2,3.625,0xcfb49d);
    sofa(2.068,z+1.973,pi,3.029,0xdbbcac);
    solidBox(-11.416,z,.019,.542,3.936,.927,walnut);
    for(let k=-9;k<=9;k++){
      const h=.277+.135*(.5+.5*Math.sin(k*5.16));
      box(-11.36,z+.173*k,.967,.296,.119,h,[0xd2a381,0xc7b79c,0xe0c2b5,0x8e6651][(k+9)%4]);
      box(-11.204,z+.173*k,1.034,.017,.104,.021,gold);
    }
    box(-11.65,z,1.574,.094,3.318,1.573,0x5a4439);
    box(-11.591,z,1.636,.034,3.148,1.425,0xb58676);
    sign(['WEDDING','JW MARRIOTT SEOUL'],-11.553,z,2.377,2.057,.583,'E',null,'#f6e3d1',{font:'Georgia, serif'});
    for(const s of [-1,1]){
      box(-4.231,z+s*(d*.5-.177),.859,8.149,.083,1.994,0xb4997d);
      for(let j=0;j<5;j++){
        const x=-7.461+j*1.628;
        box(x,z+s*(d*.5-.232),1.013,1.297,.063,1.682,j%2?0xd8c8b4:0xe9dcc3);
        box(x,z+s*(d*.5-.281),1.165,.972,.041,1.377,[0xb19b7c,0xe8b7ab,0xa89e84,0xb68f83,0x876e63][j]);
        for(let a=-2;a<=2;a++)round(x+a*.117,z+s*(d*.5-.353),1.253,.043,1.016,0xdccdb4,5);
      }
    }
    round(1.779,z+.254,.025,.641,.165,0xbda692,16);
    gown(1.779,z+.254,.309,pi/2-.411,index);
    return;
  }
  if(desk){
    for(const side of [-1,1]){
      const a=z+side*(d*.5-.154);
      for(let i=0;i<6;i++){
        const x=-9.481+i*2.117;
        box(x,a,.261,2.079,.081,2.978,0xe3d2bf);
        box(x,a-side*.064,.361,1.933,.063,2.757,0xc3ad96);
        if(i%2){
          box(x,a-side*.121,1.149,1.156,.044,1.398,0x594436);
          box(x,a-side*.167,1.228,1.033,.051,1.257,0xf0e6dc);
          for(let j=0;j<11;j++){
            const h=.329+.404*Math.sin(j*.427+i)**2;
            box(x-.369+.072*j,a-side*.205,1.391,.059,.028,h,j%4?0xb7876a:0xa99575);
          }
        }
      }
    }
    const columns=index===2?[-8.308,-4.448]:[-8.974,-4.961,-1.116];
    for(const [j,x]of columns.entries())for(const s of [-1,1]){
      const v=z+s*(index===2?1.417:1.683);
      solidBox(x,v,.076,.732,1.758,.627,0xc7b69f);
      box(x,v,.681,.822,1.794,.063,0xefe6d9);
      monitor(x+.176,v,.748,-pi/2);
      notes(x-.113,v+.59,.749,-pi/2);
      chair(x-.751,v,pi/2,0x5a4a45);
      if((index+j+s)%3)guest(x-.751,v,pi/2,j+index+3);
      if(!j)lamp(x,v-.637,.75);
      if(index===2&&j)barrel(x+.792,v,-pi/2,0x9c8069);
    }
    for(let i=0;i<6;i++){
      const v=z-d*.366+i*d*.142;
      box(-11.399,v,.058,.536,d*.135,2.019,0xa79987);
      box(-11.097,v,1.462,.061,d*.091,.029,bronze);
    }
    sofa(2.359,z+1.363,pi,3.276,0xa18d80);
    guest(2.173,z+1.29,pi,5);
    return;
  }
  if(index===4){
    for(let i=-1;i<=1;i++){
      const v=z+i*1.758;
      solidBox(-11.331,v,.044,.689,1.642,.721,0xc6b09c);
      box(-11.297,v,.763,.867,1.696,.089,0xe8ded0);
      box(-11.638,v,.914,.141,1.538,1.651,bronze);
      box(-11.557,v,.978,.041,1.383,1.498,0xb7c0c4);
      box(-11.532,v,1.021,.023,1.267,1.401,0xbcc1bd);
      for(const s of [-1,1])for(let k=0;k<6;k++){
        const [px,pz]=A.P(-11.477,v+.68*s);
        K.dome({x:px,z:pz,y:A.y+1.094+k*.246,rx:.064,ry:.066,rz:.069,hemi:false,mat:pearl,seg:7,rings:4});
      }
      for(let k=0;k<7;k++){
        const x=-11.302+.112*(k%3),a=v+.393+k*.053;
        round(x,a,.861,.031,.121+k*.014,0x956d64);
        round(x,a,.974+k*.014,.026,.034,gold);
      }
      barrel(-10.537,v,-pi/2,0xbe9581);
    }
    guest(-10.537,z,-pi/2,6);
    person(-9.931,z+.36,-2.216,0x413537,'suit',1.658);
    sofa(1.479,z+.468,-pi/2,3.107,0xd4b9a8);
    guest(1.432,z+.237,-pi/2,1);
    for(const side of [-1,1]){
      const a=z+side*2.087;
      solidBox(-5.277,a,.049,5.147,.646,.823,walnut);
      box(-5.277,a,.864,5.216,.707,.047,'jwHoney');
      for(let i=-2;i<=2;i++){
        const x=-5.277+i*1.005;
        box(x,a-side*.336,.126,.973,.038,.689,0xa77656);
        box(x,a-side*.369,.718,.19,.027,.039,gold);
        if(i===2){basket(x,a,.917,.777,5,true);continue;}
        if(i===-2){lamp(x,a,.919);continue;}
        for(let k=0;k<6;k++){
          const u=x-.326+k*.129;
          round(u,a,.919,.043,.082+i*.014+(k%3)*.044,[rose,0xccb99e,0xb3826a][k%3]);
          round(u,a,1.001+i*.014+(k%3)*.044,.039,.023,bronze,8);
        }
      }
      box(-5.278,z+side*(d*.5-.148),1.171,4.978,.067,1.771,0xb89c82);
      box(-5.278,z+side*(d*.5-.206),1.242,4.873,.061,1.629,0xd5d4ca);
    }
    pendant(-4.966,z,3.756,1.237,.655);
    return;
  }
  // Dress rails and a three-leaf mirror around the raised fitting platform.
  for(let i=0;i<8;i++)gown(-10.969,z-4.025+i*1.153,.276,pi/2+(i%2?.237:-.015),i,.79,true);
  box(-10.967,z,2.068,.047,9.774,.038,gold);
  for(const sz of [-1,1])round(-10.969,z+sz*4.832,.042,.036,2.082,bronze,8);
  round(-4.582,z,.02,1.217,.139,0xcdb9a4,24);
  round(-4.582,z,.155,1.129,.087,0xe6d8c4,24);
  gown(-4.582,z,.355,pi/2,3,1.141);
  for(let i=-1;i<=1;i++){
    const a=-6.038+.319*Math.abs(i),v=z+i*1.061,r=i*.509;
    box(a,v,.151,.086,1.187,2.351,bronze,r);
    box(a+.049,v,.213,.053,1.081,2.228,0xb0b6b0,r);
    box(a+.071,v,.343,.023,.91,1.972,0xbac3be,r);
  }
  pendant(-4.582,z,3.715,1.492,.538);
  sofa(1.012,z,-pi/2,3.738,0xc9ab92);
  guest(1.012,z-.68,-pi/2,2);
  for(const s of [-1,1]){
    solidBox(-4.176,z+s*4.914,.036,4.13,.681,.817,walnut);
    basket(-4.215,z+s*4.914,.86,1.115,2,true);
    for(const j of [-1,1])lamp(-4.176+j*1.539,z+s*4.914,.866,.439);
  }
}

export function weddingFloor(K,A){
  const f=events(K,A);
  const {round,rod,box,solidBox,bulb,person,sign,barrel,sofa,guest,feast,notes,monitor,basket,pendant}=f;
  const archX=26.038,z=25.537;
  const point=t=>[archX,1.706+1.573*Math.sin(t),z+1.605*Math.cos(t)];
  box(26.068,z,3.946,13.263,8.519,.124,0xf2e4d3);
  for(const s of [-1,1]){
    box(26.068,z+s*4.136,3.718,13.243,.291,.236,walnut);
    box(26.068,z+s*3.981,3.743,13.246,.029,.037,amber);
    round(archX,z+s*1.604,.027,.186,.121,bronze);
    round(archX,z+s*1.604,.112,.041,1.607,gold,8);
    basket(archX-.171,z+s*1.862,.053,1.126,5,true);
  }
  for(let i=0;i<40;i++){
    const a=i*pi/40,[x,h,v]=point(a);
    rod([x,h,v],point(a+pi/40),.031,gold,7);
    const radius=.081+.039*Math.sin(a*6.77);
    f.rosette(x-.067,v,h,radius*1.267,-pi/2,petals[i%6],.218+.327*Math.sin(a));
    if(i%2===0){
      bulb(x-.087,v+.046,h+.066,.071,0xe1cca2);
      bulb(x+.052,v-.067,h-.066,.059,0x556b49);
    }
  }
  box(32.767,z,.037,.177,8.361,3.858,0x73554e);
  for(let i=-14;i<=14;i++)box(32.597,z+i*.273,.201,.147,.069,3.673,0xb18365);
  box(32.497,z,1.088,.078,4.258,1.533,0xf0e3d5);
  sign(['JW MARRIOTT','W E D D I N G'],32.392,z,1.89,3.106,.884,'W',null,'#856644',{font:'Georgia, serif'});
  for(const x of [23.209,28.641])for(const s of [-1,1])basket(x,z+s*1.887,.037,1.119,3,true);
  box(26.034,z,.018,12.163,2.563,.039,0xd7ba9f);
  box(26.041,z,.051,12.138,2.305,.019,0xf5e6d7);
  for(const x of [21.859,25.941,29.814])pendant(x,z,3.946,1.209,.441);
  feast(20.035,19.539,7,{n:8,tint:0xe2cab2,cloth:0xf2eadf});
  sign('연회 테이블 세팅',20.035,17.568,2.379,2.563,.247,'N','#504133','#ffe5be',{twoSided:true});
  solidBox(18,31.558,.029,3.249,.912,.973,walnut);
  box(18,31.519,.993,3.419,.941,.082,0xe3d5c8);
  box(18,31.091,.328,2.966,.063,.336,0x4b352f);
  sign('웨딩  ·  연회 안내',18,31.039,.489,2.351,.226,'N',null,'#ffebce');
  notes(17.617,31.29,1.08,pi);
  monitor(18.326,31.536,1.08,0);
  basket(16.773,31.567,1.078,.844,5);
  person(18.013,32.432,pi+.059,0x342e29,'suit',1.682);
  person(17.582,30.478,.357,0x967d72,'cardigan',1.639);
  person(17.063,30.306,.593,0x444652,'suit',1.736);
  for(const [i,[x,v,r]]of [[11.917,7.382,0],[11.917,11.256,pi],[26.332,51.737,-pi/2],[26.332,57.011,-pi/2]].entries()){
    sofa(x,v,r,3.26,0xb39677);
    const u=x+Math.sin(r),z=v+Math.cos(r);
    round(u,z,.048,.133,.384,bronze,8);
    round(u,z,.42,.371,.093,slate,14);
    notes(u,z,.518,r);
    if(i%2===0)guest(x,v,r,4+i);
  }
  for(let i=0;i<5;i++){
    const v=3.047+i*4.06;
    box(32.951,v,.056,.098,3.997,3.812,0x967963);
    box(32.835,v,.376,.127,3.293,3.048,0xead3bf);
    box(32.759,v,.52,.029,2.978,2.753,0xceab8e);
    gowns(f)(32.334,v,.611,-pi/2,i,.81);
    round(32.281,v,.017,.591,.533,walnut,12);
  }
  for(const [i,[u,v,r]]of [[20.146,17.935,-.112],[19.617,17.992,.239],[6.528,12.311,-1.423],
    [6.273,45.813,-1.639],[24.596,51.242,1.129],[25.069,22.076,-.094],[28.736,23.404,-1.271]].entries())
    person(u,v,r,colours[i+1],outfits[i+1],1.618+.021*i);
}

// Bronze doors use the actual fitted centres and stop 80 mm clear of
// each reveal. The two flank portals are narrower than the central one.
export function bridalHall(K,A){
  const f=events(K,A);
  const {round,rod,box,solidBox,profile,person,sign,barrel,sofa,guest,notes,lamp,basket,pendant,shade}=f;
  const cx=-8.15;
  box(cx,39.034,.016,22.215,13.867,.01,'jwFoyerCarpet');
  box(cx,38.997,4.562,22.251,13.923,.093,0xbb9b76);
  for(let j=0;j<7;j++){
    const x=-17.681+j*3.169;
    box(x,38.972,4.464,.051,13.818,.121,bronze);
    for(const z of [33.042,36.159,39.265,42.377,45.442]){
      box(x,z,4.461,3.151,.061,.119,bronze);
      round(x+1.574,z,4.38,.114,.114,black,9);
      round(x+1.574,z,4.371,.078,.016,pearl,9);
    }
  }
  const centres=[cx-10*22.3/34,cx,cx+10*22.3/34];
  let last=-19.242;
  function inset(a,b){
    const count=Math.floor((b-a)/.193);
    box((a+b)/2,32.148,.024,b-a,.122,4.469,walnut);
    box((a+b)/2,32.258,.184,b-a-.11,.149,3.955,0x865d45);
    for(let i=0;i<count;i++){
      const x=a+(b-a)*(i+.5)/count;
      box(x,32.341,.158,.054,.082,4.127,0x493024);
      if(i===2||i===count-3)box(x,32.39,.331,.031,.014,3.503,amber);
    }
    box((a+b)/2,32.343,.092,b-a-.036,.094,.057,gold);
  }
  for(const [i,x]of centres.entries()){
    const w=(i===1?3.2:2.8)*22.3/34,d=w*.5+.089;
    inset(last,x-d);
    for(const s of [-1,1]){
      const t=x+s*d;
      box(t,32.171,.026,.133,.471,4.397,bronze);
      box(t,32.416,.026,.053,.063,4.381,gold);
      box(t-s*.053,32.189,.077,.026,.118,3.282,amber);
      const v=x+s*(d+.705);
      box(v,32.44,1.426,.638,.095,.743,black);
      sign(i===1?['GRAND','BALLROOM']:['GRAND','BALLROOM',i?'  III  ':'  I  '],
        v,32.511,1.804,.601,.651,'S',null,'#e8d4aa',{font:'Georgia, serif'});
    }
    box(x,32.227,3.551,w+.19,.356,.932,walnut);
    box(x,32.447,3.552,w+.19,.103,.057,amber);
    sign(i===1?'그랜드 볼룸':'GRAND  BALLROOM',x,32.441,3.942,w-.061,.313,'S',null,'#f2dfbd');
    last=x+d;
    for(const z of [37.315,42.722])pendant(x,z,4.547,1.402,.668);
  }
  inset(last,2.923);
  for(const [i,x]of [-11.434,-4.866].entries()){
    round(x,32.941,.041,.412,.076,bronze,14);
    round(x,32.941,.109,.309,.634,slate,14);
    round(x,32.941,.719,.424,.063,bronze,14);
    basket(x,32.941,.778,1.342,6+i,true);
  }
  // Keep the reception books and name holders on both photographed counters.
  // Dress their fronts with amber stone, a reveal and a back-lit timber fin.
  for(const [i,x]of [19,27].entries()){
    box(x,27.279,.224,3.924,.036,.635,0xac6c3c);
    for(let j=0;j<4;j++){
      const a=x+(j-1.5)*.975;
      box(a,27.305,.276,.946,.023,.548,0xcd9054);
      box(a,27.341,.798,.903,.021,.017,0xe6b886);
      box(a,27.341,.287,.903,.021,.023,0x965526);
    }
    box(x,27.362,.859,3.996,.035,.024,amber);
    basket(x-1.686,26.654,.941,.811,1+i,true);
    lamp(x+.933,26.626,.947);
    const v=x-1.276;
    person(v,27.867,pi-.145,0x423a33,i?'suit':'coat',1.696+i*.041);
    person(v-.617,28.197,2.673,0x8f6459,i?'shirt':'cardigan',1.659+i*.067);
    for(let k=-2;k<=2;k++){
      const u=x+k*.777;
      box(u,25.112,.056,.048,.041,1.869,bronze);
      box(u,25.134,1.831,.047,.019,.117,amber);
    }
  }
  // The east waiting pair was previously embedded in the drinks console
  // at (30.7,42.8). Keep the console, bring that seating bay south of it.
  for(const [i,[x,z,s]]of [[6.4,22,1],[30.6,47.959,-1],[6.4,5,1],[18.2,52,1]].entries()){
    for(const k of [-1,1]){
      const a=s*pi/2+k*s*.397;
      barrel(x,z+k*1.022,a,i%2?0xb5a18a:0xd2b998,{size:1.108});
      if(i%2||k<0)guest(x,z+k*1.022,a,i+k+5);
    }
    const a=x+s*.588;
    shade(a,z,.648,.657);
    round(a,z,.047,.239,.369,bronze,11);
    round(a,z,.401,.439,.077,slate,14,true);
    basket(a,z,.481,.604,i+4);
    notes(a+.09,z+.269,.482,1.552);
  }
  // Bridal lounge in the west return. Exact fittings are inferred.
  box(-25.558,53.066,.011,14.751,13.821,.013,'jwLoungeRug');
  box(-25.569,53.14,3.759,14.723,13.864,.141,0xf5eadd);
  for(const side of [-1,1]){
    const z=53.128+side*6.662;
    box(-25.582,z,3.493,14.692,.444,.287,0xac8061);
    box(-25.582,z-side*.235,3.505,14.69,.034,.037,amber);
    for(let j=0;j<5;j++){
      const u=-31.469+j*2.957;
      box(u,z+side*.156,.041,2.912,.125,3.462,0xb69278);
      box(u,z+side*.079,.236,2.771,.085,3.087,0xd5bfa8);
      box(u,z+side*.021,.365,2.509,.041,2.785,0xeddece);
      round(u,z-side*.862,3.714,.068,.071,pearl,9);
    }
    basket(-30.592,53+side*2.729,.406,1.823,5,true);
    round(-30.592,53+side*2.729,.031,.481,.377,walnut,14);
    for(let j=0;j<4;j++){
      const x=-30.081+j*.34;
      basket(x,53+side*(2.129+j*.149),.03,.911+j*.144,j,true);
    }
  }
  drapery(f,-32.443,53.166,13.113,.039,3.651,pi/2,[0xe8dbcc,0xdccab2,0xcebaa6,0xdbc6b0]);
  pendant(-29.864,53.1,3.747,1.846,.804);
  pendant(-22.535,53.1,3.747,1.363,.654);
  sofa(-30.273,53.08,pi/2,3.796,0xefe5d9);
  const centre=53.082;
  for(let i=0;i<28;i++){
    const a=pi*(i+.5)/28,u=-31.019,z=centre+Math.cos(a)*2.298,h=.799+2.037*Math.sin(a);
    rod([u,h,z],[u,.799+2.037*Math.sin(a+pi/28),centre+Math.cos(a+pi/28)*2.298],.043,bronze,5);
    f.rosette(u+.131,z,h,.193,pi/2+.383*Math.sin(a*13),petals[(i+2)%6],.129+.952*Math.sin(a));
    f.bulb(u,z,h-.095,.224,i%3?0xdbd0b8:0x657651,.189,7);
  }
  guest(-30.236,53.657,pi/2+.068,6);
  person(-28.426,54.259,-1.896,0x373539,'suit',1.709);
  sofa(-21.278,56.281,pi,3.727,0xac8571);
  guest(-21.321,56.197,pi-.232,4);
  guest(-22.35,56.192,pi+.146,8);
  round(-21.848,55.19,.082,.212,.384,bronze,9);
  round(-21.848,55.19,.461,.496,.073,slate,16);
  notes(-21.917,55.227,.538);
  for(let i=0;i<2;i++){
    const x=-26.224+3.124*i;
    solidBox(x,46.966,.034,2.737,.698,.788,walnut);
    box(x,46.953,.794,2.814,.761,.069,'jwHoney');
    box(x,46.543,1.117,2.206,.109,1.717,bronze);
    box(x,46.609,1.187,2.059,.052,1.579,0xb5bbb3);
    for(let j=0;j<9;j++)for(const s of [-1,1])f.bulb(x+s*1.041,46.676,1.414+.146*j,.041,pearl);
    barrel(x,47.807,pi,0xd0a28f);
    lamp(x+1.127,46.977,.869);
    for(let j=0;j<7;j++){
      const u=x-1.041+.119*j;
      round(u,47.008,.867,.039,.111+.018*j,petals[j%6],7);
      round(u,47.008,.978+.018*j,.028,.033,gold,7);
    }
  }
  gowns(f)(-20.071,48.061,.209,-.849,4,1.091);
}
