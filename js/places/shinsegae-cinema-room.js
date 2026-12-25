// A single open door per auditorium. Easy-to-see parts of the door and
// signage remain in the corridor batch. Upholstery is streamed per room.
import {stampCrests} from './shinsegae-cinema-seats.js';
import {height,roomHead} from './shinsegae-cinema-plan.js';
import {roomVisible,registerWalls} from './shinsegae-cinema-sight.js';
const pi=Math.PI,black=0x191919,cream={tex:'emit',color:0xffdb9d};
function furnishings(K,F,h){
  const {w,d,p,yaw,layout,at,step,bottom}=h;
  const box=(u,v,y,width,depth,rise,mat)=>{
    const [x,z]=p(u,v);
    K.box({x,z,y:F+y,w:width,h:rise,d:depth,rotY:yaw,mat,solid:false});
  };
  const label=(s,u,v,y,width,high,rot=0,fg='#ffe3b3')=>{
    const [x,z]=p(u,v);
    K.sign(s,{x,z,y:F+y,w:width,h:high,rotY:yaw+rot,bg:null,fg,offset:.003});
  };

  // Housed screen. Only a silver surface during the admission interval.
  const left=1.798,right=w-.398,mid=(left+right)/2,span=right-left;
  const high=Math.min(3.047,span/1.864),base=.872+(3.047-high)*.39;
  box(mid,.141,base-.135,span+.217,.124,high+.26,black);
  const silver=K.texture('ssg-cinema-silver',384,216,(g,w,t)=>{
    const glow=g.createRadialGradient(w*.47,t*.541,0,w*.5,t*.481,w*.58);
    glow.addColorStop(0,'#dfdfdc');glow.addColorStop(.76,'#c9c9c6');glow.addColorStop(1,'#bcbcb9');
    g.fillStyle=glow;g.fillRect(0,0,w,t);
    g.fillStyle='rgba(255,255,255,.022)';
    for(let j=1;j<t;j+=2)g.fillRect(0,j,w,1);
  });
  const corner=(u,y)=>{const [x,z]=p(u,.217);return [x,F+y,z];};
  box(mid,.208,base,span,.016,high,0xbcbcb9);
  K.quad(silver,[corner(left,base),corner(right,base),corner(right,base+high),corner(left,base+high)],
    [Math.sin(yaw),0,Math.cos(yaw)]);
  for(const y of [base-.077,base+high+.035])box(mid,.204,y,span+.14,.035,.041,0x3a3938);
  for(let n=0;n<Math.floor(span/.115);n++){
    box(left+.049+n*.115,.139,.03,.098,.096+(n%3)*.016,base-.171,n%2?0x262424:0x211f1f);
  }
  label('나가는 곳    EXIT',.94,.088,2.552,.915,.162,0,'#b1e2be');
  // Absorber tiles with recessed joints, low wall lights and suspended
  // speakers mounted between the wall ribs.
  const panels=Math.round((d-.184)/1.48),pitch=(d-.184)/panels;
  for(const side of [-1,1]){
    const x=dist=>side<0?dist:w-dist;
    for(let i=0;i<panels;i++){
      const v=.092+pitch*(i+.5);
      box(x(.113),v,.031,.064,pitch-.023,4.335,'ssg-cinema-acoustic');
      box(x(.153),v,2.533,.018,pitch-.041,.046,0x222224);
      if(i%3===1){
        box(x(.221),v,3.319,.178,.389,.609,0x161718);
        box(x(.315),v,3.352,.019,.35,.555,'ssg-cinema-acoustic');
      }
    }
    for(const row of layout.rows){
      const i=row.index,y=step(i);
      box(x(.119),at(i),y,.076,h.pitch,.164,black);
      if(i%2===0){
        box(x(.159),at(i),y+.093,.018,.261,.037,cream);
        // Narrow vertical brass register against the side wall. Keep the
        // face behind the outermost arm and clear of short rows.
        box(x(.151),at(i),y+1.346,.018,.243,.211,black);
        label(row.letter,x(.165),at(i),y+1.456,.144,.137,side<0?pi/2:-pi/2);
      }
    }
  }
  for(let n=0;n<8;n++){
    const u=.14+(w-.28)*(n+.5)/8;
    box(u,d-.112,.069,(w-.28)/8-.026,.064,4.274,'ssg-cinema-acoustic');
  }
  box(w*.5,d-.159,3.476,.953,.087,.424,black);
  box(w*.5,d-.211,3.514,.868,.021,.346,0x444345);
  box(w*.5,d-.231,3.559,.605,.024,.246,0x1c2021);
  for(let i=1;i<8;i++){
    const v=i*d/8;
    box(w*.5,v,4.349,w-.25,.076,.095,0x202021);
    for(const u of [w*.21,w*.79]){
      box(u,v,4.284,.265,.243,.065,black);
      box(u,v,4.271,.177,.152,.015,i%3===2?0x83786b:cream);
    }
    if(i%3===0){
      box(w*.5,v+.424,4.376,1.067,.415,.052,black);
      for(let j=-3;j<=3;j++)box(w*.5,v+.424+j*.051,4.365,.993,.028,.014,0x514f4b);
    }
  }

  for(const row of layout.rows){
    const i=row.index,y=step(i),v=bottom(i);
    for(const u of layout.lanes){
      if(i>0){
        box(u,v+.024,y+.005,h.gap-.109,.045,.011,0x70583c);
        for(const side of [-1,1])box(u+side*.241,v-.019,y-.049,h.gap*.324,.012,.018,cream);
        label(row.letter,u,v-.026,y-.084,.104,.051,pi);
      }
    }
  }
}

function seating(K,F,h,chairs){
  const {layout,at,p,yaw,count,step}=h;
  chairs(K,h.name,layout,layout.rows,(u,i)=>{
    const [x,z]=p(u,at(i));
    return [x,F+step(i)+.008,z];
  },yaw);
  stampCrests(K,h,F);
  for(const row of layout.rows){
    const i=row.index,y=step(i);
    // Pairs and single visitors during seating. Reserve the aisle at the
    // front and leave the quieter last rows available to the player.
    if(i>0&&i<count-1&&(i+h.number)%3===0){
      let j=(h.number*11+i*7)%(row.seats.length-1);
      const two=(i+h.number)%2===0&&row.seats[j+1].x-row.seats[j].x<layout.seat+.043;
      for(let k=0;k<=(two?1:0);k++){
        const [x,z]=p(row.seats[j+k].x,at(i)+.057);
        K.person(x,F+y+.018,z,{rotY:yaw+pi+.027*(k?1:-1),sit:true,
          h:1.611+.026*((i+j+k)%7),outfit:['knit','blouse','suit','stripe'][(j+k+i)%4]});
      }
    }
  }
}

export function auditorium(K,F,h,chairs){
  const {p,rect,w,d,poly,at,step,bottom,limit,layout}=h;
  const [a,b]=h.aperture;
  const opaque={thick:.077,mat:0x262626};
  K.wall(...p(0,.04),...p(w,.04),F,F+height,{...opaque,
    openings:[{at:(a+b)*.5,w:b-a,y0:F,y1:F+roomHead}]});
  for(const u of [.04,w-.04])K.wall(...p(u,.078),...p(u,d-.078),F,F+height,opaque);
  K.wall(...p(0,d-.04),...p(w,d-.04),F,F+height,opaque);
  K.hpoly(0x282829,poly,F+height,false);
  K.phys.addCeiling(poly,F+height);
  registerWalls(K,F,h);
  K.zone({name:'메가박스 센트럴 · '+h.name,sub:'더 부티크 · '+layout.rows.reduce((sum,r)=>sum+r.seats.length,0)+'석',
    floor:'B1',y0:F-.1,y1:F+height,priority:12,poly});
  for(const row of layout.rows){
    const i=row.index,v=bottom(i),y=F+step(i);
    const strip=rect(0,v,w,limit(i));
    // Overlap the hidden support by four millimetres. After rotation two
    // mathematically identical row boundaries can otherwise miss a foot.
    K.phys.addSurface(rect(0,v-.004,w,limit(i)+.004),y);
    K.hpoly('ssg-cinema-carpet',strip,y+.006,true,null,h.yaw);
    if(i>0)K.wall(...p(.04,v),...p(w-.04,v),y-h.rise,y+.006,{thick:.015,solid:false,mat:0x302d28});
    // Only the occupied blocks obstruct movement. Short rows must not
    // acquire invisible seats in the gaps at either side of a stair.
    let start=0;
    for(let n=0;n<row.seats.length;n++){
      const last=row.seats[n],next=row.seats[n+1];
      if(next&&next.x-last.x<layout.seat+.158)continue;
      const half=layout.seat*.5+.048;
      K.phys.addPolyWalls(rect(row.seats[start].x-half,at(i)-.39,last.x+half,at(i)+.393),y,y+1.13,.009,'shinsegae');
      start=n+1;
    }
  }
  const detail={floor:'B1',poly,y0:F,y1:F+height,sharedWith:'centralcity'};
  K.detail({...detail,name:h.name+' · 영사막과 흡음판',
    visibleFrom:(x,y,z)=>roomVisible(h,x,z)},()=>K.withSharedShell('centralcity',()=>furnishings(K,F,h)));
  // The front seats start several metres beyond the door. Cull their
  // batch only after the entire block has passed behind an opaque jamb.
  K.detail({...detail,name:h.name+' · 계단식 좌석',
    visibleFrom:(x,y,z)=>roomVisible(h,x,z,h.front-.689)},()=>K.withSharedShell('centralcity',()=>seating(K,F,h,chairs)));
}
