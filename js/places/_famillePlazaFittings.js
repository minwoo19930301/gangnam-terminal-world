import {bronze,gold,blackened,brushed,walnut,opal,contact} from './_familleCraft.js';
import {vessel} from './_familleShowcase.js';

export const pi=Math.PI;
export const iron={color:0x2d302e,gloss:.32};
export const chalk={color:0xf7f2e4,gloss:.4};
export const cafeDark={tex:'wood',color:0x63432f,scale:[1.5,1.4]};
export const cool={tex:'emit',color:0xe5f5ff};
export const sides=[-1,1];

export function fittedCounter(k,{x=0,z,w,top=k.limestone,front=k.reeds,trim=bronze,height=.97,terminal=-1}){
  const {K,f}=k;
  const {box,disk}=f;
  contact(K,f,x,z+.143,w+.58,1.21,.032);
  box(x,z,.026,w-.136,.549,.131,iron);
  box(x,z,.14,w-.086,.605,height-.207,front,true);
  box(x,z+.3,.128,w-.042,.041,.058,trim);
  box(x,z+.305,height-.113,w-.031,.033,.042,trim);
  box(x,z+.31,height-.085,w-.12,.027,.027,opal);
  box(x,z,height-.07,w,.752,.07,top,true);
  for(const m of sides)box(x+m*(w/2-.071),z+.297,.151,.042,.048,height-.229,trim);
  if(!terminal)return;
  const u=x+terminal*(w/2-.322);
  box(u,z,height,.227,.193,.034,iron);
  disk(u,z,height,.037,.221,blackened,8);
  box(u,z,height+.111,.366,.065,.241,iron);
  box(u,z+.034,height+.13,.341,.013,.203,0x344649);
  box(u-.036,z+.044,height+.235,.223,.011,.049,0xd1eac9);
  for(let i=0;i<4;i++)box(u-.12+.056*i,z+.043,height+.165,.04,.011,.036,i%2?0x77988d:0x86a2a7);
  box(u-terminal*.178,z+.231,height,.116,.182,.071,iron);
  box(u-terminal*.178,z+.188,height+.069,.099,.067,.009,0x78a7ab);
  for(let n=0;n<3;n++)box(u-terminal*.178,z+.243+.019*n,height+.071,.069,.011,.009,brushed);
}

export function bottleRow(k,f,x,z,h,n,pitch=.128,kind=0){
  const colours=[[0x5c563e,0x44513d,0x7c4536],[0x85482e,0xc79641,0x536840],[0x34594f,0x929273,0x7c512e]];
  const profile=[[.95,0],[1,.06],[1,.59],[.95,.66],[.389,.76],[.369,1]];
  for(let i=0;i<n;i++){
    const u=x+pitch*(i-(n-1)/2),size=.276+.017*((i+kind)%3);
    const mat={color:colours[kind][i%3],gloss:.5};
    vessel(k.K,f,u,z,h,.043,size,profile,mat,9);
    f.disk(u,z,h+.049,.044,.092,i%4===3?0x883830:0xe8d4ae,9);
    f.disk(u,z,h+.087,.045,.013,i%2?iron:gold,9);
    f.disk(u,z,h+size-.036,.019,.041,[0xbea66b,0x383637,0x9b4032][i%3],9);
  }
}

export function roundSeal(k,f,x,z,h,r,paint,edge=gold){
  const n=f.at(0).rotY;
  const normal=[Math.sin(n),0,Math.cos(n)];
  const pt=(a,d,off)=>f.xyz(x+Math.cos(a)*d,z+off,h+Math.sin(a)*d);
  for(let j=0;j<30;j++){
    const a=j*pi/15,b=(j+1)*pi/15,c=(a+b)*.5;
    k.K.quad(paint,[pt(a,r,.01),pt(b,r,.01),pt(b,0,.01),pt(a,0,.01)],normal);
    k.K.quad(edge,[pt(a,r,.012),pt(b,r,.012),pt(b,r*.91,.012),pt(a,r*.91,.012)],normal);
    k.K.quad(edge,[pt(a,r,-.031),pt(b,r,-.031),pt(b,r,.012),pt(a,r,.012)],
      [Math.cos(n)*Math.cos(c),Math.sin(c),-Math.sin(n)*Math.cos(c)]);
  }
}

export function cupboard(k,f,w,z,y,{wood=walnut,bar=bronze,n=6,colour=chalk}={}){
  const {box,disk}=f;
  box(0,z-.142,y,w,.039,1.261,wood);
  for(let i=0;i<4;i++){
    const h=y+.412*i;
    box(0,z,h,w,.31,.043,wood);
    box(0,z+.151,h,w,.02,.035,bar);
    if(i===3)break;
    box(0,z+.068,h+.376,w-.04,.027,.017,opal);
    for(let j=0;j<n;j++){
      const x=(j-(n-1)/2)*(w-.16)/n;
      const r=Math.min(.108,(w-.22)*.356/n);
      if((j+i*2)%4===2){
        vessel(k.K,f,x,z,h+.043,r*.683,.235,[[.63,0],[1,.31],[.73,.612],[.46,.84],[.5,1]],colour,12);
      }else{
        for(let t=0;t<(3+(i+j)%4);t++){
          disk(x,z,h+.043+t*.023,r,.017,colour,12);
          disk(x,z,h+.06+t*.023,r*.762,.007,i===2?gold:0xc8baa2,12);
        }
      }
    }
  }
  for(const s of sides)box(s*(w/2-.031),z,y,.052,.34,1.29,wood);
}

export function tuckedChair(k,x,z,turn,cover,shirt){
  const f=k.orient(x,z,turn),{box,disk}=f;
  contact(k.K,f,0,0,.75,.784,.034);
  for(const s of sides)for(const m of sides){
    k.rod(f.xyz(s*.179,m*.189,.041),f.xyz(s*.147,m*.161,.419),.046,bronze);
    if(m===-1)k.rod(f.xyz(s*.147,-.161,.417),f.xyz(s*.182,-.216,.786),.045,bronze);
  }
  disk(0,0,.393,.211,.058,cafeDark,12);
  disk(0,0,.449,.215,.046,cover,12,true);
  box(0,-.214,.58,.394,.048,.236,cover);
  box(0,-.214,.807,.411,.054,.029,cafeDark);
  if(shirt)k.staff(x,z,shirt,turn,{sit:true});
}

