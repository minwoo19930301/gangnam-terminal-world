// Use the published B1 outline rather than the above-ground tower clip.
// Positive x runs toward the bookshop along the long outer guide edge.
// Local z runs from that edge back toward the market. The scanned plan has
// slight shear, so orthogonal seating is fitted inside its actual perimeter.
import {cafeAislePoint} from './sweet-park-plan.js';
import {point as lobby} from '../../assets/models/megabox-central/layout.js';
import {charts,places} from './shinsegae-cinema-seats.js';
const A=cafeAislePoint(903,1154),B=cafeAislePoint(902,1154);
const distance=Math.hypot(B[0]-A[0],B[1]-A[1]);
const c=(B[0]-A[0])/distance,s=(A[1]-B[1])/distance;
export const point=(x,z)=>[A[0]+x*c+z*s,A[1]-x*s+z*c];
export const local=(x,z)=>[(x-A[0])*c-(z-A[1])*s,(x-A[0])*s+(z-A[1])*c];
export const angle=Math.atan2(s,c);
const back=x=>local(...lobby(x,-5));
export const height=4.445;
export const door=[3.427,5.008];
export const counterEnd=back(door[1]);
export const counterStart=back(-6.08);
export const mezzanine=2.344;
export const entryHead=2.261,roomHead=2.328;
export const stairBack={x:23.226,end:25.26,z:22.723,top:mezzanine-.007};
export const apron=[
  [.12,16.33],[24.211,16.33],[24.211,17.794],[25.31,18.192],[25.31,23.407],
  counterEnd,counterStart,[16.837,31.65],[16.837,27.593],[19.632,27.593],
  [19.632,18.34],[1.762,18.34],[1.762,37.209],[.12,37.209]
];
// All five rooms and the passage share one opaque ceiling plane. Follow
// their union exactly, up to the diagonal edge of the original lobby.
export const ceiling=[[.12,.346],[24.211,.346],...apron.slice(2,8),
  [16.837,37.209],[.12,37.209]].map(p=>point(...p));
const pi=Math.PI;
// Number, origin, rotation, width, depth, aisle, front seat, pitch and riser.
// Only row counts and seat positions have chart evidence. Orientation,
// room dimensions, acoustic finishes and the connecting passages are inferred.
const schedule=[
  [101,24.211,16.33,pi,6.763,15.984,.984,3.8,1.123,.184],
  [102,1.762,37.209,pi/2,9.616,15.075,.961,2.406,.877,.139],
  [103,1.762,27.593,pi/2,9.253,17.87,1.021,2.729,.922,.122],
  [104,8.786,16.33,pi,8.666,15.984,.973,2.64,.932,.135],
  [105,17.448,16.33,pi,8.662,15.984,.973,3.398,1.097,.155]
];
export const halls=schedule.map(([number,x,z,turn,w,d,gap,front,pitch,rise])=>{
  const chart=charts.find(c=>c.number===number),layout=places(chart,w,gap);
  const [a,b]=[Math.round(Math.cos(turn)),Math.round(Math.sin(turn))];
  const p=(u,v)=>point(x+a*u+b*v,z-b*u+a*v);
  const uv=(wx,wz)=>{
    const [rx,rz]=local(wx,wz);
    return [(rx-x)*a-(rz-z)*b,(rx-x)*b+(rz-z)*a];
  };
  const rect=(u,v,q,t)=>[p(u,v),p(q,v),p(q,t),p(u,t)];
  const yaw=angle+turn,poly=rect(0,0,w,d);
  const at=i=>front+i*pitch,step=i=>.028+i*rise;
  const count=layout.rows.length;
  for(const [i,r]of layout.rows.entries())r.index=i;
  const bottom=i=>i===0?0:at(i)-pitch*.5;
  const limit=i=>i===count-1?d:at(i)+pitch*.5;
  const aperture=[.239,1.642];
  return {number,name:'부티크 '+number+'호',layout,count,at,step,bottom,limit,p,rect,uv,
    w,d,pitch,front,rise,gap,poly,yaw,aperture};
});
