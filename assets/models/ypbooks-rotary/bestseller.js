import {bookAngle,bookPoint} from '../cinema-rotary/layout.js';

export function bookBestseller(K,y){
  // The store plan places the rack just inside the entrance, against the
  // partition to the visitor's right. Fit it to the smaller model alcove.
  const from=.17,to=1.35,left=2.02,right=2.43,mid=(from+to)/2;
  const footprint=[[left,from],[right,from],[right,to],[left,to]].map(q=>bookPoint(...q));
  K.phys.addPolyWalls(footprint,y,y+2.34,.012);
  K.detail({name:'영풍문고 · 종합·아동 베스트셀러',floor:'B1',poly:footprint,y0:y,y1:y+2.34},()=>{
    const wood={tex:'wood',color:0xbc9661,gloss:.28},base=0xebebe4,shade=0x40382c;
    const emit={tex:'emit',color:0xffe2a4},pages=0xe0dacd;
    const box=(u,v,h,w,d,t,mat)=>{
      const [x,z]=bookPoint(u,v);
      K.box({x,z,y:y+h,w,d,h:t,rotY:bookAngle,mat,solid:false});
    };
    const label=(word,u,v,h,w,t,fg,style={})=>{
      const [x,z]=bookPoint(u,v);
      K.sign(word,{x,z,y:y+h,w,h:t,rotY:bookAngle-Math.PI/2,fg,bg:null,offset:.003,pxPerM:300,...style});
    };
    box(right-.052,mid,0,.104,to-from,2.34,wood);
    box((left+right)/2,mid,.055,right-left,to-from-.035,.43,base);
    box((left+right)/2+.04,mid,0,right-left-.08,to-from-.060,.055,0x555551);
    box(left+.20,mid,.486,.40,to-from-.02,.035,0xf6e7cb);
    for(let k=1;k<6;k++)box(left-.002,from+.02+k*(to-from-.04)/6,.079,.002,.004,.375,0xb2aca1);
    box(right-.126,mid,.506,.19,.021,1.51,shade);
    for(const h of [.66,1.08,1.50,1.92]){
      box(right-.143,mid,h,.225,to-from-.052,.041,wood);
      box(right-.222,mid,h-.017,.029,to-from-.072,.012,emit);
    }
    label('BESTSELLER',right-.109,mid,2.165,1.06,.155,'#f5a3ff',{stroke:'#6d3775',bold:true});
    for(const v of [.47,1.07])box(right-.244,v,1.958,.081,.545,.106,wood);
    label('종합베스트',right-.287,1.07,2.011,.46,.065,'#3d3023');
    label('아동베스트',right-.287,.47,2.011,.46,.065,'#3d3023');
    const general=[0x687d95,0xf0ebe0,0x4f817e,0xb06552,0x424453,0xb18e63];
    const kids=[0xd9816b,0x5d90a8,0xeecc59,0xad8dbe,0x83a459,0x466aaf];
    for(let side=0;side<2;side++)for(let row=0;row<3;row++)for(let col=0;col<5;col++){
      const k=row*5+col,v=.252+(1-side)*.588+(4-col)*.111,h=.701+row*.42;
      const high=.175+.019*((k+side)%3),wide=.077+.010*((k*7+side)%3);
      const palette=side?kids:general,ink=palette[(k*5+side)%palette.length],cover=right-.219;
      box(cover,v,h,.035,wide,high,pages);
      box(cover-.020,v,h,.007,wide+.006,high+.006,ink);
      box(cover-.024,v-.004,h+high*.43,.003,wide*.63,high*.33,palette[(k+2)%palette.length]);
      for(const line of [.72,.82])box(cover-.026,v,h+high*line,.0015,wide*.65,.006,0xeee5cb);
      label(String((2-row)*5+col+1),right-.260,v,h-.021,.043,.029,'#443821');
    }
    for(let set=0;set<9;set++){
      const v=from+.097+set*.124,n=2+set%3;
      for(let k=0;k<n;k++){
        const u=left+.117+((k+set)%3-1)*.006,h=.521+k*.013;
        box(u,v,h,.178,.093,.011,pages);
        box(u,v,h+.011,.181,.098,.003,(set<4?general:kids)[set%6]);
      }
    }
  });
}
