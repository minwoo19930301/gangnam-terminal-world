// Western dining street, operator's plan numbers 13–18 and 28.
// Terminal coordinates only at the threshold. Each room has its own joinery
// frame, with X across the frontage and negative Z into the shop.
import {bayFrame,bronze,gold,blackened,walnut,opal,finishes,galleryGlazing,contact} from './_familleCraft.js';
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {familleY} from './famille_grade.js';
import {buddhaBelly,dailyGarden} from './_famillePlazaThai.js';
import {ettore,sugarSkull,chai} from './_famillePlazaKitchens.js';
import {grocery,bassett} from './_famillePlazaStores.js';

const darkOak={tex:'wood',color:0x604631,scale:[1.6,1.8]};
const pavers=(color,scale=.76)=>({tex:'tile',color,scale:[scale,scale],gloss:.35});
const slate=pavers(0x645d56,.88);
const cool={tex:'emit',color:0xe8f5ff};
const plans={
  13:[ettore,1.76,0xb76a4f,0xf4dcba,0xead6b6,walnut,3.39],
  14:[grocery,2.31,0xb7b4ad,0xe0dfd9,pavers(0xe7e4d9),blackened,3.11],
  15:[chai,1.57,0x51413b,0x704331,slate,bronze,3.33],
  16:[bassett,1.88,0x534b45,0x4b4440,pavers(0x958c80),blackened,3.42],
  17:[dailyGarden,1.66,0xeacbb0,0xfff5df,pavers(0xf3e3cb),{tex:'wood',color:0xbf6540},3.15],
  18:[sugarSkull,1.59,0x984832,0x52423b,pavers(0xb77f5b),darkOak,3.48],
  28:[buddhaBelly,1.95,'ccHallBrick',darkOak,pavers(0x504e4d,.65),blackened,3.26]
};

export function buildPlazaRoom(K,{P,R,RECT,beam,ground},{id,name,s0,t0,s1,t1,face}){
  if(!Object.hasOwn(plans,id))return false;
  const [furnish,opening,wall,ceiling,paving,frame,H]=plans[id];
  const W=face==='W'?s1-s0:t1-t0,D=face==='W'?t1-t0:s1-s0;
  const S=face==='W'?(s0+s1)/2:face==='S'?s1:s0,T=face==='W'?t0:(t0+t1)/2;
  const angle=R+(face==='W'?-Math.PI/2:face==='N'?Math.PI:0);
  const [x,z]=P(S,T),f=bayFrame(K,x,z,0,angle);
  const {box,disk,at}=f;
  const middle=id===13?4.60-W/2:0;
  const fore=middle-opening/2,aft=middle+opening/2;
  const glass=galleryGlazing(K),finish=finishes(K);
  const poly=RECT(s0,t0,s1,t1);
  const orient=(x,z,turn=0,y=0)=>{
    const p=at(x,z);
    return bayFrame(K,p.x,p.z,y,angle+turn);
  };
  const arrival=at(middle,-.746);
  K.zone({name,floor:'1F',sub:'파미에스테이션',poly,y0:0,y1:4.58,priority:9,
    mapArrival:{x:arrival.x,z:arrival.z,y:familleY,yaw:angle}});
  const staff=(x,z,shirt,turn=0,options={})=>{
    const p=at(x,z);
    K.person(p.x,.026,p.z,{rotY:angle+turn,shirt,pants:0x373937,...options});
  };
  // Keep the prompt in front of the register even while food models stream in.
  const sale=(x,z,goods)=>{
    const q=at(x,z);
    K.interact({shop:name,floor:'1F',x:q.x,z:q.z,y:.026,r:1.31,
      label:name+(id===14?' 계산대':' 직원에게 메뉴 문의')});
    for(const [label,shape,u,v,h=.97,turn=0] of goods){
      const p=at(u,v);
      displayGoods(K,{name:name+' · '+label,shape,productName:label,angle:angle+turn,
        ground:ground(p.x,p.z),positions:[[p.x,h,p.z]],height:.35,bothSides:true});
    }
  };
  const detail=(_label,draw)=>K.detail({name:name+' · '+_label,floor:'1F',poly,y0:0,y1:H+.14},draw);
  const k={K,f,W,D,H,detail,angle,opening,middle,glass,frame,beam,rod:beam,orient,staff,sale,...finish};
  // The shell remains solid when seen across the gallery. Deep fascia, sill
  // and glass are split at the opening rather than placing a pane over it.
  box(0,-D/2,.011,W-.056,D-.05,.013,id===13?finish.limestone:paving);
  box(0,-D/2,H,W-.045,D-.025,.136,ceiling);
  box(0,-D+.065,.021,W,.13,H+.143,wall,true);
  const end=id===28?3.44:6.127;
  for(const m of [-1,1]){
    box(m*(W/2-.065),-D/2,.019,.13,D-.137,H+.16,wall,true);
    box(m*(W/2-.125),-D/2,.022,.041,D-.18,.092,frame);
  }
  for(const [a,b] of [[-W/2+.12,fore],[aft,W/2-.12]]){
    const w=b-a,u=(a+b)/2;
    if(w<=.01)continue;
    if(w<.35){box(u,-.095,.02,w,.15,2.604,wall,true);continue;}
    box(u,-.131,.026,w,.048,2.583,glass,true);
    box(u,-.099,.016,w,.168,.127,frame);
    box(u,-.118,2.298,w,.114,.059,frame);
    const n=Math.ceil(w/1.05);
    for(let j=1;j<n;j++)box(a+w*j/n,-.099,.072,.044,.109,2.494,frame);
  }
  for(const u of [-W/2+.09,W/2-.09])box(u,-.074,.02,.18,.182,end-.02,wall,true);
  for(const u of [fore,aft])box(u,-.085,.019,.079,.158,2.65,frame,true);
  box(middle,-.089,2.35,opening,.159,.103,frame);
  box(middle,-.128,2.45,opening,.027,.182,glass);
  box(0,-.081,2.58,W,.196,end-2.58,wall);
  box(0,-.09,2.546,W,.219,.058,frame);
  box(middle,-.032,.022,opening,.304,.009,bronze);
  if(id!==28){
    // Infilled spandrel below the upper gallery. The street-side stack
    // starts above a stone belt, with soldier course and drip at the top.
    box(0,-.019,3.61,W,.163,end-3.61,'ccFamBuffBrick');
    box(0,.008,3.51,W,.225,.13,0xe7d6bc);
    box(0,.044,3.648,W,.198,.052,0xd5c6ad);
    box(0,-.013,5.934,W,.232,.17,0xe1d3ba);
    box(0,.058,5.92,W,.109,.031,bronze);
  }
  K.detail({floor:'1F',name:name+' · 실내와 전면',poly,y0:0,y1:6.12},()=>{
    for(const m of [-1,1]){
      box(m*(W/2-.17),-D/2,H-.096,.082,D-.27,.116,frame);
      if(id!==28)box(m*(W/2-.092),.028,3.654,.183,.213,2.235,'ccFamBuffBrick');
    }
    if(id!==28)for(let n=1;n<=Math.floor(W/.232);n++){
      const p=-W/2+.114+(n-1)*.232;
      box(p,.052,5.761,.195,.148,.151,n%3===0?0xb48b6e:0xc09a7c);
    }
    for(const [u,m] of [[fore,-1],[aft,1]]){
      if((m<0?fore+W/2:W/2-aft)<.5)continue;
      // Track-mounted leaves parked on the shop side of each display.
      const w=Math.min(opening*.47,(m<0?fore+W/2:W/2-aft)-.208);
      const x=u+m*w/2;
      for(const y of [.082,2.307])box(x,-.233,y,w,.044,.047,frame);
      for(const v of [u,u+m*w])box(v,-.234,.09,.04,.041,2.254,frame);
      box(x,-.235,.119,w-.044,.019,2.182,glass);
      box(u+m*.117,-.187,.805,.03,.035,.529,gold);
      for(const y of [.834,1.285])box(u+m*.117,-.214,y,.044,.099,.029,gold);
    }
    for(const m of [-1,1])for(let v=.514;v<D-.26;v+=1.47){
      disk(m*(W/2-.417),-v,H-.047,.092,.056,blackened,12);
      disk(m*(W/2-.417),-v,H-.055,.066,.016,id===14||id===17?cool:opal,12);
    }
    contact(K,f,middle,-.19,opening+.1,.82,.035);
  });
  furnish(k);
  return true;
}

