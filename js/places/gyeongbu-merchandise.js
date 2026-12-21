// Merchandise position is relative to the terminal's existing floor frame, in metres.
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';
import {relief} from '../banpo_relief.js';
import {noBrandSections,hallCounters} from '../shopping/gyeongbu-stock.js';

function placeCopies(F, storeName, item, floor, floorY, angle, points, height) {
  const positions=points.map(([u,v,y])=>{
    const [x,z]=F.W(u,v);
    return [x,y,z];
  });
  const [x,,z]=positions[0];
  displayGoods(F.K,{name:storeName+' · '+item.name+' 진열',shape:item.shape,productName:item.name,positions,
    angle,ground:relief(x,z),floor,floorY,height});
}

export function buildGroceryShelves(F,y) {
  const {box,sign,zone,spawn}=F;
  // The main south entrance reaches u4.5. All the fixture bases stay outside
  // that aisle. There is a walkable lane on either side of each gondola.
  const aisleU=[8.2,15.1,22.0], shelfV=24.4, width=4.8;
  noBrandSections.forEach(({stores:[name],items},i)=>{
    const u=aisleU[i], label=name.split(' · ')[1];
    // The lower solid plinth supplies a stable footprint even when details stream out.
    box(u,shelfV,y,width,.86,.16,0x5a554a);
    box(u,shelfV-.20,y+.16,width,.075,1.53,0xd7d4cb,{solid:false});
    for(const du of [-width/2+.035,width/2-.035])
      box(u+du,shelfV-.20,y+.16,.06,.09,1.68,0x686a66,{solid:false});
    const levels=[.33,.79,1.25];
    for(const level of levels){
      box(u,shelfV+.045,y+level-.035,width,.55,.035,0xf3f1e8,{solid:false});
      box(u,shelfV+.327,y+level-.036,width,.015,.04,0xe3b331,{solid:false});
    }
    box(u,shelfV-.20,y+1.72,width,.10,.32,0xe9b836,{solid:false});
    sign(label,u,shelfV-.14,y+1.88,2.7,.27,'+v',{bg:null,fg:'#242421',padding:0,pxPerM:140});
    const bay=(width-.32)/items.length;
    for(const [j,item] of items.entries()){
      const center=u+(j+.5-items.length/2)*bay;
      const large=['nbwatercase','nbtissues'].includes(item.shape);
      const count=large?3:5, spacing=(bay-.12)/count;
      const positions=[];
      for(const level of levels){
        for(let n=0;n<count;n++)
          positions.push([center+(n-(count-1)/2)*spacing,shelfV+.15,y+level+.002]);
      }
      placeCopies(F,name,item,'B1',y,F.face['+v'],positions,.32);
      sign(item.name.replace('노브랜드 ',''),center,shelfV+.34,y+1.21,bay-.04,.085,'+v',
        {bg:'#f4edca',fg:'#242321',padding:.005,pxPerM:200});
    }
    zone(name,'B1','본관 23호 · '+label,u-width/2,shelfV+.48,u+width/2,shelfV+3.48,y,y+2.91,8);
    spawn('노브랜드 '+label,u,shelfV+2.1,y,0,-1);
  });
  const checkoutU=6.45;
  box(checkoutU,36.1,y,2.15,.73,.92,0x504e46);
  box(checkoutU,36.1,y+.92,2.21,.78,.065,0xddc990,{solid:false});
  box(checkoutU+.58,36.13,y+.985,.29,.15,.28,0x303735,{solid:false});
  sign('계산대',checkoutU,36.48,y+.66,1.05,.22,'+v',{bg:'#e9b836',fg:'#28281f'});
  zone('노브랜드','B1','본관 23호 · 계산대',5.13,36.53,8.4,39.16,y,y+2.91,7);
  // Back shelves provide depth without adding to the product streaming volume.
  for(const u of aisleU){
    box(u,13.0,y,width,.90,1.60,0xb7afa0,{side:'gb_shelf'});
    box(u,13.0,y+1.60,width,.94,.07,0xd7caab,{solid:false});
  }
}

export function placeHallSamples(F) {
  // These are the transformed countertop centres used by the existing hall modules.
  // Passing final coordinates keeps the visual stock on the same surface as the till.
  const samples=[
    ['이마트24(1호)',43.54,27,1.054,'+u',[0,1]],
    ['이마트24(4호)',47.34,104,1.054,'+u',[0,1]],
    ['이마트24 2호점',192,19,.952,'+v',[0,1]],
    ['파스쿠찌',43.54,36,1.054,'+u',[0,2]],
    ['아메리칸트레일러',37.33,104,1.054,'+u',[0,3]],
    ['노브랜드 버거',57.09,59.25,1.057,'-u',[0,3]],
    ['던킨',217,20.27,1.039,'+v',[0,1,2]],
  ];
  for(const [name,u,v,top,face,indices] of samples){
    const shop=hallCounters.find(row=>row.floor==='1F'&&row.stores.includes(name));
    for(const [bay,index] of indices.entries()){
      const product=shop.items[index], points=[];
      for(let i=0;i<3;i++){
        const offset=(bay-(indices.length-1)/2)*.67+(i-1)*.18-.12;
        if(name==='노브랜드 버거'&&i!==1) continue;
        points.push(face==='+v'?[u+offset,v,top]:[u,v+offset,top]);
      }
      placeCopies(F,name,product,'1F',0,F.face[face],points,.26);
    }
  }
}
