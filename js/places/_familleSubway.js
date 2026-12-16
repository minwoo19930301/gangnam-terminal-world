import {FA, FB, upperPoint as P} from './_familleUpperPlan.js';

// One opening shared by the 1F paving and the two B1 ceiling finishes.
// The long edges follow the gallery, slightly skew to the station hall.
const top=24.6, foot=39.6, centre=16.7, width=2.7, half=width/2;
const span=(a,b)=>[P(a,centre-half),P(b,centre-half),P(b,centre+half),P(a,centre+half)];
export const familleSubwayWell=span(top,foot);

export function buildFamilleSubway(K) {
  const {B1}=K.LEVELS, rotY=Math.atan2(FB,FA);
  const box=(u,v,y,w,d,h,mat)=>{
    const [x,z]=P(u,v);
    K.box({x,z,y,w,d,h,rotY,mat,solid:false});
  };
  const trim=0x49463d, lining={tex:'tile',color:0xeeeada,gloss:.3};
  K.groundHole(familleSubwayWell);
  K.stairs(...P(top,centre),...P(foot,centre),{
    ya:0,yb:B1,w:width,mat:{tex:'concrete',color:0xd5cfc3},nosing:0x625e56,
    railMat:'metal',railWalls:false,
  });

  // Full-height sides enclose the stair block from the concourse below.
  // The low parapets and their caps continue around the far end on 1F.
  for(const side of [-1,1]){
    const v=centre+side*(half+.075);
    K.wall(...P(top,v),...P(foot,v),B1,1.04,{mat:lining,thick:.16});
    box((top+foot)/2,v,1.04,foot-top,.19,.065,trim);
    box(top+.1,v,1.1,.085,.085,1.64,trim);
    for(let u=top+3;u<foot;u+=2.5){
      const y=B1*(u-top)/(foot-top)+1.58;
      box(u,centre+side*(half-.024),y,.78,.052,.105,trim);
      box(u,centre+side*(half-.052),y+.024,.71,.01,.057,{tex:'emit',color:0xffefcb});
    }
  }
  K.wall(...P(top-.08,centre-half),...P(top-.08,centre+half),B1,-.15,{mat:lining,thick:.16});
  K.wall(...P(foot,centre-half),...P(foot,centre+half),B1+2.82,1.04,{mat:lining,thick:.16});
  box(foot,centre,1.04,.19,width,.065,trim);

  const board=(u,y,down,up)=>{
    const [x,z]=P(u,centre);
    box(u,centre,y-.25,.12,width+.22,.5,trim);
    const panel={x,z,y,w:width+.13,h:.42,fg:'#ffffff',offset:.065};
    K.sign(down,{...panel,rotY:rotY+Math.PI/2,bg:'#66762b'});
    K.sign(up,{...panel,rotY:rotY-Math.PI/2,bg:'#33483e'});
  };
  board(top+.1,2.56,'↓  고속터미널역 ⑦','↑  파미에스테이션');
  board(foot+.04,B1+2.57,'7호선 타는 곳  →','↑  파미에스테이션 1층');

  const warning=K.texture('famille-stair-dots',64,64,(g,w,h)=>{
    g.fillStyle='#e1b239';g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++)for(let j=0;j<4;j++){
      g.fillStyle='#aa8326';g.beginPath();g.arc(8+16*i,8+16*j,4,0,2*Math.PI);g.fill();
      g.fillStyle='#f4ce63';g.beginPath();g.arc(7+16*i,7+16*j,3,0,2*Math.PI);g.fill();
    }
  },[.3,.3]);
  for(const [u,y] of [[top-.45,0],[foot+.45,B1]])box(u,centre,y,.3,2.4,.012,warning);

  // Include the 1F landing at the hall doorway. Below the midpoint the
  // station's own B1 zone takes over.
  K.zone({name:'파미에스테이션',floor:'1F',sub:'지하철 7호선 연결 계단',
    poly:span(22,foot),y0:B1/2+.3,y1:1.1,priority:21,streetAccess:false});
}
