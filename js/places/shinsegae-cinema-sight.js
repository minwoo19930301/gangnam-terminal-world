// Each hall has a single opening in a continuous opaque front wall.
// Before touching an expensive batch, check whether it can appear through
// that opening. A room seen from the doorway still draws its full contents.
import {apron,door,halls,height,point,local,stairBack,entryHead,roomHead} from './shinsegae-cinema-plan.js';
import {point as lobby} from '../../assets/models/megabox-central/layout.js';
const plane=.04;
const latency=1.542; // the current kit refreshes after 1.5 m of eye travel

function panels(h){
  const {w,d,p,aperture:[a,b]}=h;
  return [[p(0,plane),p(a,plane)],[p(b,plane),p(w,plane)],
    [p(plane,.078),p(plane,d-.078)],[p(w-plane,.078),p(w-plane,d-.078)],
    [p(0,d-plane),p(w,d-plane)]];
}
export function registerWalls(K,F,h){
  const eyes={eyeMin:F+.09,eyeMax:F+height-.083,wholePlaceOnly:true};
  const eyePoly=h.rect(-.32,-1.922,h.w+.32,h.d+.32);
  for(const [a,b]of panels(h)){
    K.occludingWall({a,b,eyePoly,y0:F+.016,y1:F+height-.016,...eyes});
  }
  const [lo,hi]=h.aperture;
  K.occludingWall({a:h.p(lo,plane),b:h.p(hi,plane),eyePoly,y0:F+2.338,y1:F+height-.016,...eyes});
}

// Restrict to opaque, floor-to-ceiling wall cores. A sight line need not
// stop at the public ticket counter or at the open mezzanine balustrade.
const boundary=apron.map(p=>point(...p));
const exterior=[1,2,3,4,6,7,12,13].map(i=>[boundary[i],boundary[(i+1)%boundary.length]]);
exterior.push([lobby(-6.08,-5),lobby(door[0],-5)],[lobby(door[1],-5),lobby(6.08,-5)]);
for(const side of [-6.08,6.08])exterior.push([lobby(side,-5),lobby(side,0)]);
// A sight line through both portals is bounded by the four lines
// connecting their jambs. The whole aperture pair is dark only if all
// four cross the solid stair back and both lintels are below its top.
function stairScreensBoth(h){
  const {x:left,end:right,z,top}=stairBack;
  if(top<Math.max(entryHead,roomHead))return false;
  for(const u of h.aperture)for(const w of door){
    const [a,b]=local(...h.p(u,plane)),[x,y]=local(...lobby(w,-5));
    if(!(b<z&&z<y))return false;
    const crossing=a+(x-a)*(z-b)/(y-b);
    if(crossing<left+.04||crossing>right-.04)return false;
  }
  return true;
}
const projections=new Map();
function masks(h){
  if(projections.has(h))return projections.get(h);
  const all=[...exterior,...halls.filter(room=>room!==h).flatMap(panels)];
  if(stairScreensBoth(h))all.push([lobby(-6.08,-5),lobby(6.08,-5)]);
  const lo=h.aperture[0]-.016,hi=h.aperture[1]+.016;
  const tests=[];
  for(const [A,B]of all){
    const [x,y]=h.uv(...A),[q,r]=h.uv(...B);
    if(Math.min(y,r)>=plane)continue;
    const dx=q-x,dy=r-y,n=Math.hypot(dx,dy);
    const l=dx*(plane-y)-dy*(lo-x),m=dx*(plane-y)-dy*(hi-x);
    if(Math.sign(l)!==Math.sign(m)||Math.min(Math.abs(l),Math.abs(m))<.006*n)continue;
    // dist(eye, wall) and the four lines from the two jambs through the
    // wall ends must all be clear by more than an entire cull interval.
    const sign=Math.sign(l);
    const lines=[];
    for(const jamb of [lo,hi])for(const [a,b]of [[x,y],[q,r]]){
      const dl=a-jamb,dv=b-plane,len=Math.hypot(dl,dv);
      lines.push([dl/len,dv/len,jamb]);
    }
    tests.push({x,y,nx:-dy/n*sign,ny:dx/n*sign,lines});
  }
  projections.set(h,tests);
  return tests;
}
function hiddenBy(s,u,v){
  if((u-s.x)*s.nx+(v-s.y)*s.ny>=-latency)return false;
  for(let k=0;k<4;k+=2){
    const [a,b,j]=s.lines[k],[c,d]=s.lines[k+1];
    const m=a*(v-plane)-b*(u-j),n=c*(v-plane)-d*(u-j);
    if(m*n>=0||Math.min(Math.abs(m),Math.abs(n))<latency)return false;
  }
  return true;
}
export function throughDoor(h,u,v,near){
  const [a,b]=h.aperture;
  // Horizontal projection of the full seated block, expanded by the
  // maximum eye motion between two visibility updates.
  const L=Math.max(.013,near-plane),w=(h.w-a)/L,k=b/L;
  if(u<a+w*(v-plane)-latency*Math.hypot(w,1))return false;
  if(u>b-k*(v-plane)+latency*Math.hypot(k,1))return false;
  return true;
}
// Two straight-through doors can see each other only when both mouths
// face into the open half-plane of the other front wall. A point more
// than a refresh distance inside such a closed room cannot leave it
// before the next visibility update.
function facesInward(a,b){
  return b.aperture.every(u=>a.uv(...b.p(u,plane))[1]>=plane-1e-5);
}
const separated=new Map(halls.map(h=>[h,halls.filter(other=>other!==h&&
  (facesInward(h,other)||facesInward(other,h)))]));
export function roomVisible(h,x,z,near=.057){
  const [u,v]=h.uv(x,z);
  if(v>h.d+.057)return false;
  if(v>=0)return u>=-.075&&u<=h.w+.075;
  if(!throughDoor(h,u,v,near))return false;
  for(const other of separated.get(h)){
    const [q,r]=other.uv(x,z);
    if(q>.079&&q<other.w-.079&&r>latency+.085&&r<other.d-.079)return false;
  }
  for(const wall of masks(h))if(hiddenBy(wall,u,v))return false;
  return true;
}
