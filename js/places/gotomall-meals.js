// Light table settings for the two B1 food courts. Batch per streamed dining room.
// The much closer order counters use the same GLBs as the shop and inventory.
export function diningTrays(K, point, floor, rotY, room) {
  const round = [], grains = [], garnish = [];
  function serve(u,v,kind,top=.77) {
    const height = floor + top;
    const cylinder = (du,dv,dy,r,h,color) => {
      const [x,z] = point(u+du,v+dv);
      round.push([x,height+dy,z,r,h,color]);
    };
    const box = (du,dv,dy,w,d,h,mat) => {
      const [x,z] = point(u+du,v+dv);
      K.box({x,z,y:height+dy,w,d,h,mat,rotY,solid:false,skip:['bottom']});
    };
    const topping = (list,du,dv,dy,color) => {
      const [x,z]=point(u+du,v+dv);
      list.push([x,height+dy,z,color]);
    };
    const cup = (du,dv,cafe) => {
      cylinder(du,dv,.012,.039,.105,cafe?0x926744:0xd9e5e0);
      cylinder(du,dv,.116,.041,.006,0xf3f4ea);
      cylinder(du,dv,.122,.035,.003,cafe?0x432617:0x9bbec2);
      if (cafe) {
        cylinder(du,dv,.055,.041,.041,0xe3bb6c);
        cylinder(du+.009,dv,.124,.0035,.082,0x272329);
      }
    };
    if (kind==='cafe') {
      cylinder(0,0,0,.17,.013,0x815132);
      cup(-.087,.055,true);
      cup(.083,-.061,true);
      for (const x of [-.046,-.01]) cylinder(x,-.063,.013,.027,.014,0xd09856);
      return;
    }
    box(0,0,0,.49,.336,.014,0x674738);
    box(0,0,.014,.468,.313,.004,0xd8c9af);
    for (const dv of [.121,.136]) box(0,dv,.018,.224,.006,.006,0xc8c6be);
    cup(.165,-.075,false);
    cylinder(.16,.054,.018,.054,.027,0xf9eee3);
    for (let i=0;i<4;i++) box(.142+i*.012,.044+i%2*.015,.045,.014,.036,.011,0xcf4827);
    const x=-.058;
    if (kind==='gimbap') {
      box(x,0,.018,.276,.182,.014,0xeee9da);
      for (let i=0;i<8;i++) {
        const a=x+(i%4-1.5)*.061, b=i<4?-.038:.035;
        cylinder(a,b,.032,.028,.032,0x27352d);
        cylinder(a,b,.064,.024,.003,0xf5f1da);
        cylinder(a-.006,b,.067,.01,.002,0xe7b639);
        cylinder(a+.008,b,.067,.007,.002,0x65934a);
      }
      return;
    }
    const red = kind==='tteokbokki';
    cylinder(x,0,.018,.089,.026,0x344242);
    cylinder(x,0,.044,.112,.045,0x263337);
    cylinder(x,0,.089,.116,.008,0xe9e4d6);
    cylinder(x,0,.097,.107,.003,red?0xbd351d:0xd4924d);
    for (let i=0;i<11;i++) {
      const a=i*2.4, r=Math.sqrt(i)*.026;
      topping(grains,x+Math.cos(a)*r,Math.sin(a)*r,.105,
        red ? (i%2?0xf07e39:0xfcb45a) : [0xf8e6bd,0x67904e,0xe36a27,0x885232][i%4]);
    }
    if (!red) {
      cylinder(x,0,.116,.047,.01,0xfaf7db);
      cylinder(x,0,.126,.024,.013,0xf4ac29);
    }
    for (let i=0;i<6;i++) topping(garnish,x+.056*Math.cos(i),.055*Math.sin(i),.121,0x589949);
  }
  function finish() {
    K.stockCylinders(room+' · 그릇과 음료',round);
    K.stockEllipsoids(room+' · 떡과 고명',{rx:.014,ry:.012,rz:.028,seg:7,rings:4},grains);
    K.stockEllipsoids(room+' · 대파',{rx:.008,ry:.004,rz:.006,seg:5,rings:3},garnish);
  }
  return {serve,finish};
}
