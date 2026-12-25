// The 2024 visit shows a pale timber wall with blue diagonal bands and
// belay stations, a darker bouldering corner and a chalk shelf on a column.
// Keep the floor and entry fixed and compress the tall room below grade.
import {planting} from './onebailey-planting.js';
const pi=Math.PI,steel=0x707476,iron=0x353b3e,gold=0xa5895e,light=0xf3edde;
const amber={tex:'emit',color:0xffefd6},white={tex:'emit',color:0xfaffff};
const timber={tex:'wood',color:0xc7a47e};
const colours=[0xad3b45,0xdc7929,0x2f855e,0x254d9a,0xdfc544,0x272b34,0x8a46a1,0xf2e8d5];
const wallKey=['ob-climb-rope','ob-climb-boulder'];
function surface(K,key,num){
  K.texture(key,1344,400,(g,w,h)=>{
    const random=K.rand(174488+num);
    g.fillStyle=num?'#caa06c':'#e7c694';g.fillRect(0,0,w,h);
    for(let j=0;j<12043;j++){
      g.strokeStyle=random()<.5?'rgba(107,68,33,.094)':'rgba(255,246,211,.12)';
      const x=random()*w,y=random()*h;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+9,y+random()*3,x+31+random()*28,y+random()*3-.8);g.stroke();
    }
    const shapes=(points,col)=>{
      g.beginPath();g.fillStyle=col;
      for(const [x,y]of points)g.lineTo(x,y);
      g.closePath();g.fill();
    };
    if(num){
      shapes([[0,194],[260,240],[579,178],[742,271],[937,166],[1218,267],[1344,222],[1344,400],[0,400]],'#22212a');
      shapes([[0,181],[341,191],[521,275],[214,226]],'#4f463c');
      shapes([[564,127],[674,264],[876,238],[757,217]],'#443d40');
      shapes([[1011,220],[1117,145],[1344,213],[1344,267]],'#514850');
    }else{
      // Faceted stripes on the timber backing. Ropes and the large holds
      // are separate geometry. Small dark spots are the panel bolt grid.
      shapes([[0,89],[171,21],[359,360],[243,400]],'#e9e8db');
      shapes([[73,0],[162,0],[440,288],[581,183],[533,285],[391,400]],'#355b9a');
      shapes([[264,381],[695,0],[766,0],[491,288],[397,400]],'#f1eee0');
      shapes([[542,0],[665,0],[864,348],[1051,0],[1121,0],[888,400],[768,400]],'#4276af');
      shapes([[896,358],[1246,54],[1230,192],[990,400]],'#f0ebd5');
      shapes([[1128,400],[1233,166],[1344,121],[1344,238],[1253,400]],'#24477f');
    }
    for(let i=0;i<14;i++){
      g.fillStyle='rgba(60,47,38,.47)';g.fillRect(i*96,0,1.92,h);
      g.fillStyle='rgba(255,254,240,.63)';g.fillRect(i*96+1.95,0,1.5,h);
      for(let j=0;j<5;j++){
        const a=i*96+j*19+9;
        for(let b=9;b<h;b+=20){
          g.fillStyle='#403830';g.beginPath();g.arc(a,b,1.07,0,pi*2);g.fill();
        }
      }
    }
  },[18,5.22]);
}

function panels(K,kit,side){
  const {P,F,U,V}=kit,r=K.rand(45647+side),boulder=side===1,key=wallKey[side];
  const normal=boulder?[U[0],0,U[1]]:[-V[0],0,-V[1]],tangent=boulder?V:U;
  const low=boulder?9.065:25.056,high=boulder?27.683:46.976,span=high-low;
  const height=boulder?3.516:5.107,row=span/7;
  // On bouldering panels the top projects farther over the thick mat.
  const depth=(u,h)=>(boulder?.076+h*.227:.04+h*.051)+Math.sin((u-low)*pi/row)*.041*(h/height);
  const xyz=(u,y,t=0)=>{
    const v=depth(u,y)+t,[x,z]=boulder?P(24.143+v,u):P(u,28.888-v);
    return [x,F+y,z];
  };
  function nrm(d,t,y=0){
    const a=normal[0]*d+tangent[0]*t,b=normal[2]*d+tangent[1]*t,l=Math.hypot(a,b,y)||1;
    return [a/l,y/l,b/l];
  }
  // Draw in thin panels to follow the alternating profile. The same
  // analytical surface determines the bolt root for every protrusion.
  for(let i=0;i<14;i++){
    const a=low+row*i/2,b=low+row*(i+1)/2;
    K.quad(key,[xyz(a,.152),xyz(b,.152),xyz(b,height),xyz(a,height)],
      nrm(1,(depth(a,height)-depth(b,height))/(b-a),boulder?-.217:-.051),
      [[i/14,0],[(i+1)/14,0],[(i+1)/14,1],[i/14,1]]);
    K.quad(0x977952,[xyz(a,height,0),xyz(b,height,0),xyz(b,height,-depth(b,height)-.012),xyz(a,height,-depth(a,height)-.012)],[0,1,0]);
  }
  for(const end of [low,high]){
    K.quad(0x886d53,[xyz(end,.188),xyz(end,height),xyz(end,height,-depth(end,height)-.012),xyz(end,.188,-depth(end,.188)-.012)],nrm(0,end===low?-1:1));
  }
  const hold=(u,y,a,w,h,d,col,poly)=>{
    const m=poly?4:6,co=Math.cos(a),si=Math.sin(a),outer=[],inner=[];
    const point=(theta,s,t)=>{
      const dx=Math.cos(theta)*w*s,dy=Math.sin(theta)*h*s;
      return xyz(u+co*dx-si*dy,y+si*dx+co*dy,t);
    };
    for(let j=0;j<m;j++){
      const theta=j*2*pi/m;
      outer.push(point(theta,.854+.274*r(),-.009));
      inner.push(point(theta,poly?.418:.514+.206*r(),d));
    }
    for(let j=0;j<m;j++){
      const k=(j+1)%m,v=2*pi*(j+.5)/m+a,mid=nrm(.447,Math.cos(v),Math.sin(v));
      K.quad(col,[outer[j],outer[k],inner[k],inner[j]],mid);
    }
    K.quad(col,inner.slice(0,4),normal);
    if(m===6)K.quad(col,[inner[3],inner[4],inner[5],inner[0]],normal);
    if(w>.087){
      const b=Math.min(.018,w*.109);
      K.quad(0x4c4143,[xyz(u-b,y,d+.008),xyz(u,y-b,d+.008),xyz(u+b,y,d+.008),xyz(u,y+b,d+.008)],normal);
    }
  };
  for(let i=0;i<(boulder?11:13);i++){
    const u0=low+(i+.5)*span/(boulder?11:13),w=span/(boulder?11:13);
    const count=boulder?11:14;
    for(let j=0;j<count;j++){
      const y=.519+(height-.832)*(j+.372*r())/count;
      const u=u0+(r()-.5)*w*.729;
      if(!boulder&&y<1.394&&Math.abs(((u-low)%row)-row/2)<.826)continue;
      const radius=.044+r()**1.53*(boulder?.159:.127);
      hold(u,y,r()*pi,radius,radius*(.526+.451*r()),radius*(.459+.492*r()),
        colours[r()<.48?i%7:Math.floor(r()*8)],false);
    }
  }
  for(let i=0;i<6;i++){
    const u=low+(i+.548)*span/6,h=boulder?1.178+r()*1.641:1.649+r()*2.511;
    hold(u,h,r()*pi,boulder?.386:.437,.298,.218,[0x284183,0xc3423f,0x181b23,0x435ba3,0xa13434,0x293856][i],true);
  }
  if(!boulder)for(let j=0;j<7;j++){
    const u=low+(j+.5)*row;
    const Q=(a,h,t)=>xyz(u+a,h,t);
    function rect(cx,y,w,h,t,c){
      K.quad(c,[Q(cx-w/2,y,t),Q(cx+w/2,y,t),Q(cx+w/2,y+h,t),Q(cx-w/2,y+h,t)],normal);
    }
    rect(0,4.722,.232,.318,.197,iron);rect(0,4.779,.081,.196,.211,0xd2b457);
    rect(0,1.241,.028,3.51,.224,0x222830);
    K.quad(0xe94f1e,[Q(-.661,.352,.341),Q(.664,.352,.341),Q(.057,1.441,.224),Q(-.057,1.441,.224)],normal);
    rect(0,.692,.266,.168,.322,0x303843);rect(0,.721,.176,.084,.33,0xefeede);
  }
}

export function climbing(K,kit){
  const {F,P,R,C,ROT,box,sign}=kit,H=5.354;
  const mat='ob-padded-floor';
  K.texture(mat,256,256,(g,w,h)=>{
    const r=K.rand(87421);
    g.fillStyle='#a4a4a0';g.fillRect(0,0,w,h);
    for(let i=0;i<18288;i++){
      g.fillStyle=r()<.534?'rgba(50,58,53,.11)':'rgba(227,229,220,.17)';
      g.fillRect(r()*w,r()*h,1.62,1.55);
    }
    g.fillStyle='#858783';g.fillRect(0,0,w,.928);g.fillRect(0,0,.928,h);
  },[2.01,2.01]);
  const person=(u,v,r,shirt,o={})=>K.person(P(u,v)[0],F,P(u,v)[1],{rotY:ROT+r,shirt,pants:0x39434a,browse:true,...o});
  const steelPanel=(s,v,height,w,d,h,m,solid=false)=>box(s,v,F+height,w,h,d,m,solid);
  const A=steelPanel;
  // Load-bearing post, reception front, the landing mats and lockers stay
  // in the base layer. Preserve the clear path between them at s=35.
  A(36,27.2,0,2.8,22,.3,0x797e80,true);
  A(25.8,17.5,0,17,2.8,.3,0x797e80,true);
  A(38.147,20.85,0,.81,.803,H,0xd5cbbb,true);
  A(43.638,12.257,0,.733,4.692,1.021,timber,true);
  A(47.605,19.079,0,8.576,.5,2.019,0xa79578,true);
  A(45.631,19.019,0,6.197,.513,.434,0x766356,true);
  A(28.575,7.455,0,.553,7.917,1.156,0xc1a17f,true);
  K.detail({name:'원베일리 인바이트 클라이밍',floor:'B1',poly:R(24,7,48,29),y0:F,y1:F+H},()=>{
    K.hpoly(mat,R(24.15,7.194,47.831,28.937),F+.007,true,null,ROT);
    surface(K,wallKey[0],0);surface(K,wallKey[1],1);
    A(24.192,17.937,3.19,21.253,.074,2.146,timber);
    panels(K,kit,0);panels(K,kit,1);
    for(let j=0;j<8;j++){
      const s=26.404+j*2.743;
      A(s,27.226,.301,2.783,2.736,.051,0xb3b0a5);
      A(s,25.799,.157,.046,2.733,.137,0xa3a5a1);
      A(s,25.762,.29,.093,2.734,.023,0x5a6166);
    }
    for(let j=0;j<6;j++){
      const v=10.404+j*2.796;
      A(25.799,v,.301,2.769,2.756,.051,0xb3b0a5);
      A(27.193,v,.168,2.772,.062,.139,0x919692);
    }
    for(const u of [24.824,29.58,34.315,39.05,43.785,47.063]){
      A(u,17.926,5.173,21.169,.588,.193,0x7e684e);
      for(const s of [-1,1])A(u+s*.321,17.936,5.218,21.017,.052,.076,amber);
      for(const v of [9.727,13.56,17.382,21.231,25.08]){
        const [x,z]=P(u,v);
        K.cyl({x,z,y:F+5.121,r:.099,h:.055,seg:9,mat:white,solid:false});
      }
    }
    for(let j=0;j<9;j++)A(38.142,20.84,.074+j*.519,.832,.841,.011,0xbcb4aa);
    for(const v of [8.552,10.534,12.516]){
      A(47.842,v,.162,1.95,.093,5.021,timber);
      A(47.779,v,.112,.026,.048,5.203,0x877154);
    }
    A(47.772,10.321,1.047,3.469,.087,1.818,0xe8e1cf);
    sign('인바이트 클라이밍',47.703,10.321,F+2.328,2.741,.298,ROT+pi,{bg:null,fg:'#394647'});
    sign('INVITE  CLIMBING',47.697,10.321,F+1.921,2.531,.172,ROT+pi,{bg:null,fg:'#7f5b39'});
    for(let i=0;i<8;i++)A(47.708,9.189+.33*i,1.308,.235,.047,.117,colours[i]);
    for(let j=0;j<2;j++){
      const side=j?1:-1;
      A(38.147,20.85+side*.57,1.225,.352,.85,.074,timber);
      A(38.147,20.85+side*.631,1.293,.244,.723,.131,0xd2b288);
      for(let i=0;i<5;i++)A(37.851+i*.152,20.85+side*.631,1.422,.222,.132,.018,0x896748);
    }
    // Folded mats sit at the base of the central post.
    for(const [s,v,m]of [[37.212,20.664,0xa5bb4d],[37.224,21.436,0xd84b82],[39.06,20.786,0x3e8aab]]){
      A(s,v,.026,.708,.956,.093,m);A(s,v+.318,.117,.061,.876,.018,iron);
    }
    A(43.638,12.257,1.019,.85,4.876,.072,0xe7d9c0);
    A(43.638,11.852,.124,.087,4.637,.786,0x655044);
    sign('INVITE CLIMBING',43.638,11.798,F+.514,3.122,.282,ROT-pi/2,{bg:null,fg:'#f1e8d8'});
    A(44.886,12.27,1.083,.178,.395,.076,steel);
    A(44.886,12.288,1.152,.051,.492,.31,0x21282b);
    A(44.886,12.258,1.183,.012,.446,.255,0x557681);
    for(let i=0;i<4;i++)A(42.315,12.144,1.094+i*.034,.289,.217,.026,i%2?0xdbc85e:0x4977b1);
    for(const s of [42.816,44.593]){
      A(s,12.211,2.594,.021,.019,2.762,steel);
      const [x,z]=P(s,12.211);
      K.cyl({x,z,y:F+2.557,r:.127,h:.278,mat:0x4c5254,solid:false});
      K.cyl({x,z,y:F+2.537,r:.117,h:.019,mat:amber,solid:false});
    }
    for(let i=0;i<15;i++)for(let j=0;j<3;j++){
      const s=24.931+i*.518,y=.091+j*.348;
      A(s,7.737,y,.036,.493,.338,0x80674d);
      A(s,7.89,y+.027,.287,.503,.036,timber);
      if((i+j)%5)for(const k of [-1,1]){
        const [x,z]=P(s+.117*k,7.857);
        const col=colours[(i+2*j)%6];
        K.dome({x,z,y:F+y+.063,rx:.127,rz:.066,ry:.091,mat:col,seg:8,rings:3});
        A(s+.117*k,7.842,y+.061,.27,.122,.026,0x2f3335);
      }
    }
    for(let i=0;i<16;i++)for(let j=0;j<3;j++){
      const v=15.105+i*.527,y=.077+j*.635;
      A(47.342,v,y,.507,.053,.613,(i+j)%3===2?0xc9b091:0xbfa07f);
      A(47.308,v-.193,y+.269,.062,.034,.127,0x4c4d47);
    }
    for(const s of [-1,1])A(45.631+s*.188,19.019,.434,6.239,.118,.051,0xab8768);
    const {grass}=planting(K,6550);
    const [x,z]=P(46.782,10.115);
    K.cyl({x,z,y:F,r:.273,h:.411,mat:0xe3ded2,seg:11,solid:false});
    grass(x,F+.411,z,.469,21);
    sign('원베일리 인바이트 클라이밍',43.489,7.176,F+2.515,4.679,.361,ROT+pi/2,{bg:'#2f393c',fg:'#f5e8c1'});
    person(44.09,13.092,-pi/2,0x32363c,{outfit:'shirt',browse:false});
    person(42.886,11.06,pi/2,0x9d835d,{outfit:'knit'});
    person(30.192,24.507,pi/2+.234,0xdebe5b);
    person(31.914,24.363,pi/2-.359,0x60928d);
    person(28.346,14.532,pi-.114,0xc6aea4);
    person(45.583,18.982,pi,0x7e8e9d,{sit:true,h:1.651,browse:false});
    person(45.57,20.179,pi-.071,0xa89e97,{sit:true,h:1.663,browse:false});
  });
}
