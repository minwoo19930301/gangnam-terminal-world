// D7 serves the coach apron at street height. Doors in D8 and D9
// are the mouths of inward flights, 1.36 m above the shopping street.
// All door openings and stair widths are shared with the footprint.
// The gate numbers refer to the circulation diagram, not shop IDs.
import {bayFrame,bronze,brushed,gold,blackened,opal} from './_familleCraft.js';
import {familleY as lower} from './famille_grade.js';

const pi=Math.PI, sides=[-1,1];
const frame={color:0x263c38,gloss:.37}, iron={color:0x3d413f,gloss:.41};
const smoked={tex:'glass',color:0xa7bdb6}, brass={color:0xbca476,gloss:.52};
const dark=0x252b2e,stone={tex:'ccPierGranite',color:0xc7c5b7,scale:[.74,.71]};
const lamp={tex:'emit',color:0xffedd2};

function warningTiles(K){
  return K.texture('famille-tactile-sill',168,168,(g,w,h)=>{
    g.fillStyle='#af8341';g.fillRect(0,0,w,h);
    g.fillStyle='#d7a944';g.fillRect(2,2,w-4,h-4);
    for(let r=0;r<4;r++)for(let c=0;c<4;c++){
      const x=c*42+21,y=r*42+21;
      for(const [dy,size,color] of [[3,11,'#9b7334'],[0,11,'#edc05d'],[1,9,'#d7a64d']]){
        g.fillStyle=color;g.beginPath();g.arc(x,y+dy,size,0,pi*2);g.fill();
      }
    }
  },[.302,.302]);
}

function sill(k,s,t,r,width,head,arrival=false){
  const {frameAt,detail}=k;
  const f=frameAt(s,t,r),{box}=f;
  const h=head-.392;
  const front=arrival?.076:.336,back=-.312;
  // A folded head, recessed light, dark motor case and fixed fanlight.
  // Stack the leaves behind both jambs, keeping the usable width.
  box(0,(front+back)/2,h+.066,width+.129,front-back,.087,iron);
  box(0,back+.071,h-.088,width+.09,.174,.169,dark);
  box(0,0,h+.149,width-.09,.047,.249,smoked);
  for(const x of [-.25,0,.25])box(x*width,0,h+.134,.044,.083,.289,brushed);
  if(!arrival)box(0,front-.028,h-.054,width+.296,.131,.165,frame);
  for(const m of sides){
    box(m*width*.5,0,.013,.123,.414,h+.393,iron);
    box(m*(width*.5+.062),back+.037,.011,.226,.159,h+.397,frame);
    if(!arrival)box(m*(width*.5+.052),front-.031,.011,.228,.171,h+.386,frame);
  }
  detail('파미에 · 개방된 유리문과 헤드레일',s,t,width*.57+1.06,()=>{
    box(0,back+.043,h-.1,width-.092,.053,.035,lamp);
    box(0,back-.032,h-.043,.356,.092,.076,blackened);
    box(.077,back-.082,h-.018,.038,.008,.021,0x63936c);
    box(0,-.098,h+.138,width-.105,.057,.031,brass);
    for(const m of sides){
      const a=m*(width*.5-.079);
      const eh=h-.122;
      // Glazed return alongside the outside edge of the stair. Its bottom
      // rail remains level with the upper sill as the stair goes down.
      box(a,-.049,.103,.021,.646,eh-.169,smoked);
      for(const z of [-.382,.27])box(a,z,.046,.038,.037,eh-.015,brushed);
      for(const y of [.084,eh-.05])box(a,-.057,y,.038,.652,.057,brushed);
      box(a,-.059,1.158,.027,.648,.066,brass);
      for(const x of [0,.286]){
        box(a-m*.057,-.212+x,.918,.017,.025,.281,bronze);
        for(const y of [.92,1.177])box(a-m*.028,-.211+x,y,.071,.022,.025,bronze);
      }
      box(a+m*.116,back-.045,.077,.167,.039,.341,brushed);
      box(a+m*.111,back-.048,.511,.026,.029,1.448,brass);
      if(!arrival){
        box(a+m*.127,front+.066,.651,.073,.043,1.736,brass);
        box(a+m*.122,front+.081,.129,.166,.038,.397,iron);
      }
    }
  });
}

function flight(k,s,t,r,width,arrival=false){
  const {frameAt,detail,rod,warn}=k;
  const {box,xyz}=frameAt(s,t,r);
  const u=width*.5;
  // Local positive Z is outward; stair and rail descend on negative Z.
  // The moulded handrail comes from the common staircase profile.
  for(const m of sides){
    for(const i of [0,1,2]){
      const z=-1.2*i, y=lower*.5*i;
      box(m*u,z,y,.058,.055,.968,iron);
      box(m*u,z,y+.013,.105,.122,.095,brushed);
    }
    for(const h of [.31,.749]){
      rod(xyz(m*u,0,h),xyz(m*u,-2.4,h+lower),.034,bronze);
    }
  }
  detail('파미에 · 참 경고석과 난간 하부등',s,t,u+3.16,()=>{
    for(const m of sides){
      for(let i=0;i<8;i++){
        const z=-.15-i*.3,y=i*lower/8;
        box(m*(u-.014),z,y+.01,.088,.297,.131,stone);
        if(i===1||i===4||i===7)box(m*(u-.063),z,y+.045,.015,.166,.043,opal);
        box(m*u,z,y+.079,.028,.024,.768,iron);
      }
      for(const h of [.143,.821]){
        rod(xyz(m*u,0,h),xyz(m*u,-2.4,h+lower),.019,gold);
      }
      box(m*u,-2.411,lower+.91,.093,.091,.082,brass);
    }
    box(0,-2.715,lower+.042,width-.167,.302,.008,warn);
    if(arrival)box(0,.276,.009,width-.176,.302,.007,warn);
    else box(0,-.09,.009,width-.187,.129,.013,brushed);
  });
}


// Both sides face travellers. The title is a single two-sided sign
// in a pendant bronze frame, so the return face is readable as well.
function gate(k,id,s,t,r,h,w){
  const {frameAt,detail}=k;
  const {box,sign}=frameAt(s,t,r);
  const top=h+.315;
  box(0,0,h-.285,w,.141,.57,frame);
  box(0,0,top-.039,w+.163,.241,.073,bronze);
  box(0,0,h-.322,w+.109,.199,.052,bronze);
  box(0,0,h-.329,w-.173,.106,.009,opal);
  for(const m of sides){
    const x=m*w*.371;
    box(x,0,top+.022,.042,.044,4.669-top,bronze);
    box(x,0,4.586,.147,.149,.113,iron);
    box(m*w*.5,0,h-.271,.034,.196,.551,brass);
  }
  sign('파미에스테이션   '+id+' GATE',0,0,h,w-.291,.362,'#fff2d9',
    {offset:.076,twoSided:true,pxPerM:152});
  detail('파미에 '+id+'게이트 · 매달림틀',s,t,w*.65,()=>{
    for(const m of sides){
      const x=m*w*.371;
      box(x,0,top+.057,.085,.084,.097,brass);
      box(x,0,4.526,.078,.088,.071,brass);
      for(const y of [h-.229,h+.229])box(0,m*.074,y,w-.091,.011,.014,gold);
      box(m*(w*.5-.053),0,h-.236,.016,.158,.472,gold);
    }
  });
}

export function stationThresholds(K,{P,R,RECT,southOpenings,arrivalOpenings,sE9,arrivalS,rod}){
  const frameAt=(s,t,r)=>bayFrame(K,...P(s,t),0,R+r);
  const detail=(name,s,t,b,build)=>K.detail({name,floor:'1F',
    poly:RECT(s-b,t-b,s+b,t+b),y0:lower,y1:4.72},build);
  const k={frameAt,detail,rod,warn:warningTiles(K)};
  const southNormal=-Math.atan(sE9(1)-sE9(0));
  const apronNormal=pi-Math.atan(arrivalS(1)-arrivalS(0));
  for(const [t,w] of southOpenings){
    const s=sE9(t);
    sill(k,s,t,southNormal,w,3.2);
    flight(k,s,t,0,w);
  }
  sill(k,186,-98.6,-pi*.5-.0125,4,3.0);
  flight(k,186,-98.6,-pi*.5,4);
  for(const [t,w] of arrivalOpenings){
    sill(k,arrivalS(t),t,apronNormal,w,3,true);
    flight(k,169.88,t===-29?-28.7:t,pi,4.56,true);
  }
  // Gate 2 retains its masonry arch and upper sign facing the coach
  // apron. Its lower return faces the retail court.
  const g=frameAt(171.442,-28.7,0);
  g.box(0,-.03,3.465,4.792,.136,.467,frame);
  g.sign('2 GATE   ·   호남선 하차장',0,.047,3.697,4.436,.35,'#fff0d1');
  for(const y of [3.495,3.913])g.box(0,.049,y,4.754,.013,.018,brass);
  // Gate 4 marks the long transverse arcade. 5 is at the head of
  // the western steps. 6 and 7 turn the corner along the upper walk;
  // neither claims a false opening through the coach-side retaining wall.
  gate(k,4,193.58,-54,0,2.111,3.419);
  gate(k,5,186,-95.71,-pi*.5,2.127,3.279);
  gate(k,6,178,-86,0,2.233,3.224);
  gate(k,7,170.23,-70,pi*.5,3.098,2.651);
}

