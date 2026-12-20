// B1 meals share the meshes in the shopping preview. Accessories are batched
// per dining room and have no physics of their own. All dimensions in metres.
import {displayGoods} from '../../assets/models/shopping-goods/counter.js';

const dishes = {
  '키쿠카와':['eelrice'], '슈퍼스타':['pasta','salad'], '타치바나':['noodles'],
  '키보 아츠아츠':['cutlet'], '미도한우함박':['steak'], '혼':['hotpot'],
  '자주한상':['seaweedsoup','noodles'], '김수사':['sushi'], '미가훠궈':['hotpot'],
  '아이스크림 소사이어티':['gelatocup'], '파이브가이즈':['burger'], '치폴레':['taco','salad'],
};

export function tableService(K, name, floorY, ground) {
  const stock = [], meals = new Map();
  function setting([x,z], y, yaw, index) {
    const c=Math.cos(yaw), s=Math.sin(yaw);
    const at=(u,v,h)=>[x+c*u+s*v,y+h,z-s*u+c*v];
    function box(u,v,h,w,d,dy,mat,angle=0) {
      const [x,y,z]=at(u,v,h);
      K.box({x,y,z,w,d,h:dy,mat,rotY:yaw+angle,solid:false});
    }
    const disc=(u,v,h,r,dy,mat)=>stock.push([...at(u,v,h),r,dy,mat]);
    const food=(shape,u,v,h,scale)=>{
      const key=shape+'/'+yaw;
      if(!meals.has(key))meals.set(key,{shape,angle:yaw,positions:[],scale:[scale,scale,scale]});
      meals.get(key).positions.push(at(u,v,h));
    };
    if(name==='%아라비카') {
      food(index%2?'icedlatte':'americano',0,0,0,1.1);
      return;
    }
    const options=dishes[name], main=options[index%options.length];
    const burger=main==='burger', quick=burger||name==='치폴레';
    const dessert=main==='gelatocup', bar=name==='슈퍼스타';
    const lacquer=name==='키보 아츠아츠'||main==='eelrice';
    const ink=0x302420, ivory=0xfff4dc, red=0xc63028, jade=0x709547;
    // A washed linen mat or printed paper inside the high lip of a serving tray.
    box(0,0,0,.51,.397,.016,quick?0x453e39:lacquer?0x932825:ink);
    box(0,0,.016,.483,.369,.003,quick?ivory:lacquer?0xd25439:index%2?0xb68a5d:0xd8b889);
    if(quick) {
      const colour=burger?red:0xa53e24;
      for(let i=0;i<7;i++)box(-.214+.068*i,-.169,.019,.037,.018,.001,colour);
      // Paper cup, sleeve, lid, straw and a pot of dipping sauce.
      disc(.174,-.097,.019,.047,.156,ivory);
      disc(.174,-.097,.056,.048,.067,colour);
      disc(.174,-.097,.175,.054,.014,ivory);
      disc(.174,-.097,.189,.005,.097,red);
      disc(.175,.105,.019,.043,.037,ivory);
      disc(.175,.105,.056,.038,.001,burger?red:jade);
      if(burger) {
        box(-.122,.007,.019,.193,.189,.005,0xd7cabb,.10);
        food('burger',-.125,.007,.024,1.3);
        disc(.038,-.034,.019,.054,.092,red);
        disc(.038,-.034,.103,.055,.008,ivory);
        for(let i=0;i<12;i++){
          const a=i*2.4,r=.012+i*.0029;
          box(.038+Math.cos(a)*r,-.034+Math.sin(a)*r,.111,.013,.014,.026+(i*13%7)*.007,
            i%3?0xf5b043:0xffda72,a);
        }
        for(let i=0;i<4;i++)box(.02+i*.017,.091,.019+i*.002,.011,.096,.012,0xffbd4a,.2*i);
      } else food(main,-.062,0,.019,1.12);
      return;
    }
    if(dessert) {
      box(0,0,.019,.356,.179,.012,ivory);
      food(main,-.08,0,.031,1.3);
      disc(.08,0,.031,.053,.042,ink);
      disc(.08,0,.073,.038,.029,0xc59451);
      food('icecream',.08,0,.102,1.18);
      return;
    }
    if(main==='sushi') {
      food('sushi',-.058,.062,.019,1.3);
      food('tunanigiri',-.058,-.066,.019,1.3);
    } else food(main,-.056,-.017,.019,['cutlet','steak','hotpot','pasta'].includes(main)?1.1:1.27);
    // Ochre broth, green tea and small porcelain sides alongside the main.
    disc(.164,-.105,.019,.045,.119,bar?0xc17842:index%2?0xb0c4af:ivory);
    disc(.164,-.105,.138,.039,.002,bar?0xfab84b:0x765330);
    disc(.164,.045,.019,.059,.052,main==='sushi'?ink:ivory);
    disc(.164,.045,.071,.051,.002,main==='sushi'?0x4d2515:0xd58b42);
    for(let j=0;j<3;j++)disc(.14+j*.018,.033+j%2*.021,.073,.012,.01,j%2?jade:ivory);
    box(-.088,.16,.019,.033,.042,.011,ink);
    for(const v of [.153,.168])box(-.012,v,.03,.237,.008,.007,bar?0xddd8d1:0x5b301d);
  }
  function finish() {
    K.stockCylinders(name+' · 음료와 곁들임',stock);
    for(const batch of meals.values()) {
      // Long counters can span several shopfronts. Keep each group within
      // reach from either end so plates do not disappear at the last seat.
      for(let start=0;start<batch.positions.length;){
        const [x,,z]=batch.positions[start];
        let end=start+1;
        while(end<batch.positions.length && Math.hypot(batch.positions[end][0]-x,batch.positions[end][2]-z)<8)end++;
        displayGoods(K,{...batch,name:name+' · 식사',floor:'B1',floorY,ground:ground(x,z),
          bothSides:true,positions:batch.positions.slice(start,end),height:.36});
        start=end;
      }
    }
  }
  return {setting,finish};
}
