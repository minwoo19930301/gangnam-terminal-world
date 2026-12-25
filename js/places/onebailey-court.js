// Retain all plan openings, the revolving hub, the three fixed bollards
// and the raised oval exactly as surveyed in the existing B1 plan frame.
// Stone linings, the two deck piers, planting, seating and lighting are a
// plausible fit-out of the open space rather than survey measurements.
import {openWell} from './onebailey-wells.js';
import {scale as k,plan as P,rect,rotation as rot} from './onebailey-plan.js';
import {planting} from './onebailey-planting.js';

const pi=Math.PI;
const recess=0x333c3c,steel=0x646d6c,brass=0xaa9569,cream=0xe4ded2,bronze=0x77644d;
const lamp={tex:'emit',color:0xffedc8},wood={tex:'wood',color:0x957153};
const granite='ob-court-joints',dark='ob-court-slate';
const court=[[1081,174],[1238,174],[1238,104],[1292,104],[1292,215],[1338,215],[1338,328],[1395,385],[1370,410],[1081,410]];
const deck=[[1081,300],[1210,300],[1225,298],[1250,321],[1244,328],[1210,326],[1081,326]];
// The north portal and eastern lane must remain open. These are only the
// existing retaining walls in the square's plan, in clockwise order.
const edges=[[1081,174,1238,174],[1238,174,1238,104],[1292,104,1292,215],
 [1292,215,1338,215],[1338,215,1338,328],[1338,328,1373,363],[1370,410,1081,410],
 [1081,410,1081,345]];
const rails=[[1081,174,1238,174],[1238,174,1238,104],[1238,104,1292,104],
 [1292,104,1292,215],[1292,215,1338,215],[1338,215,1338,328],[1338,328,1395,385],
 [1395,385,1370,410],[1370,410,1081,410],[1081,410,1081,326],[1081,300,1081,174]];
const points=a=>a.map(v=>P(...v));
const columns=[[1136,312.7],[1192,313.5]];
const planters=[
 [1140,178.4,7.559,.754,0],[1207,178.4,5.121,.754,0],
 [1333.3,258,.819,6.1,1],[1333.3,308,.819,3.778,1],
 [1162,405.5,9.436,.775,0],[1287,405.5,7.791,.775,0],
 [1085.6,386,.784,3.961,1],
];
const benches=[[1140,185.49,pi],[1162,398.4,0],[1296,398.4,0]];
function grain(K){
  for(const [key,col,joint] of [[granite,183,131],[dark,96,65]]){
    K.texture(key,512,320,(g,w,h)=>{
      const r=K.rand(18367+col);
      for(let i=0;i<w;i+=128)for(let j=0;j<h;j+=64){
        const v=col+Math.floor(r()*19);
        g.fillStyle='rgb('+(v+3)+','+v+','+(v-7)+')';
        g.fillRect(i,j,128,64);
        g.fillStyle='rgb('+joint+','+joint+','+(joint-3)+')';
        g.fillRect(i,j,128,1.7);g.fillRect(i,j,1.5,64);
        g.fillStyle='rgba(243,243,239,.46)';
        g.fillRect(i,j+1.45,128,1);g.fillRect(i+1.46,j,1,64);
      }
      for(let i=0;i<29271;i++){
        g.fillStyle=r()<.51?'rgba(58,52,45,.151)':'rgba(237,235,215,.216)';
        g.fillRect(r()*w,r()*h,1+r()*2,.971+r()*1.44);
      }
    },[4.8,3]);
  }
}

export function buildCourt(K){
  grain(K);
  const F=K.LEVELS.B1;
  const B=(a,b,h,w,d,H,mat,solid=false,r=rot)=>{
    const [x,z]=P(a,b);return K.box({x,z,y:F+h,w,d,h:H,rotY:r,mat,solid});
  };
  const T=(a,b,h,r,H,mat,solid=false,seg=22)=>{
    const [x,z]=P(a,b);return K.cyl({x,z,y:F+h,r,h:H,mat,solid,seg});
  };
  const title=(text,a,b,h,w,d,side=0,style={})=>{
    const [x,z]=P(a,b);
    K.sign(text,{x,z,y:F+h,w,h:d,rotY:rot+side,bg:null,fg:'#f1ecd8',pxPerM:156,...style});
  };
  function person(a,b,r,shirt,sit=false){
    const [x,z]=P(a,b);
    K.person(x,F,z,{rotY:rot+r,shirt,pants:0x3a4248,sit,browse:!sit,h:sit?1.683:undefined});
  }
  function edge(a,b,c,d){
    const n=Math.hypot(c-a,d-b),length=n*k,u=(c-a)/n,v=(d-b)/n,angle=rot-Math.atan2(v,u);
    function plank(offset,inset,h,w,t,H,mat){
      B(a+(u*offset-v*inset)/k,b+(v*offset+u*inset)/k,h,w,t,H,mat,false,angle);
    }
    return {length,plank};
  }
  function rail(row){
    const {length:l,plank:E}=edge(...row),count=Math.ceil(l/1.564);
    E(l/2,0,6.006,l,.123,.121,steel);
    E(l/2,0,7.039,l,.087,.074,recess);
    E(l/2,0,7.11,l,.075,.022,0x9a9f96);
    for(let i=0;i<=count;i++)E(i*l/count,0,6.1,.034,.07,.948,steel);
  }
  function line(row){
    const {length:l,plank:E}=edge(...row),count=Math.max(2,Math.round(l/3.753));
    const face=(inset,h,t,H,mat)=>E(l/2,inset,h,l,t,H,mat);
    face(.072,.053,.023,5.931,granite);
    face(.084,.053,.036,.337,dark);
    face(.102,.39,.044,.047,bronze);
    face(.109,3.381,.066,.088,steel);
    face(.099,3.47,.037,.055,brass);
    face(.141,5.66,.199,.338,dark);
    face(.182,5.635,.063,.026,lamp);
    face(.223,.009,.229,.006,0x777773);
    face(.425,.008,.036,.007,0x716553);
    for(let i=0;i<=count;i++){
      const s=i*l/count;
      E(s,.102,.391,.038,.062,5.318,steel);
      if(i===count||i%2)continue;
      const x=s+l/count*.5;
      E(x,.132,1.913,.226,.118,.512,bronze);
      E(x,.21,1.924,.171,.091,.482,steel);
      E(x,.21,1.89,.133,.078,.042,lamp);
      E(x,.21,2.402,.137,.078,.046,lamp);
    }
  }
  // Footways cross beneath the supported deck. Add a barrier only at
  // each true pier, bed and bench, never across the public door lines.
  for(const [x,y]of columns)T(x,y,.011,.341,5.603,'ob-facade-granite',true);
  for(const [a,b,w,d]of planters)B(a,b,.014,w,d,.496,dark,true);
  for(const [a,b]of benches)B(a,b,.071,2.763,.478,.383,bronze,true);
  openWell(K,{name:'원베일리 스퀘어 · 선큰광장 석재',floor:'B1',poly:rect(1080,102,1396,411),y0:F,y1:1.156},()=>{
    K.hpoly('ob-hall-stone',points(court),F+.006,true,null,rot);
    for(const row of edges)line(row);
    for(const row of rails)rail(row);
    for(let i=0;i<deck.length-1;i++){
      const row=[...deck[i],...deck[i+1]];
      rail(row);
      const {length:l,plank:E}=edge(...row);
      E(l/2,0,5.633,l,.124,.378,0x6b6c68);
      E(l/2,.069,5.693,l,.022,.047,brass);
      E(l/2,.007,5.61,l,.116,.025,lamp);
    }
    for(const [x,y]of columns){
      T(x,y,.019,.461,.292,dark);
      T(x,y,.304,.416,.091,steel);
      T(x,y,.396,.362,.037,brass);
      T(x,y,5.278,.439,.319,0x97988e);
      T(x,y,5.581,.731,.173,dark);
      for(let j=0;j<18;j++){
        const a=j*pi/9;
        B(x+Math.cos(a)*3.077,y+Math.sin(a)*3.077,.428,.035,.03,4.843,steel,false,rot-a);
      }
    }
    for(const y of [303.07,323.1]){
      B(1149.8,y,5.614,15.371,.217,.136,steel);
      B(1149.8,y,5.598,15.367,.085,.018,lamp);
    }
    for(let x=1085;x<1215;x+=5.457)B(x,313,5.67,.248,2.308,.091,wood);
    for(const [x,y]of [[1111,202],[1111,356],[1243,305]]){
      T(x,y,.051,.383,.074,steel,false,16);
      T(x,y,.411,.391,.088,lamp,false,16);
      T(x,y,.489,.401,.083,steel,false,16);
      T(x,y,.569,.388,.018,0x797878,false,16);
    }
    const laid=(x0,y0,x1,y1,w,mat)=>{
      const {length:l,plank:E}=edge(x0,y0,x1,y1);
      E(l/2,0,.012,l,w,.004,mat);
    };
    for(const y of [224.5,231.5,284.7,291.7,362.9,369.9]){
      laid(1083,y,1336,y,.054,0x716652);
      laid(1083,y+.624,1336,y+.624,.031,0xa3997e);
    }
    for(const x of [1106,1235,1294.321]){
      laid(x,177,x,403,.135,0x7d7a71);
      laid(x+.911,177,x+.911,403,.039,0xb5ac98);
    }
    for(const [x,y]of [[1085,258],[1258,146],[1344,367]]){
      B(x,y,.008,.319,2.178,.019,0x646c68);
      for(let i=-16;i<=16;i++)B(x,y+i*.568,.027,.289,.021,.009,0x96998e);
    }
  });
  openWell(K,{name:'원베일리 스퀘어 · 식재와 휴게석',floor:'B1',poly:rect(1080,173,1340,411),y0:F,y1:0},()=>{
    const {maple,crown,grass,rnd}=planting(K,16126633);
    for(const [x,y,w,d,vertical]of planters){
      B(x,y,.497,w+.026,d+.024,.064,0x99958b);
      B(x,y,.561,w-.119,d-.113,.028,0x525539);
      const l=vertical?d:w,n=Math.round(l/.542);
      for(let i=0;i<n;i++){
        const a=(-l/2+l*(i+.5)/n)/k,off=(rnd()-.5)*1.67;
        const p=P(x+(vertical?off:a),y+(vertical?a:off));
        crown(p[0],F+.692,p[1],.295+rnd()*.189,undefined,17);
        const q=P(x+(vertical?-2.037:a),y+(vertical?a:1.742));
        grass(q[0],F+.582,q[1],.175+rnd()*.13,7);
      }
    }
    for(const [a,b,r]of benches){
      const s=r===pi?1:-1;
      for(let j=-3;j<=3;j++)B(a,b+j*.583,.449,2.827,.059,.038,wood);
      for(const m of [-1,1]){
        B(a+m*10.1,b,.016,.107,.521,.468,recess);
        B(a+m*10.1,b-.21*s/k,.447,.078,.073,.408,recess);
      }
      for(let j=0;j<3;j++)B(a,b-.233*s/k,.574+j*.109,2.787,.036,.089,wood);
    }
    for(let j=0;j<24;j++){
      const a=pi/12*j,b=a+pi/12;
      const row=[1199+27*Math.cos(a),260+8*Math.sin(a),1199+27*Math.cos(b),260+8*Math.sin(b)];
      const {length:l,plank:E}=edge(...row);
      E(l/2,-.014,.291,l+.007,.043,.118,0x666d64);
      E(l/2,.008,.396,l+.017,.106,.027,brass);
    }
    const [x,z]=P(1193.213,260);
    maple(x,F+.38,z,3.992);
    for(let i=0;i<58;i++){
      const a=i*2.394,r=Math.sqrt(rnd()),q=P(1199+22.294*r*Math.cos(a),260+5.49*r*Math.sin(a));
      grass(q[0],F+.371,q[1],.182+rnd()*.186,10);
    }
    for(const j of [1180,1185,1189,1204,1208,1213,1217]){
      const q=P(j,260+(rnd()-.5)*3.064);
      crown(q[0],F+.493,q[1],.341+rnd()*.233);
    }
    person(1135.72,185.94,.332,0x7a6d54,true);
    person(1169.88,398.29,pi-.313,0x81736d,true);
    person(1298.25,398.33,pi+.186,0x4b6569,true);
    person(1219.3,231.6,-.564,0x4d616f);
    person(1225.1,224.8,pi-.282,0xbea184);
    person(1176.6,299.4,pi-.267,0xa7ae9a);
    person(1155.3,340.2,-1.889,0x794f41);
    person(1118.6,280.2,-1.324,0x6c7f78);
  });
  openWell(K,{name:'원베일리 스퀘어 · 회전문 등과 캐노피',floor:'B1',poly:rect(1051,174,1107,345),y0:F,y1:0},()=>{
    // The original rotating leaves and detector stay untouched. The crowned
    // soffit turns the slim drum into a visible entrance from the outer court.
    T(1066.5,258,2.52,1.49,.033,lamp,false,32);
    T(1066.5,258,2.541,1.511,.179,0x5a5855,false,32);
    T(1066.5,258,2.72,1.528,.052,brass,false,32);
    T(1066.5,258,2.762,1.366,.626,0x8d9189,false,32);
    for(const a of [1052,1081]){
      B(a,261.5,.011,.101,18.69,.015,0x786c59);
      for(const b of [178,193,215,226,285,302,325,345]){
        B(a,b,.02,.092,.097,2.649,steel);
        B(a,b,.054,.108,.143,.214,bronze);
      }
      for(const b of [204,313.5]){
        B(a,b,2.481,.159,2.442,.181,steel);
        B(a,b,2.452,.086,2.309,.031,lamp);
      }
      for(const [x,y]of [[178,193],[215,226],[285,302],[325,345]]){
        for(const h of [.927,.984])B(a,(x+y)*.5,h,.046,(y-x)*k,.026,0x79988b);
        B(a,(x+y)*.5,.022,.076,(y-x)*k,.144,steel);
      }
    }
    for(const b of [222,295])title('B1',1081.879,b,2.933,.739,.306,pi/2);
    B(1081,261.5,3.391,.141,18.736,.217,steel);
    B(1082.71,261.5,3.611,.408,18.736,2.322,dark);
    for(const b of [188,333]){
      B(1085,b,.021,.895,.696,5.809,dark);
      for(let j=-2;j<=2;j++)B(1089.21,b+j*1.004,.124,.049,.071,5.67,bronze);
    }
    B(1087.446,261.5,3.36,1.494,18.831,.156,bronze);
    B(1093.705,261.5,3.329,.067,18.833,.214,recess);
    B(1091.505,261.5,3.311,.082,18.831,.059,lamp);
    B(1084.82,258,3.83,.074,10.671,1.143,recess);
    title('ONE   BAILEY   SQUARE',1085.201,258,4.412,9.658,.642,pi/2,{fg:'#e8ddbf',font:'serif'});
    for(const b of [212.6,304.5])for(let j=-3;j<=3;j++)B(1085.26,b+j*2.39,3.606,.186,.105,2.309,0x857a64);
    for(const b of [188,204,218,230,281,293,313,328,342]){
      B(1066,b,3.306,2.311,.263,.092,steel);
      B(1066,b,3.283,2.258,.184,.024,lamp);
    }
  });
  // The outside of the square retaining wall also forms the inner
  // return of the public walkway. Do not extend any collision or railing
  // into the 1.9 m clear bend, including at the two oblique corner returns.
  K.detail({name:'선큰광장 · 외측 유도벽',floor:'B1',poly:rect(1201,44,1341,216),y0:F,y1:F+3.8},()=>{
    for(const row of [[1292,215,1292,104],[1338,215,1292,215],
      [1292,104,1283.717,72],[1283.717,72,1283.717,50],
      [1246.283,50,1246.283,72],[1246.283,72,1238,104],[1238,104,1238,174]]){
      const {length:l,plank:E}=edge(...row),n=Math.max(1,Math.ceil(l/2.927));
      E(l/2,.072,.191,l,.023,3.528,granite);
      E(l/2,.073,.027,l,.036,.161,0x5e655e);
      E(l/2,.085,.196,l,.029,.029,brass);
      E(l/2,.085,3.221,l,.071,.188,steel);
      E(l/2,.093,3.204,l,.051,.021,lamp);
      for(let i=0;i<n;i++){
        const x=(i+.5)*l/n;
        E(x,.094,.219,.023,.033,3.481,0x888781);
        E(x,.143,1.309,.113,.051,.522,0x526060);
        E(x,.175,1.357,.053,.023,.425,lamp);
      }
    }
    B(1293.782,187.764,1.591,.112,4.481,.458,0x224244);
    title('공공보행통로  ·  한강공원   →',1294.34,187.764,1.824,4.241,.31,pi/2);
    B(1236.64,144.683,1.578,.061,4.428,.448,0x224244);
    title('원베일리 스퀘어  ·  B1',1236.304,144.683,1.803,4.149,.294,-pi/2);
  });
  openWell(K,{name:'원베일리 스퀘어 · 보행로 입구',floor:'B1',poly:rect(1237,46,1294,176),y0:F,y1:0},()=>{
    K.hpoly('ob-hall-stone',rect(1246.31,50.006,1283.69,103.998),F+.006,true,null,rot);
    for(const x of [1246,1284]){
      B(x,61,.051,.119,2.469,.212,steel);
      B(x,61,2.891,.134,2.469,.316,bronze);
      B(x,50,.024,.199,.191,3.354,recess);
      B(x,50.916,.113,.097,.022,3.195,lamp);
    }
    B(1265,50,3.133,4.379,.172,.666,recess);
    B(1265,49.738,3.089,4.246,.059,.047,brass);
    title('원베일리 스퀘어',1265,49.164,3.483,3.159,.384,pi);
    for(const x of [1252,1278]){
      B(x,61,3.268,.136,2.4,.127,steel);
      B(x,61,3.248,.073,2.287,.023,lamp);
    }
    for(const [x,r]of [[1242,-1],[1288,1]]){
      const a=x+r*3.118;
      B(a,143,.056,.242,.553,3.589,recess);
      B(a,143,3.536,.348,.718,.217,bronze);
    }
    // The original suspended guide at (1261,143) remains legible.
    B(1265,143,3.493,5.982,.414,.283,steel);
    for(const x of [1244,1278])B(x,143,2.607,.033,.044,.914,steel);
    B(1261,142.44,2.229,4.771,.112,.515,recess);
    title('원베일리 스퀘어  B1  ↑',1261,141.847,2.477,4.427,.32,pi);
    for(const x of [1239.717,1290.416]){
      B(x,143,.145,.219,.251,3.136,0x95998d);
      B(x,143,.237,.224,.078,2.931,lamp);
    }
  });
}
