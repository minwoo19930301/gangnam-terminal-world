import {terraceFinish,gardenGuard,gardenFlight,gardenCanopy,terraceDetails} from './_familleGardenStair.js';
import {gardenRooms} from './_familleGardenRooms.js';
import {teaWindow} from './_familleShopView.js';
import {gardenWalkway} from './_familleGardenWalk.js';
import {buildPersonalServices} from './_familleGardenServices.js';
import { upperRestaurant } from './famille_upper_dining.js';

// The facilities open onto the garden level. Visitors can also descend inside the
// Starbucks drum and turn left along the shops, then rejoin the dining corridor.
// Store names follow the operator's 2F plan. The terrace widths are perspective fits.
export function buildGardenGallery(K, kit) {
  const {P,RECT,lzone,y,west:k}=kit;
  const top=9.6,tile=terraceFinish(K),stone=0xbeb4a3;
  // These nodes are the actual adjoining OSM wall segment, shared at both levels.
  const west=[-41.52,198.77], east=[-36.47,201.55];
  const apron=(s,t0,t1)=>[P(s,t0),west,east,P(s,t1)];
  const lower=apron(202.60,19,22.69);
  const upper=apron(206.55,19,22.69);
  const deck=(poly,level)=>K.slab(poly,level,{mat:tile,under:0xd3cbbb,thick:.20,edge:stone});
  // Split adjoining faces so no slab cuts through the central atrium or a flight.
  deck(lower,y);
  deck(RECT(202.60,22.69,210.25,38.45),y);
  deck(upper,top);
  deck(RECT(206.55,22.69,210.25,26.2),top);
  const stairCorner=P(210.25,22.69);
  // The terrace alongside the stairs meets the angled edge of the round floor.
  // Both decks end exactly on the OSM facade, without extending into its void.
  // The entire upper approach is open to the sky apart from the terminal eave.
  // Leave s=202.60..206.10 clear at the 2F link from EBT and Bean Brothers.
  for(const [a,b,h] of [
    [P(202.60,19),west,y],[stairCorner,east,y],[stairCorner,P(210.25,26.2),y],
    [P(210.25,36.35),P(210.25,38.45),y],
    [P(210.25,38.45),P(206.10,38.45),y],[P(202.6,38.45),P(202.6,37.1),y],
    [P(206.55,19),west,top],[stairCorner,east,top],[stairCorner,P(210.25,26.2),top],
    [P(206.55,19),P(206.55,26.2),top],
  ])gardenGuard(k,a,b,h);
  gardenFlight(k,tile);
  for(const [poly,level,label] of [[lower,y,'파미에스테이션 정원'],[upper,top,'스타벅스 정원 테라스'],
    [RECT(202.60,22.69,210.25,38.45),y,'파미에스테이션 정원'],
    [RECT(206.55,22.69,210.25,26.2),top,'스타벅스 정원 테라스']]){
    K.zone({place:'famille',name:label,floor:level===y?'2F':'3F',poly,y0:level-.16,y1:level+3.6,priority:10});
  }
  K.zone({place:'famille',name:'파미에스테이션 정원 계단',floor:'2F',poly:RECT(206.55,26.2,210.25,36.35),
    y0:y-.1,y1:top+.1,priority:8});
  gardenCanopy(k);
  terraceDetails(k);
  gardenRooms(kit.west);
  const shopFront=184.75, shopBack=181.35;
  const tea=teaWindow(K,shopFront,19.925);
  upperRestaurant(tea.kit,kit,{name:'담꽃',brand:'담장 옆에 국화꽃  CCOT',face:'S',s0:shopBack,s1:shopFront,t0:16.55,t1:23.3,
    wall:0x49473f,floor:0x8e745c,sign:0x393b34,ink:'#f2e6ca',y,level:'2F'});
  buildPersonalServices(kit.west,tea.visibleFrom);
  // An unbroken floor in the turnover was previously lost in the blank space
  // between the two restaurant rows. Flanking materials lead to Katsu 8.
  const runner={tex:'tile',color:0xcdbfa8};
  const passage=(s0,t0,s1,t1,paved=true)=>{
    if(paved)K.hpoly(runner,RECT(s0,t0,s1,t1),y+.017,true);
    lzone(s0,t0,s1,t1,{place:'famille',name:'파미에스테이션 2층 산책로',floor:'2F',y0:y-.06,y1:8.5,priority:10});
  };
  passage(187.78,22.1,195.761,26.5);
  passage(195.761,22.1,202.575,24.592);
  passage(185.10,-16.0,187.78,26.5);
  passage(176.55,-16.0,185.10,-13.04);
  passage(176.28,-34.0,178.35,-16.0,false); // Paving continues around the two corners in westSpine.
  gardenWalkway(kit.west);
}
