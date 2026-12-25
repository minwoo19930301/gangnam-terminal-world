import {
  bayFrame, bronze, gold, walnut, blackened, opal, contact, galleryGlazing, cafeCup, finishes
} from './_familleCraft.js';

const teal=0x254945, enamel=0xf2e6cd, steel={color:0xbab9ac,gloss:.63};
const clay=0xb26342, soot=0x433d36, copper={color:0xb37851,gloss:.55};
const sides=[-1,1];

// The application-photo record establishes the arch and projecting station
// clock but not tenants in these four intervals. Fit a shallow vitrine into
// each reveal. Nothing projects behind v=.40 into the hotel, and they read
// as displays rather than walkable shop entrances.
export function buildShowcases(K,{P,rect,R,rod}){
  const crystal=galleryGlazing(K);
  const {reeds,limestone}=finishes(K);
  for(const [u,title,caption,tint,scene] of [
    [44.7,'유리 돔','둥근 유리 지붕',0x294339,pavilion],
    [51.2,'차림','식탁 위 도자기',0x7a3930,table],
    [57.7,'커피와 빵','달콤한 오후',0xa36c47,bakery],
    [64.2,'여행','여행의 시작',0x243e46,journey]
  ]){
    const f=bayFrame(K,...P(u,0),0,R),{box,face,sign}=f;
    box(0,.459,0,5.44,.105,4.23,tint,true);
    box(0,.84,0,5.51,.84,.476,limestone,true);
    box(0,.84,.476,5.42,.84,.073,bronze);
    box(0,.78,3.23,5.51,.72,.9,blackened);
    for(const side of sides){
      box(side*2.676,.658,0,.17,1.14,4.21,bronze,true);
      box(side*2.487,.87,.5,.22,.72,2.81,reeds);
      box(side*2.571,1.238,.53,.037,.03,2.764,gold);
      box(side*1.035,1.197,.51,.042,.08,2.78,bronze);
    }
    // Single skin across the narrow casements avoids doubling the glass tint.
    face(crystal,0,1.176,.54,5.04,2.71);
    box(0,1.14,3.195,5.5,.23,.064,gold);
    box(0,1.08,3.972,5.48,.26,.088,bronze);
    sign(caption,0,1.153,3.621,2.4,.24,'#f6e9c9',{bold:false});
    K.detail({name:'파미에 전시창 · '+title,floor:'1F',poly:rect(u-2.78,.35,u+2.78,1.37),
      y0:0,y1:4.14,visualOnly:true},()=>{
      contact(K,f,0,1.26,7,1.2,.021);
      box(0,1.262,0,5.5,.055,.097,bronze);
      box(0,1.277,.13,5.39,.022,.023,gold);
      box(0,.856,.548,5.04,.64,.049,enamel);
      box(0,1.187,.602,5.04,.043,.022,opal);
      box(0,1.044,3.16,5.21,.049,.067,opal);
      box(0,1.176,3.83,5.2,.048,.021,copper);
      for(let i=-2;i<=2;i++){
        const q=i*.951;
        // A half round fan screen raised above the toned back wall.
        const point=a=>f.xyz(q+.42*Math.cos(a),.577,2.44+.467*Math.sin(a));
        for(const side of sides)box(q+side*.42,.571,.61,.022,.043,1.84,copper);
        for(let j=0;j<12;j++)rod(point(j*Math.PI/12),point((j+1)*Math.PI/12),.025,gold);
        if(i%2===0)for(let j=1;j<6;j++)rod(f.xyz(q,.568,2.44),point(j*Math.PI/6),.013,copper);
        box(q,.583,2.43,.862,.026,.02,gold);
        box(q,.867,3.121,.159,.138,.064,bronze);
        box(q,.867,3.112,.123,.114,.01,opal);
      }
      box(0,1.182,.598,1.257,.066,.276,teal);
      sign(title,0,1.224,.735,1.054,.146,'#efe1b9',{pxPerM:214});
      scene(K,f,rod);
    });
  }
}

// Pavilion in section with a twelve-rib lantern, copper ring beam and a
// half rotunda. The rear chord fits on the narrow sight line from the aisle.
function pavilion(K,f,rod){
  const {box,xyz}=f;
  box(0,.814,.596,3.28,.52,.193,soot);
  box(0,.825,.788,3.34,.574,.06,limestoneBase);
  const node=(a,q,h)=>xyz(Math.cos(a)*1.44*q,.625+.405*Math.sin(a)*q,h);
  const crown=(a,s)=>node(a,Math.cos(s),1.77+.895*Math.sin(s));
  for(let k=0;k<=12;k++){
    const a=k*Math.PI/12,b=a+Math.PI/12;
    rod(node(a,1,.848),node(a,1,1.774),.048,gold);
    for(let j=0;j<5;j++){
      const c=Math.PI*j/10,d=c+Math.PI/10;
      rod(crown(a,c),crown(a,d),.031,steel);
      if(k<12)K.quad(j===0?copper:'glass',[crown(a,c),crown(b,c),crown(b,d),crown(a,d)],[0,.8,.6]);
    }
    if(k===12)continue;
    for(const h of [1.147,1.69,1.8])rod(node(a,1,h),node(b,1,h),.064,copper);
  }
  f.disk(0,.622,2.68,.038,.066,bronze);
  for(let i=-3;i<=3;i++)box(i*.355,.75,.86,.21,.146,.646,i%2?teal:clay);
}

const limestoneBase=0xd6b887;

// A lathed vessel with glazed shoulder and a visible flared foot. Use
// actual sloped normals instead of stacks of ever wider cylinders.
export function vessel(K,f,u,v,h,r,t,outline,mat,n=14){
  const rot=f.at(0).rotY;
  const point=(a,[x,y])=>f.xyz(u+r*x*Math.cos(a),v+r*x*Math.sin(a),h+t*y);
  for(let i=0;i<n;i++)for(let j=1;j<outline.length;j++){
    const a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n,m=(a+b)/2-rot;
    const p=outline[j-1],q=outline[j],x=r*(p[0]-q[0]),y=t*(q[1]-p[1]),l=Math.hypot(x,y);
    K.quad(mat,[point(a,p),point(b,p),point(b,q),point(a,q)],[Math.cos(m)*y/l,x/l,Math.sin(m)*y/l]);
  }
}
const bowl=[[.45,0],[.45,.15],[.7,.32],[.93,.65],[1,1],[.94,1],[.79,.58],[.33,.36],[0,.36]];
const bottle=[[.59,0],[.6,.04],[.95,.21],[1,.49],[.93,.62],[.68,.78],[.39,.86],[.37,.98],[.46,1],[.33,1]];
function table(K,f){
  for(let i=-3;i<=3;i++){
    const y=.92+Math.abs(i)*.211,x=i*.631;
    f.box(x,.83,.596,.568,.567,y-.596,walnut);
    f.box(x,.83,y,.594,.57,.05,copper);
    if(i%2===0){
      const tint=i===0?0xc0d1b7:i<0?0xd7a877:0xefe1bc;
      vessel(K,f,x,.842,y+.05,.238,i===0?1:.574,bottle,{color:tint,gloss:.46});
      f.disk(x,.842,y+.046,.14,.05,gold);
    }else{
      for(let k=0;k<4;k++)vessel(K,f,x,.835,y+.055+k*.066,.226,.17,bowl,k%2?enamel:gold);
    }
  }
}

function bakery(K,f,rod){
  const {box,disk}=f;
  for(const side of sides){
    box(side*1.907,.876,.593,.087,.146,1.768,bronze);
    box(side*1.907,.928,.611,.026,.065,1.76,gold);
  }
  for(let k=0;k<17;k++){
    const u=.245*(k-8),c=k%2?0x994436:0xf2d8ad;
    rod(f.xyz(u,.674,2.39),f.xyz(u,1.025,2.164),.226,c);
    box(u,1.035,1.939,.246,.063,.228,c);
    box(u,1.07,1.96,.24,.017,.017,gold);
  }
  for(let i=-2;i<=2;i++){
    const x=i*.767,h=.982+(2-Math.abs(i))*.153;
    disk(x,.859,.598,.243,h-.598,walnut);
    disk(x,.859,h,.259,.048,enamel);
    if(i%2!==0){
      for(let j=0;j<3;j++){
        const y=h+.05+j*.092;
        disk(x,.859,y,.175,.076,0xb7652e);
        disk(x,.859,y+.076,.171,.016,0xf7deae);
      }
      disk(x,.859,h+.326,.058,.039,clay);
    }else{
      for(let j=-1;j<=1;j++)cafeCup(f,x+j*.136,.846,h+.05+Math.abs(j)*.017,j!==0);
    }
  }
}

function journey(K,f) {
  const luggage=(u,h,w,t,mat)=>{
    f.box(u,.835,h,w,.49,t,mat);
    for(const side of sides){
      f.box(u+side*w*.327,.84,h-.005,.06,.52,t+.014,bronze);
      f.box(u+side*w*.328,1.113,h+t*.559,.089,.017,.064,gold);
      f.box(u+side*.107,.829,h+t,.028,.052,.068,gold);
      for(const upper of [false,true])
        f.box(u+side*(w/2-.033),1.089,h+(upper?t-.071:0),.08,.026,.071,copper);
    }
    f.box(u,1.086,h+t*.56,w,.016,.013,steel);
    f.box(u,.835,h+t+.061,.246,.074,.04,soot);
  };
  const trunks=[[-1.38,1.33,.427,clay],[0,.968,.611,walnut],[1.234,1.195,.342,0x87623a]];
  for(const [x,w,t,m] of trunks){
    luggage(x,.598,w,t,m);
    luggage(x-.069,.605+t,w*.824,.291,x<0?teal:0xaa7351);
  }
  luggage(1.312,1.247,.744,.359,0x78362f);
  // A platform-style destination board, fixed to the model, not wayfinding.
  f.box(0,.858,1.885,3.437,.172,.432,blackened);
  f.box(0,.95,1.92,3.39,.038,.355,bronze);
  f.box(0,.974,1.931,3.32,.031,.332,teal);
  f.sign('서 울   고 속 터 미 널',0,1.0,2.103,2.591,.211,'#fff3cb');
  for(const m of sides)f.box(m*1.498,.858,2.26,.025,.026,.87,bronze);
}
