// The riverside through route (한강남자전거길 with its walking lane) from the 서울웨이브 gangway to the
// park's east end, the raised poplar stretch with its walkable lawn banks, and the river and lawn
// east of the map export (z < -2100). Levels, collision and the route are the earlier reconstruction.
import { jamwonRiverExtension } from '../banpo_dem.js';
export function riverway(K,J){
  const {C,rect,box,sign,slab,zone,spawn,frame,dist,mix,band,strip,elbow,paint,beam,rail,bench,lamp,chair,table,cone,bicycle,cutouts,subtract,park,paths,reserved,lit,posts,LAWN,road,area}=J;
  const popView=[307,-1547],popYaw=152.2*Math.PI/180,popF=[-Math.sin(popYaw),-Math.cos(popYaw)],popLeft=[-Math.cos(popYaw),Math.sin(popYaw)];
  const bendStart=[popView[0]+15*popF[0],popView[1]+15*popF[1]];
  const bend=Array.from({length:11},(_,i)=>{const a=i*2.5/60;return[bendStart[0]+60*Math.sin(a)*popF[0]+60*(1-Math.cos(a))*popLeft[0],bendStart[1]+60*Math.sin(a)*popF[1]+60*(1-Math.cos(a))*popLeft[1],1.065];});
  const promenade=[[289.49,-1501.82],...bend.reverse(),[307,-1547,1.065],[321,-1568],[345,-1570],[365,-1580],[383,-1596],[386,-1616],[403.66,-1649.508],[411,-1658],[447,-1698],[598,-1872],[687,-1967],[791,-2085]];
  const popHeight=p=>p[2]??(p[0]>=365&&p[0]<=411&&p[1]<=-1580&&p[1]>=-1658?1.065:.065);
  function parkWay(pts){for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i],poplar=a[0]>=289&&b[0]<=447&&a[1]<=-1500&&b[1]>=-1699;
    // The shaded poplar stretch is grey asphalt with white paint, unlike the
    // separate brick-red/green lanes below Hannam bridge farther upstream.
    // Lane colours are direct (the Hannam lane hues): a tint over the dark asphalt map rendered near-black.
    const ya=poplar?popHeight(a):.065,yb=poplar?popHeight(b):.065;
    strip(a,b,3,ya,poplar?'jamwon_cycle_light':'jamwon_lane_red',yb);
    if(!poplar)slab(band(a,b,2.4,3),.06,'jamwon_lane_green');
    paths.push([a,b,poplar?16:10]);lit.push([a,b,poplar?1.95:5.4,ya-.02,yb-.02,true]);
    if(poplar){
      const bank=band(a,b,22,-13);cutouts.push(bank);K.groundHole(bank);
      const near=band(a,b,4),far=band(a,b,48);
      K.quad(LAWN,[[near[0][0],ya-.02,near[0][1]],[far[0][0],-1.39,far[0][1]],[far[3][0],-1.39,far[3][1]],[near[3][0],yb-.02,near[3][1]]],[0,1,0]);
      // The drawn river lawn is walkable: thin cross-slope strips follow its twist where the path climbs.
      const top=band(a,b,2.8),nb=Math.max(1,Math.ceil(Math.abs(yb-ya)/.12)),up=1+.6/22;
      for(let k=0;k<nb;k++){const t=(k+.5)/nb,n=mix(top[0],top[3],t),f=mix(far[0],far[3],t),yt=ya+(yb-ya)*t-.02;K.phys.addRamp(...f,...n,Math.hypot(b[0]-a[0],b[1]-a[1])/nb/2,-1.39,-1.39+(yt+1.39)*up,{tag:'jamwon_hangang'});
        // Level ground continues below the raised lawn, as it does below the raised path beside it.
        if(yt>.45){const r=yt/(yt+1.39)+.02,c=mix(near[0],near[3],k/nb),d=mix(near[0],near[3],(k+1)/nb),e=mix(far[0],far[3],k/nb),g=mix(far[0],far[3],(k+1)/nb);K.phys.addSurface([c,mix(c,e,r),mix(d,g,r),d],0,{tag:'jamwon_hangang'});}}
      // The foot of the lawn is closed (level ground or open water lies beyond) and river-side gaps at bends are filled.
      const isPop=(p,q)=>!!p&&!!q&&p[0]>=289&&q[0]<=447&&p[1]<=-1500&&q[1]>=-1699,unit=(p,q)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[(q[0]-p[0])/l,(q[1]-p[1])/l];};
      const joint=(p,q,r)=>{const u=unit(p,q),v=unit(q,r),k=24/(1+u[0]*v[0]+u[1]*v[1]);return{open:u[0]*v[1]-u[1]*v[0]>1e-6,m:[q[0]+(u[1]+v[1])*k,q[1]-(u[0]+v[0])*k]};};
      const foot=(p,q)=>{if(Math.hypot(q[0]-p[0],q[1]-p[1])>.05)K.wall(...p,...q,-1.5,.02,{thick:.12,mat:LAWN});};
      const next=pts[i+1],pj=isPop(pts[i-2],a)?joint(pts[i-2],a,b):null,nj=isPop(b,next)?joint(a,b,next):null;
      foot(pj&&!pj.open?pj.m:far[0],nj&&!nj.open?nj.m:far[3]);if(!pj)foot(far[0],near[0]);if(!nj)foot(far[3],near[3]);
      if(nj&&nj.open){
        const p=far[3],q=band(b,next,48)[0],n2=band(b,next,4)[0],wedge=[near[3],p,q,n2],m=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.2);
        cutouts.push(wedge);K.groundHole(wedge);foot(p,q);
        K.quad(LAWN,[[near[3][0],yb-.02,near[3][1]],[p[0],-1.39,p[1]],[q[0],-1.39,q[1]],[n2[0],yb-.02,n2[1]]],[0,1,0]);
        for(let k=0;k<m;k++){const f=mix(p,q,(k+.5)/m),D=Math.hypot(f[0]-b[0],f[1]-b[1]),u=unit(b,f),h=d=>yb-.02-(yb+1.37)*(d-2)/(D-2);
          K.phys.addRamp(b[0]+u[0]*(D+.6),b[1]+u[1]*(D+.6),b[0]+u[0]*1.4,b[1]+u[1]*1.4,Math.hypot(q[0]-p[0],q[1]-p[1])/m/2+.15,h(D+.6),h(1.4),{tag:'jamwon_hangang'});}
        if(yb>.47){const r=(yb-.02)/(yb+1.37)+.02;K.phys.addSurface([near[3],mix(near[3],p,r),mix(n2,q,r),n2],0,{tag:'jamwon_hangang'});}
        K.phys.addSurface([b.slice(0,2),n2,near[3]],yb,{tag:'jamwon_hangang'});K.hpoly('jamwon_cycle_light',[b.slice(0,2),n2,near[3]],yb);
      }
      const land=band(a,b,20);
      K.quad(LAWN,[[near[1][0],ya-.02,near[1][1]],[near[2][0],yb-.02,near[2][1]],[land[2][0],.02,land[2][1]],[land[1][0],.02,land[1][1]]],[0,1,0]);
      // The landward lawn is walkable too, so nobody drops off the raised path and ends up beneath it.
      for(let k=0;k<nb;k++){const t=(k+.5)/nb,n=mix(top[1],top[2],t),f=mix(land[1],land[2],t),yt=ya+(yb-ya)*t-.02;K.phys.addRamp(...f,...n,Math.hypot(b[0]-a[0],b[1]-a[1])/nb/2,.02,.02+(yt-.02)*8.6/8,{tag:'jamwon_hangang'});}
      // On the level stretch the same outside-corner notch is paved and the white edge line carried round it.
      if(nj&&!nj.open&&yb<=.3){K.hpoly('jamwon_cycle_light',[b.slice(0,2),band(a,b,3)[2],band(b,next,3)[1]],yb);K.quad(0xf3f2e5,band(band(a,b,2.85)[2],band(b,next,2.85)[1],.07).map(p=>[p[0],yb+.015,p[1]]),[0,1,0]);}
      if(nj&&!nj.open&&yb>.3){
        const p=land[2],q=band(b,next,20)[1],n2=band(b,next,4)[1],m=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.2);
        K.quad(LAWN,[[near[2][0],yb-.02,near[2][1]],[n2[0],yb-.02,n2[1]],[q[0],.02,q[1]],[p[0],.02,p[1]]],[0,1,0]);
        // The two straight path pieces leave a corner notch on the outside of the turn: pave it.
        K.phys.addSurface([b.slice(0,2),near[2],n2],yb,{tag:'jamwon_hangang'});K.hpoly('jamwon_cycle_light',[b.slice(0,2),band(a,b,3)[2],band(b,next,3)[1]],yb);
        for(let k=0;k<m;k++){const f=mix(p,q,(k+.5)/m),D=Math.hypot(f[0]-b[0],f[1]-b[1]),u=unit(b,f),h=d=>yb-.02-(yb-.04)*(d-2)/(D-2);
          K.phys.addRamp(b[0]+u[0]*(D+.3),b[1]+u[1]*(D+.3),b[0]+u[0]*1.4,b[1]+u[1]*1.4,Math.hypot(q[0]-p[0],q[1]-p[1])/m/2+.15,h(D+.3),h(1.4),{tag:'jamwon_hangang'});}
      }
    }
    const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    for(let s=2;s<L-2;s+=poplar?5:7){const c=mix(a,b,s/L),d=mix(a,b,Math.min(L,s+2)/L),q=band(c,d,.1);K.quad(poplar?0xf3f2e5:C.yellow,q.map((p,j)=>[p[0],ya+(yb-ya)*(j<2?s:Math.min(L,s+2))/L+.015,p[1]]),[0,1,0]);}
    if(poplar){const e=band(a,b,2.85),pop=(p,q)=>!!p&&!!q&&p[0]>=289&&q[0]<=447&&p[1]<=-1500&&q[1]>=-1699,
      // On the inside of a bend the two pieces overlap: stop each edge line where it meets its neighbour's.
      cut=(p,q,r)=>{if(!pop(p,q)||!pop(q,r))return[0,0];const l=Math.hypot(q[0]-p[0],q[1]-p[1]),m=Math.hypot(r[0]-q[0],r[1]-q[1]),u=[(q[0]-p[0])/l,(q[1]-p[1])/l],v=[(r[0]-q[0])/m,(r[1]-q[1])/m],x=u[0]*v[1]-u[1]*v[0],t=1.425*Math.abs(x)/(1+u[0]*v[0]+u[1]*v[1]);return x>0?[0,t]:[t,0];},
      ca=cut(pts[i-2],a,b),cb=cut(a,b,pts[i+1]);
      [[e[0],e[3]],[e[1],e[2]]].forEach(([c,d],k)=>{const c2=mix(c,d,ca[k]/L),d2=mix(d,c,cb[k]/L),q=band(c2,d2,.07),h=t=>ya+(yb-ya)*t+.015;K.quad(0xf3f2e5,q.map((p,j)=>[p[0],j<2?h(ca[k]/L):h(1-cb[k]/L),p[1]]),[0,1,0]);});}
  }}
  parkWay(promenade);
  J.promenade=promenade;J.popHeight=popHeight;J.parkWay=parkWay;
}
export function riverExtension(K,J){
  const {C,rect,box,sign,slab,zone,spawn,frame,dist,mix,band,strip,elbow,paint,beam,rail,bench,lamp,chair,table,cone,bicycle,cutouts,subtract,park,paths,reserved,lit,posts,LAWN,road,area}=J;
  const parkWay=J.parkWay;
    const water=jamwonRiverExtension;
    const end=water.findIndex(p=>p[1]===-2850);
    const bank=water.slice(0,end+1);
    const bankAt=z=>{
      const i=bank.findIndex(p=>p[1]<=z), a=bank[i-1], b=bank[i];
      return [a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]),z];
    };
    const inland=[[935.67,-2100],[1030,-2180],[1110,-2280],[1230,-2390],[1300,-2440],[1410,-2540],[1500,-2600],[1500,-2850]];
    const extension=[...bank,...inland.slice().reverse()];
    const mouthNorth=bankAt(-2605), mouthSouth=bankAt(-2573);
    const sevenInlet=[mouthNorth,[1394,-2605],[1394,-2573],mouthSouth];
    for(const piece of subtract(extension,sevenInlet))slab(piece,0,{tex:'grass',color:0xb9caa0});
    K.groundHole(sevenInlet);K.hpoly('hanRiver',sevenInlet,-1.4);K.phys.addSurface(sevenInlet,-2.1,{slow:.7,tag:'jamwon_hangang'});
    zone('잠원한강공원 · 한남대교',extension,0,'1F','수변 산책로 · 제4주차장',12);
    // Water extension shares only the z=-2100 seam with city-owned river152336.
    K.groundHole(water);K.hpoly('hanRiver',water,-1.4);K.phys.addSurface(water,-2.1,{slow:.7,tag:'jamwon_hangang'});
    K.hpoly('grass',[[-198.12,-2850],...water.slice(end+1)],0);
    const bankWall=(p,q)=>K.wall(...p,...q,-2.4,0,{mat:{tex:'concrete',color:0xaaa699},thick:.15});
    // A riverside guard like the photo-10 railing stands on top of the bank: the bed is 2.1 m down with no way back up.
    const bankRail=(p,q,y=0)=>{const L=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.ceil(L/3);if(L<.05)return;
      K.wall(...p,...q,y,y+1.18,{mat:0x293938,thick:.055,openings:[{at:L/2,w:L+1,y0:y+.115,y1:y+1.09}]});
      for(let i=0;i<=n;i++){const m=mix(p,q,i/n);beam([m[0],y,m[1]],[m[0],y+1.24,m[1]],.028,0x293938);}
      beam([p[0],y+.62,p[1]],[q[0],y+.62,q[1]],.025,0x293938);};
    for(let i=1;i<bank.length;i++) {
      const p=bank[i-1], q=bank[i];
      if(p[1]>mouthSouth[1] && q[1]<mouthNorth[1]) { bankWall(p,mouthSouth); bankWall(mouthNorth,q); bankRail(p,mouthSouth); bankRail(mouthNorth,q); }
      else { bankWall(p,q); bankRail(p,q); }
    }
    // Collision only: a wader who came in from the city shoreline stops at the far bank and at the map edge.
    for(let i=end;i<water.length-1;i++)K.phys.addWall(...water[i],...water[i+1],-2.4,0,.12,'jamwon_hangang');
    // The inlet quay closes the same way, so a wader meets a wall instead of walking under the lawn.
    bankWall(mouthNorth,sevenInlet[1]);bankWall(sevenInlet[1],sevenInlet[2]);bankWall(sevenInlet[2],mouthSouth);
    // The quay is railed up to the moored shop, whose own deck rail carries the guard round its three water sides
    // (the outside stair on its east deck keeps its own rail, so the guard steps round it).
    bankRail(mouthNorth,sevenInlet[1]);bankRail(sevenInlet[1],sevenInlet[2]);bankRail(sevenInlet[2],[1389.05,-2573]);bankRail([1360.48,-2573],mouthSouth);
    {const deck=[[1360.48,-2573],[1358.43,-2579.16],[1361.43,-2588.16],[1387.43,-2588.16],[1390.43,-2579.16],[1389.05,-2575.02],[1389.05,-2573]];for(let i=1;i<deck.length;i++)rail(deck[i-1],deck[i],.12);}
    // The lanes pass landward of the shop and round the inlet's east end; they used to be painted across the shop and the open water.
    parkWay([[791,-2085],[869,-2165],[989,-2295],[1100,-2394],[1200,-2445],[1385,-2552.2],[1412,-2572.5],[1432,-2597],[1450,-2630],[1464,-2668],[1471,-2707],[1471,-2850]]);
    // The lanes used to stop in mid-lawn here: they run on to the park's north edge in three gentle bends, paved on the outside.
    {const w=[[1432,-2597],[1450,-2630],[1464,-2668],[1471,-2707],[1471,-2850]];for(let i=1;i<w.length-1;i++){elbow(w[i-1],w[i],w[i+1],3,.065,'jamwon_lane_red');const p=band(w[i-1],w[i],2.4,3),q=band(w[i],w[i+1],2.4,3);K.hpoly('jamwon_lane_green',[p[3],p[2],q[1],q[0]],.06);}}
  J.extension=extension;J.eastBank=bank;J.sevenInlet=sevenInlet;J.eastWay=[[791,-2085],[869,-2165],[989,-2295],[1100,-2394],[1200,-2445],[1385,-2552.2],[1412,-2572.5],[1432,-2597],[1450,-2630],[1464,-2668],[1471,-2707],[1471,-2850]];
}
