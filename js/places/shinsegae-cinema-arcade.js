// The public model provides the arches, reveals and side windows. Make
// the moulding follow the same elliptical radii and 48 edges as its GLB.
// Across from the ticket lobby, finish the existing diagonal arcade wall
// from plan (744,889) to (678,950). Keep both ends of the corridor clear.
import {point as p,angle} from '../../assets/models/megabox-central/layout.js';

const brass=0xb39a6b,bronze=0x705948,ivory=0xefdfc7;
const dark=0x322e2b,light={tex:'emit',color:0xffeace};
const pi=Math.PI;

// Etched brass and stone frieze. Its pattern and the new fixtures are
// an architectural interpretation, not a reconstruction of any advert.
function inlay(K){
  return K.texture('ssg-cinema-arcade-inlay',640,320,(g,w,h)=>{
    const rnd=K.rand(1348);
    const grad=g.createLinearGradient(0,0,w,h*.42);
    for(const [at,c]of [[0,'#675345'],[.17,'#51443c'],[.48,'#886e54'],[.74,'#514036'],[1,'#765846']])
      grad.addColorStop(at,c);
    g.fillStyle=grad;g.fillRect(0,0,w,h);
    for(let j=0;j<6;j++){
      const a=56+j*107;
      for(let i=0;i<6;i++){
        const radius=47-i*5;
        const y=104+i*4;
        g.beginPath();g.moveTo(a-radius,h);g.lineTo(a-radius,y);
        g.arc(a,y,radius,pi,2*pi);g.lineTo(a+radius,h);
        g.lineWidth=i===0?4:1;
        g.strokeStyle=i%2?'#a7865a':'#f2cd8b';g.stroke();
      }
    }
    for(let i=0;i<9;i++){
      g.beginPath();
      for(let j=0;j<161;j++){
        const x=j*4,t=x/w;
        const y=234+i*6+33*Math.sin((t+.006*i)*pi*2.8)-i*5*Math.cos(t*pi*.8);
        if(j===0)g.moveTo(x,y);else g.lineTo(x,y);
      }
      g.lineTo(w,h);g.lineTo(0,h);g.closePath();
      g.strokeStyle=i%3?'#bd945b':'#e5cba2';
      g.fillStyle=i%4?'#604d40':'#745c42';
      g.fill();g.lineWidth=1.9;g.stroke();
    }
    for(let i=0;i<2804;i++){
      g.fillStyle=i%2?'rgba(255,246,211,.11)':'rgba(53,29,15,.112)';
      g.fillRect(w*rnd(),h*rnd(),rnd()*21+.9,.784);
    }
  });
}
function finishes(K,F){
  const box=(u,v,y,w,d,h,mat,r=0)=>{
    const [x,z]=p(u,v);
    K.box({x,z,y:F+y,w,h,d,rotY:angle+r,mat,solid:false});
  };
  const point=(u,v,h)=>{
    const [x,z]=p(u,v);
    return [x,F+h,z];
  };
  const toward=[Math.sin(angle),0,Math.cos(angle)];
  const normal=toward.map(v=>-v);
  // Brushed metal lips over the existing dark metal and glass. Never
  // draw a new pane through the central opening or the two light boxes.
  for(const [u,r,h]of [[0,1.82,1.34],[-4.24,1.08,.98],[4.24,1.08,.98]]){
    const edge=(i,t)=>{
      const a=i*pi/48;
      return point(u+(r+t)*Math.cos(a),.073,2.52+(h+t)*Math.sin(a));
    };
    for(let i=0;i<48;i++){
      K.quad(i<19?0x8e7045:brass,[edge(i,.012),edge(i,.026),edge(i+1,.026),edge(i+1,.012)],toward);
      if(i%6===0)K.quad(bronze,[edge(i,.026),edge(i,.062),edge(i+.101,.062),edge(i+.101,.026)],toward);
    }
    for(const s of [-1,1]){
      box(u+s*(r+.017),.126,.038,.013,.012,2.363,brass);
      box(u+s*(r+.075),.029,.159,.019,.097,2.227,bronze);
    }
    box(u,.146,2.414,2*r+.124,.016,.018,brass);
    box(u,.143,2.507,2*r+.102,.014,.012,light);
  }
  for(const side of [-1,1]){
    for(const [u,w]of [[2.484,1.177],[5.718,.614]]){
      box(side*u,.014,.021,w,.164,.162,0x4c4845);
      box(side*u,.024,.179,w,.163,.029,brass);
      box(side*u,.031,2.386,w,.144,.051,0xa68c69);
      box(side*u,.073,2.438,w,.081,.023,ivory);
      for(let i=-2;i<=2;i++){
        const x=side*(u+.107*i);
        box(x,-.007,.223,.059,.128,2.144,i%2?0xcdbba5:0xe4d3bb);
        box(x-.026,.062,.229,.01,.017,2.129,0xf1dec4);
      }
    }
    for(const x of [3.296,5.192])box(side*x,.029,.119,.026,.143,2.276,brass);
    box(side*4.24,.018,.061,2.142,.195,.088,dark);
    box(side*4.24,.063,.149,2.152,.117,.019,brass);
    box(side*4.24,.061,2.261,2.131,.104,.023,bronze);
  }
  for(const z of [.587,3.394]){
    box(0,z,.016,12.08,.13,.007,0x8f7968);
    box(0,z,.023,12.08,.021,.006,0xc6b695);
  }
  box(0,.272,.016,3.586,.52,.014,0x493f35);
  for(let i=0;i<12;i++)box(0,.051+i*.04,.03,3.496,.021,.004,i%3?0x796b59:0x67533d);
  for(const z of [.612,3.283]){
    box(0,z,4.279,12.31,.172,.154,0xb8a58c);
    box(0,z,4.243,12.31,.139,.038,dark);
    box(0,z,4.232,12.258,.081,.013,light);
    for(let j=-4;j<=4;j++)box(1.364*j,z,4.216,.024,.149,.07,brass);
  }
  for(const u of [-5.44,-2.72,0,2.72,5.44]){
    box(u,1.944,4.352,1.786,.374,.056,0xb8aa96);
    for(let j=-3;j<=3;j++)box(u,1.944+j*.04,4.34,1.706,.021,.014,0x695c4d);
    for(const z of [.981,2.956]){
      const [x,t]=p(u,z);
      K.cyl({x,z:t,y:F+4.309,h:.093,r:.112,seg:14,mat:bronze,solid:false});
      K.cyl({x,z:t,y:F+4.297,h:.018,r:.092,seg:14,mat:light,solid:false});
    }
  }
  const back=u=>3.95-.00189*u;
  for(let i=-6;i<=6;i++){
    const x=i*.977,z=back(x);
    for(const [y,h]of [[.204,1.146],[1.361,1.473],[2.845,1.345]])
      box(x,z-.069,y,.967,.027,h,[0xcbb59c,0xd2bea6,0xd5c0a8,0xcdbca8][(i+6)%4],.00189);
  }
  for(const [base,h,c]of [[.019,.137,0x51463c],[.156,.038,brass],[2.827,.016,brass],[4.127,.036,bronze]])
    box(0,back(0)-.106,base,12.72,.057,h,c,.00189);
  for(const u of [-5.721,-2.013,2.013,5.721]){
    const z=back(u);
    box(u,z-.119,.214,.14,.103,3.894,bronze);
    box(u,z-.181,.271,.052,.038,3.728,brass);
    box(u,z-.22,1.334,.121,.061,.881,light);
    for(const y of [1.307,2.207])box(u,z-.208,y,.169,.102,.054,dark);
  }
  const mat=inlay(K);
  for(const u of [-3.873,3.873]){
    const z=back(u);
    box(u,z-.118,.801,2.771,.058,1.596,dark);
    box(u,z-.155,.831,2.71,.026,1.54,brass);
    box(u,z-.176,.864,2.645,.027,1.473,0x302c28);
    const edge=(x,y)=>point(u+x,z-.198,y);
    K.quad(mat,[edge(1.275,.911),edge(-1.275,.911),edge(-1.275,2.293),edge(1.275,2.293)],normal);
    box(u,z-.181,2.424,2.803,.184,.058,bronze);
    box(u,z-.227,2.407,2.757,.082,.017,light);
  }
  box(0,3.801,1.047,3.443,.084,1.182,0x584636);
  box(0,3.741,1.087,3.372,.054,1.102,brass);
  box(0,3.703,1.103,3.329,.023,1.071,0x39352f);
  box(0,3.674,1.241,.016,.027,.571,brass);
  const sign=(s,x,h,w,t,fg)=>{
    const [a,b]=p(x,3.673);
    K.sign(s,{x:a,z:b,y:F+h,w,h:t,rotY:angle+pi,fg,bg:null,pxPerM:207});
  };
  sign('B1     FAMILLE   STREET',0,1.938,1.288,.098,'#e5c381');
  sign('←   영풍문고',.864,1.61,1.234,.186,'#fff5df');
  sign('원형 광장',.765,1.36,.653,.094,'#dfd3bf');
  sign('신세계 마켓   →',-.852,1.61,1.282,.183,'#fff5df');
  sign('러쉬',-.757,1.36,.371,.094,'#dfd3bf');
}

export function exteriorArcade(K,F){
  const poly=[p(-6.45,-.27),p(6.45,-.27),p(6.45,4.031),p(-6.45,4.031)];
  K.detail({name:'메가박스 · 아치와 광장 방향 안내',floor:'B1',poly,y0:F,y1:F+4.445,
    sharedWith:'centralcity'},()=>K.withSharedShell('centralcity',()=>finishes(K,F)));
}
