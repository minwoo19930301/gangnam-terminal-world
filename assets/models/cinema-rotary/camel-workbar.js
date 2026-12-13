import {cafePoint,rotation} from './layout.js';

export function camelWorkbar(K,y){
  const poly=[[.0,-.58],[2.94,-.58],[2.94,-2.19],[.0,-2.19]].map(q=>cafePoint(...q));
  K.detail({name:'카멜커피 · 주문대와 에스프레소 작업대',floor:'B1',poly,y0:y+.72,y1:y+2.04},()=>{
    const black=0x222524,metal={color:0x9ca5a3,gloss:.77},chrome={color:0xcbd0cc,gloss:.88};
    const wood={tex:'wood',color:0xac7239},paper=0xe4dcc9,white=0xf3eee4;
    const box=(s,t,h,w,d,ht,mat,angle=0)=>{
      const [x,z]=cafePoint(s,t);
      K.box({x,z,y:y+h,w,d,h:ht,rotY:rotation+angle,mat,solid:false});
    };
    const cup=(s,t,h,r,w,ht,mat,cap=true)=>{
      const [x,z]=cafePoint(s,t);
      if(r===w){
        K.cyl({x,z,y:y+h,r,h:ht,mat,seg:12,solid:false,caps:cap});
        return;
      }
      const point=(a,radius,height)=>[x+Math.cos(a)*radius,height,z+Math.sin(a)*radius];
      const deck=[];
      for(let n=0;n<12;n++){
        const a=n*Math.PI/6,b=a+Math.PI/6,mid=(a+b)/2;
        const hi=point(a,w,y+h+ht);
        K.quad(mat,[point(b,r,y+h),point(a,r,y+h),hi,point(b,w,y+h+ht)],[Math.cos(mid),0,Math.sin(mid)]);
        deck.push([hi[0],hi[2]]);
      }
      if(cap)K.hpoly(mat,deck,y+h+ht);
    };
    // The 2025 bar photo separates the black checkout counter from a
    // second work surface behind it. Neither protrudes into the public aisle.
    box(1.49,-1.973,0,2.55,.400,.915,0x3a3d3a);
    box(1.49,-1.965,.915,2.57,.421,.054,0x252424);
    for(const s of [.94,1.59,2.21]){
      box(s,-1.762,.12,.013,.018,.73,0x202221);
      box(s-.23,-1.745,.70,.14,.026,.024,metal);
    }
    // Stainless two-group machine, cup rails and black counter grinder.
    box(1.28,-1.963,.975,.97,.356,.435,black);
    box(1.28,-1.808,1.248,.92,.062,.117,chrome);
    box(1.28,-1.758,1.007,.91,.141,.041,metal);
    for(let n=0;n<13;n++)box(.87+.066*n,-1.754,1.049,.021,.109,.004,0x2a2a29);
    for(const s of [1.06,1.50]){
      cup(s,-1.788,1.135,.056,.056,.060,chrome);
      box(s,-1.737,1.146,.032,.072,.024,black,-.28);
      cup(s+.02,-1.747,1.052,.034,.045,.057,white);
    }
    for(const s of [.94,1.16,1.38,1.60]){
      for(const t of [-2.041,-1.921])cup(s,t,1.410,.039,.046,.051,white);
      box(s,-1.770,1.292,.035,.010,.022,{tex:'emit',color:0x8ba7bd});
    }
    const gx=2.19,gz=-1.949;
    box(gx,gz,.969,.272,.253,.028,black);
    cup(gx,gz,.997,.119,.113,.347,black);
    cup(gx,gz,1.344,.112,.087,.051,chrome);
    cup(gx,gz,1.395,.084,.139,.194,{tex:'glass',color:0xcfc4af},false);
    cup(gx,gz,1.438,.098,.119,.092,0x554033);
    cup(gx,gz,1.591,.140,.139,.017,0x555552);
    // The checkout photo shows a flat cream menu and a small wood riser.
    box(1.50,-1.027,1.056,.48,.26,.052,wood);
    box(.48,-.797,1.058,.50,.262,.007,paper,-.035);
    for(let j=0;j<5;j++){
      box(.438,-.875+j*.032,1.065,.25-j*.011,.006,.002,0x6b604c,-.035);
      box(.641,-.875+j*.032,1.065,.055,.006,.002,0x6b604c,-.035);
    }
    for(const s of [2.22,2.40]){
      box(s,-.867,1.058,.131,.123,.016,0x5a3e2c);
      box(s,-.902,1.074,.105,.024,.116,paper);
      box(s,-.888,1.096,.100,.008,.029,0x805b48);
    }
    for(const [s,t,h] of [[.34,-1.93,.117],[.50,-1.91,.092],[2.64,-1.94,.109]]){
      cup(s,t,.972,.041,.047,h,0xc9b7a3);
      cup(s,t,.972+h,.049,.049,.009,0x403734);
    }
  });
}
