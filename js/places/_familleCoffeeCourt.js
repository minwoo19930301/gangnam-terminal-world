import {bayFrame,bronze,brushed,blackened,opal,walnut,brickArch,cafeSetting,
  planter,contact,cafeCup,bagel} from './_familleCraft.js';

// FOURB's plaza elevation. The portrait screen splits a serving window and
// a dining arch, both directly below the public bridge at the clock. The
// wider bar and its working register turn into the existing western bay.
export function coffeeCourt(K,{x,z,y,y2,beam,finish}) {
  const yTop=y2-y-.3;
  for(const side of [-1,1]){
    const bay=bayFrame(K,x+side*2.914,z+.048,y,Math.PI);
    brickArch(K,bay,{span:2.244,spring:2.61,crown:3.035,top:3.824,depth:.48,rim:.196,pier:.243});
    // A recessed black cove above the soldier course and an opal wash
    // pick up the warm edge of the slab at the landing.
    bay.box(0,0,3.914,2.748,.49,.14,blackened);
    bay.box(0,.23,4.012,2.636,.052,.045,opal);
    bay.box(0,0,4.054,2.728,.424,yTop-4.052,finish.limestone);
    for(const u of [-1.22,-.41,.41,1.22])bay.box(u,.218,4.16,.018,.018,yTop-4.2,trim);
    for(const [h,t,mat] of [[4.215,.057,bronze],[5.613,.073,bronze],[5.74,.065,opal]])
      bay.box(0,.226,h,2.732,.141,t,mat);
    for(const u of [-.721,.721]){
      bay.box(u,.193,2.714,.011,.011,.221,blackened);
      bay.disk(u,-.327,3.21,.102,.043,opal,12);
    }
    bay.box(0,.178,2.721,1.578,.035,.037,bronze);
    if(side>0){
      const counter=bay;
      counter.sign('F O U R B',0,.212,2.508,1.748,.407);
      counter.box(0,-.378,0,2.198,.829,.968,finish.reeds,true);
      counter.box(0,-.378,.967,2.226,.874,.058,finish.limestone);
      counter.box(0,-1.79,0,2.294,.354,2.85,finish.reeds,true);
      for(const h of [.97,1.408,1.893,2.361]){
        counter.box(0,-1.529,h,2.246,.241,.056,bronze);
        counter.box(0,-1.418,h+.053,2.147,.022,.013,opal);
        for(let k=0;k<5;k++){
          const u=(k-2)*.396;
          counter.box(u,-1.556,h+.056,.186,.169,.217,[0xd5a268,0x794832,0xead2ba][k%3]);
          counter.box(u,-1.467,h+.109,.136,.012,.085,0xe8dbc5);
        }
      }
      counter.box(-.34,-.287,1.028,1.136,.457,.042,walnut);
      for(const u of [-.901,.206])for(const v of [-.066,-.508])
        counter.box(u,v,1.033,.016,.016,.443,brushed);
      counter.box(-.34,-.282,1.467,1.141,.48,.025,'glass');
      counter.face('glass',-.34,-.055,1.069,1.12,.401);
      for(let i=0;i<4;i++)bagel(K,counter,-.739+i*.263,-.244,1.069,.104,i%2?0xd49548:0x9d5829);
      for(const u of [.41,.615])cafeCup(counter,u,-.114,1.027,true);
      const p=counter.at(.174,-1.092);
      K.person(p.x,y,p.z,{rotY:Math.PI,shirt:0x484938});
    } else {
      bay.sign('4B',0,.212,2.51,.55,.34,'#eb7142');
      for(const u of [-1,1])bay.box(u*1.063,.163,.173,.059,.123,2.444,bronze);
      // The arched opening stays clear from the plaza into the seating bay.
      contact(K,bay,0,0,2.543,2.175,.081);
    }
    for(const u of [-1.19,1.19])contact(K,bay,u,0,.964,.906,.079);
  }
  const rear=bayFrame(K,x,z+.31,y);
  rear.box(0,0,.035,3.154,.132,3.995,finish.reeds);
  rear.box(0,.037,3.918,3.155,.167,.109,bronze);
  rear.box(0,.108,3.866,3.019,.027,.034,opal);
  rear.box(0,.036,0,3.22,.176,.192,bronze);
  rear.sign('FOURB',0,.093,2.417,1.772,.398);
  rear.sign('포비 강남점',0,.094,1.9,1.387,.198);
  // Four warm lamps are tied back to the concrete bearing wall.
  for(const side of [-1,1]){
    rear.box(side*1.333,.151,1.673,.07,.134,1.073,bronze);
    rear.box(side*1.333,.226,1.793,.064,.052,.824,opal);
    for(const n of [0,1]){
      const u=side*(2.19+n*1.247);
      rear.disk(u,.644,3.18,.014,yTop-3.18,bronze,8);
      rear.disk(u,.644,3.119,.123,.14,blackened);
      rear.disk(u,.644,3.103,.096,.018,opal);
    }
  }
  // Gallery seating sits beyond the two comb plates, leaving a continuous
  // cross aisle from the basement arrival to the lift.
  for(const [dx,dz,angle,occupied] of [[-2.72,6.32,.38,0x5b3e38],[2.64,6.48,-.27],
    [2.62,10.41,.188,0x273545],[-2.551,10.4,-.25],[-8.279,6.78,1.55],
    [-8.42,9.796,1.21,0xb7aa99],[9.741,1.11,-.42,0x4f5f5e],[10.95,4.76,.14],
    [9.65,8.097,1.48,0x664b42],[8.21,11.31,.02,0x5f606a]]){
    cafeSetting(K,{x:x+dx,z:z+dz,y,rot:angle,cushion:0x91523b,occupant:occupied,round:dx<7});
  }
  for(const [dx,dz,scale] of [[-1.862,-.874,.887],[1.75,-.81,1.14],
    [1.226,-1.087,.587],[-7.319,11.059,1.216],[8.184,6.693,.76],[5.104,11.62,.899]]){
    planter(K,x+dx,z+dz,y,beam,scale,0xa78a62);
  }
}
const trim={color:0xbba789,gloss:.27};

