import {bayFrame,bronze,gold,blackened,opal,brushed} from './_familleCraft.js';

const enamel={color:0x29443d,gloss:.42};
const edge={color:0x66746b,gloss:.4};

// The southern curtain-wall segment is the public door. It meets the
// surveyed walk on 3F outdoors and its own lower stair on the flat indoor
// scene. The garden link has open landings on both 2F and 3F.
function door(K,f,length,base,high,finish) {
  const half=high?1.625:1.6,head=high?2.57:2.90;
  const name=high?'STARBUCKS COFFEE':'파미에스테이션';
  const lit=high?enamel:bronze;
  const depth=high?1.47:1.04;
  for(const side of [-1,1]){
    f.box(side*(half+.052),0,base,.115,.26,head+.06,lit);
    f.box(side*(half+.11),-.13,base+.034,.038,.086,head-.034,brushed);
    f.box(side*(half+.24),.108,base+.183,.067,.11,head-.366,brushed);
    f.box(side*(half+.24),.172,base+.489,.052,.028,head-.971,opal);
    f.box(side*(length/2-.276),.088,base,.389,.314,head,finish.reeds);
    f.box(side*(length/2-.276),.086,base,.427,.349,.171,lit);
    // Sidelight glazing remains outside the transfer opening.
    f.box(side*(half+.51),.164,base+.291,.649,.034,head-.627,'glass');
    f.box(side*(half+.51),.195,base+1.079,.693,.024,.061,brushed);
    f.box(side*(half+.88),.166,base+.203,.068,.112,head-.203,lit);
  }
  f.box(0,.039,base+head,length+.026,.324,.716,lit);
  f.box(0,.47,base+head,length,depth,.122,enamel);
  f.box(0,.47+depth/2,base+head+.067,length+.05,.09,.116,brushed);
  f.box(0,.43+depth/2,base+head-.022,length-.242,.081,.028,opal);
  f.sign(name,0,.215,base+head+.424,length-.442,.404);
  const loc=f.at(0,-.182);
  const rear=bayFrame(K,loc.x,loc.z,0,loc.rotY+Math.PI);
  rear.box(0,.034,base+head+.258,length-.117,.137,.573,lit);
  rear.sign('나가는 곳',0,.119,base+head+.534,2.065,.321);
  for(let j=-2;j<=2;j++)f.disk(j*.839,.623,base+head-.014,.072,.023,opal,10);
}

export function pavilionBay(K,{a,b,n,index,y1,y2,y3,eave,exteriorEntry,finish}) {
  const height=[y1,y2,y3,eave];
  const L=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const f=bayFrame(K,(a[0]+b[0])/2,(a[1]+b[1])/2,0,Math.atan2(n[0],n[1]));
  const glass={tex:'glass',color:0xc4d8d2};
  const wall=(y0,y1,mat,openings=[])=>K.wall(...a,...b,y0,y1,{mat,thick:.075,openings});
  const lowerLink=index>=6&&index<=10,upperLink=index===7;
  const doorLevel=exteriorEntry?2:0;
  for(let level=0;level<3;level++){
    const lo=height[level],hi=height[level+1],h=hi-lo;
    if(level===0&&lowerLink)continue;
    if(level===2&&upperLink){
      // The 3F deck on the other side of this rim ends at the public
      // garden stair. Its landing must remain open, just like the 2F one.
      for(const u of [-1,1])f.box(u*(L/2-.09),0,lo,.136,.221,h,enamel);
      f.box(0,0,hi-.397,L,.479,.396,enamel);
      f.box(0,-.18,hi-.419,L-.319,.051,.026,opal);
      f.sign('STARBUCKS COFFEE',0,.25,hi-.186,L-.938,.316);
      const r=f.at(0,-.248);
      bayFrame(K,r.x,r.z,0,r.rotY+Math.PI).sign('정원 테라스',0,.029,hi-.191,2.39,.28);
      continue;
    }
    if(level===1&&upperLink){
      wall(y2+3.3,y3,finish.limestone);
      for(const u of [-1,1])f.box(u*(L/2-.09),0,lo,.136,.21,3.32,enamel);
      f.box(0,0,lo+3.31,L,.319,.139,bronze);
      f.box(0,-.139,lo+3.288,L-.18,.046,.03,opal);
      continue;
    }
    const entrance=index===0&&level===doorLevel;
    const ops=entrance?[{at:L/2,w:exteriorEntry?3.25:3.2,y0:exteriorEntry?y3:0,y1:exteriorEntry?y3+2.57:2.9}]:[];
    const head=level===0 ? .35 : lo+.25;
    wall(lo,head,level===0?finish.limestone:bronze,ops);
    wall(head,hi,glass,ops);
    if(entrance)door(K,f,L,exteriorEntry?y3:0,exteriorEntry,finish);
    else {
      // Insulated sill and projecting cover above each floor with a dark
      // shadow gap. The high transom is independent of the support posts.
      f.box(0,-.027,head-.092,L+.042,.174,.111,enamel);
      f.box(0,-.091,head+.009,L+.015,.164,.042,brushed);
      f.box(0,.073,hi-.336,L+.091,.225,.323,enamel);
      f.box(0,.178,hi-.341,L+.054,.066,.054,edge);
      f.box(0,-.069,hi-.354,L+.074,.182,.067,bronze);
      f.box(0,-.118,hi-.397,L-.206,.073,.039,opal);
      if(h>4)f.box(0,0,hi-1.252,L,.12,.064,edge);
      if(level===0){
        f.box(0,-.069,lo,L,.14,.147,blackened);
        f.box(0,-.129,lo+.148,L,.042,.035,gold);
        f.box(0,-.083,head-.177,L+.024,.139,.077,finish.reeds);
      }
      for(let j=-1;j<=1;j++){
        const u=j*L/4;
        f.box(u,0,head,.061,.129,hi-head-.259,edge);
        f.box(u,.063,head,.038,.039,hi-head-.314,brushed);
      }
    }
    // True stacked bearing piers on the inside of the drum, aligned
    // from sill to roof cornice. An exterior fin protects each joint.
    const p=bayFrame(K,...a,lo,Math.atan2(n[0],n[1]));
    p.box(0,.024,0,.164,.235,h,enamel);
    p.box(0,.164,.097,.056,.076,h-.159,edge);
    p.box(0,-.122,.039,.283,.251,h-.115,level===0?finish.limestone:finish.reeds);
    p.box(0,-.092,0,.31,.342,.154,bronze);
    p.box(0,-.125,h-.534,.333,.367,.144,bronze);
    p.box(0,-.166,h-.389,.393,.44,.087,opal);
    if(level===0&&index%2===1){
      p.box(0,-.261,1.92,.139,.093,.728,bronze);
      p.box(0,-.325,1.984,.079,.058,.572,opal);
    }
  }
}


// Exposed truss cladding is pitched with the treads. The low return at
// each comb is visual only, preserving the full walking and belt widths.
export function flightTrim(K,{x,z0,z1,ya,yb,w,dir,tube,endX=x}) {
  const length=Math.hypot(z1-z0,endX-x),step=1/Math.ceil(length/1.24);
  const c=(z1-z0)/length,s=(endX-x)/length,rotation=Math.atan2(s,c);
  const point=(dx,t,h)=>[x+(endX-x)*t+dx*c,ya+(yb-ya)*t+h,z0+(z1-z0)*t-dx*s];
  for(const side of [-1,1]){
    const dx=side*(w/2+.055);
    for(const [offset,h,t,mat] of [[.012,-.616,.183,bronze],[.021,-.443,.046,opal],
        [.015,-.397,.343,brushed],[.019,-.069,.079,blackened],[.012,.039,.086,brushed]]){
      const u=dx+side*offset;
      K.quad(mat,[point(u,0,h),point(u,1,h),point(u,1,h+t),point(u,0,h+t)],[side*c,0,-side*s]);
    }
    for(let i=1;i<Math.round(1/step);i++){
      const t=i*step;
      const [x,y,z]=point(dx+side*.027,t,-.436);
      K.box({x,z,y,rotY:rotation,w:.019,d:.018,h:.569,mat:edge,solid:false});
      K.box({x,z,rotY:rotation,y:y+.566,w:.014,d:.033,h:.727,mat:brushed,solid:false});
    }
    tube(point(dx,0,.139),point(dx,1,.139),.075,bronze);
    tube(point(dx,0,.883),point(dx,1,.883),.061,brushed);
    tube(point(dx,0,-.65),point(dx,1,-.65),.087,enamel);
    for(const end of [0,1]){
      const rotY=rotation+(end===0?Math.PI:0);
      const [px,y,z]=point(dx,end,0);
      const f=bayFrame(K,px,z,y,rotY);
      const upward=(end===0)===(dir==='up');
      f.box(0,.113,.031,.109,.264,.545,brushed);
      f.box(0,.251,.09,.099,.028,.452,blackened);
      f.box(0,.269,.185,.059,.011,.22,upward?0x3fa45b:0xb03e34);
      for(let j=0;j<8;j++){
        const p=i=>f.xyz(0,.069+.249*Math.sin(i*Math.PI/8),.694+.25*Math.cos(i*Math.PI/8));
        tube(p(j),p(j+1),.09,0x222623);
      }
      f.box(0,.063,.951,.087,.165,.071,0x222623);
    }
  }
  for(const end of [0,1]){
    const f=bayFrame(K,end===0?x:endX,end===0?z0:z1,end===0?ya:yb,rotation+(end===0?Math.PI:0));
    f.box(0,.189,.009,w-.048,.335,.019,brushed);
    for(const d of [.055,.09,.135,.18,.225,.27,.315])
      f.box(0,d,.029,w-.147,.011,.006,blackened);
    for(const s of [-1,1])f.box(s*(w/2-.067),.199,.029,.026,.286,.007,0xc69d43);
  }
}

