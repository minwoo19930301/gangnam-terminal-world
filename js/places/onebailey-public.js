// The three doors, surveyed video silhouettes and the existing stage steps
// stay in place. Theatre fittings and individual appointments are estimates.
import {openWell,stairFixings} from './onebailey-wells.js';
import {planting} from './onebailey-planting.js';
const pi=Math.PI,ink=0x343b3c,steel=0x7b8485,brass=0xac9970;
const white=0xebece7,oak={tex:'wood',color:0xb29173},timber={tex:'wood',color:0x896546};
const warm={tex:'emit',color:0xffefcf},cool={tex:'emit',color:0xf5fbff};
const shirts=[0x4f7574,0x465366,0xa68176,0xc3b2a1,0x675756,0x777963,0x994d50,0x4b6684];
const beds=[[187,12],[202,12],[193,19],[205,19]];
const rounds=[[89,17],[104,16],[96.372,18.949],[88.697,23.852],[105.268,24.733]];
function context(K,kit){
  const {F,P,ROT}=kit;
  const B=(u,v,h,w,d,t,m,r=0,solid=false)=>{
    const [x,z]=P(u,v);
    K.box({x,y:F+h,z,w:d,d:w,h:t,mat:m,rotY:ROT+r,solid});
  };
  const T=(u,v,h,r,t,m,seg=12,solid=false)=>{
    const [x,z]=P(u,v);
    K.cyl({x,y:F+h,z,r,h:t,mat:m,solid,seg});
  };
  const person=(u,v,h,r,c,sit=false,browse=false,o={})=>{
    const [x,z]=P(u,v);
    K.person(x,F+h,z,{rotY:ROT+r,shirt:shirts[c%shirts.length],pants:[0x343a47,0x575558,0x453e34][c%3],
      sit,browse,h:sit?1.657+.017*(c%4):undefined,...o});
  };
  return {...kit,K,B,T,person};
}

function audience({K,B,person,P,R,F,ROT,sign}){
  // Facing out from the timber veneer, the sitting origin is the floor
  // at the feet. The body rests on the next riser plus its 43 mm cap.
  const rows=[[0,70.12,2],[2,61.311,2],[3,53.404,1],[5,68.737,3],
    [7,56.522,2],[9,65.087,1],[10,53.411,2],[13,62.144,2]];
  openWell(K,{name:'야외무대 · 객석과 계단',floor:'B1',poly:R(48,7,80,40),y0:F,y1:1.341},()=>{
    stairFixings(K,P(77.75,17),P(77.75,38),F,0,4.5);
    for(let i=0;i<15;i++){
      const v=17+i*1.4,h=i*.4,seat=h+.4;
      B(61.55,v-.017,h+.027,27.059,.032,.351,'ob-court-joints');
      B(61.55,v-.027,h+.352,27.049,.033,.033,0x66645e);
      B(61.55,v+.017,h+.388,27.034,.046,.015,0x918b80);
      for(let j=0;j<12;j++){
        const u=49.18+j*2.249;
        B(u,v+.687,seat+.002,.014,1.371,.005,0x696c68);
        B(u,v-.036,h+.039,.012,.009,.311,0x6b6d6a);
      }
      // Removable narrow timber seats on the granite, leaving the long
      // bands of pale stone and the separate walking stair visible.
      if(i%3!==1||i===7||i===10||i===13){
        for(const s of [53.704,61.747,69.317]){
          for(let k=0;k<4;k++)B(s,v+.055+k*.102,seat+.009,5.968,.09,.034,timber);
          for(const off of [-2.374,2.374])B(s+off,v+.226,seat+.001,.042,.434,.014,steel);
        }
      }
      if(!(i%3)){
        for(const s of [49.583,57.66,65.439,73.51]){
          B(s,v-.05,h+.095,.557,.058,.182,ink);
          B(s,v-.087,h+.119,.426,.023,.052,warm);
        }
      }
      B(75.31,v+.697,seat+.051,.43,1.386,.034,0xd3d0c7);
    }
    for(const [i,u,n]of rows){
      const h=i*.4,v=17+i*1.4+.173;
      for(let k=0;k<n;k++)person(u+.859*(k-(n-1)/2),v,h,-pi/2+.053*(k-1),i+k,true);
    }
    // A removable riser mark and linear grilles on the otherwise open
    // flat apron. Nothing crosses the 2 m entrance or side stair.
    K.hpoly('ob-hall-stone',R(48.179,7.189,79.828,16.921),F+.007,true,null,ROT);
    for(const v of [8.664,15.617]){
      B(61.509,v,.011,22.762,.03,.004,0x7a725f);
      B(61.509,v+.074,.011,22.762,.019,.004,0x968268);
    }
    for(const u of [49.432,73.798]){
      B(u,12.511,.013,.247,7.707,.016,steel);
      for(let j=0;j<5;j++)B(u+(j-2)*.042,12.511,.029,.021,7.703,.006,ink);
    }
    for(const v of [17.201,22.417,29.021,35.421]){
      B(48.114,v,.116,.121,.333,6.652,'ob-stage-granite');
      B(48.181,v,5.203,.064,.239,.527,ink);
      B(48.193,v,5.181,.041,.164,.031,warm);
    }
    for(const v of [8.44,11.73,14.067]){
      B(76.541,v,3.727,6.614,.121,.067,steel);
      B(76.541,v,3.701,6.581,.063,.027,cool);
    }
    B(73.135,11.071,3.633,.241,7.921,.155,0x565c60);
    B(73.076,11.071,3.617,.19,7.922,.037,brass);
    // The shaded granite surface behind the stage rises to the existing
    // terrace balustrade. Return the stair head on the clear east side.
    B(64,7.264,3.843,31.889,.147,.158,0x5a5d5d);
    B(64,8,6.027,31.961,.111,.087,steel);
    B(64,8,7.023,31.976,.089,.074,ink);
    for(let i=0;i<20;i++)B(48+i*32/19,8,6.049,.048,.092,1.003,steel);
    for(const [u,v1]of [[80,29],[48,16]]){
      const v=(8+v1)/2;
      B(u,v,6.029,.115,v1-8,.099,steel);
      B(u,v,7.021,.093,v1-8,.077,ink);
      const count=Math.ceil((v1-8)/1.678);
      for(let i=0;i<=count;i++)B(u,8+(v1-8)*i/count,6.047,.079,.053,1.018,steel);
    }
    B(79.837,18.447,4.952,.073,21.106,.107,0x535a5c);
    B(79.826,18.484,5.011,.086,21.072,.042,warm);
    B(48.164,11.587,5.306,.09,8.514,.132,0x53595a);
    for(let j=0;j<8;j++)B(49.006+j*3.579,7.236,3.856,.033,.033,1.974,steel);
    B(62.356,7.174,.081,8.026,.085,3.426,'ob-stage-granite');
    sign('원베일리 야외무대',62.356,7.239,F+2.379,3.798,.314,ROT+pi/2,{bg:null,fg:'#f0e9d4'});
    sign('ONE  BAILEY',62.356,7.242,F+1.983,2.473,.167,ROT+pi/2,{bg:null,fg:'#daced0'});
    person(56.641,10.117,0,.631,1,false,true);
    person(57.417,11.16,0,-2.3,5,false,true);
    person(67.63,14.217,0,1.067,7);
  });
}

function civicLounge({K,P,R,F,B,T,ROT,sign,person}){
  const tables=rounds.map(([s,v],i)=>{
    T(s,v,.014,.411,.076,steel,18);
    T(s,v,.063,.069,.661,0xa4a9a6);
    T(s,v,.724,.737,.065,white,24,true);
    return {s,v,i};
  });
  // Distinct light chairs drawn to the curved white side and back seen
  // in the lounge. Keep the seating centred on the avatar hip position.
  function chair(s,v,a){
    const f=Math.cos(a),g=Math.sin(a);
    const pt=(u,w,h)=>{
      const p=P(s+u*f-w*g,v+u*g+w*f);
      return [p[0],F+h,p[1]];
    };
    T(s,v,.431,.241,.039,0xd8dad7,16);
    T(s,v,.467,.238,.02,white,16);
    for(const x of [-.145,.145])for(const z of [-.145,.145]){
      const p=pt(x,z,0);
      K.cyl({x:p[0],z:p[2],y:F+.022,r:.014,h:.411,seg:6,mat:0x808681,solid:false});
      K.cyl({x:p[0],z:p[2],y:F+.012,r:.021,h:.021,seg:6,mat:0x414342,solid:false});
    }
    for(let j=0;j<6;j++){
      const q=j=>{const u=-.986+j*.329;return [.255*Math.cos(u),.273*Math.sin(u),.886-.051*Math.abs(u)];};
      const [x,z,h]=q(j),[xx,zz,hh]=q(j+1);
      const base=pt(x,z,.443),top=pt(x+.042,z,h),base2=pt(xx,zz,.443),top2=pt(xx+.042,zz,hh);
      const alpha=ROT+a-.83+j*.329,normal=[Math.sin(alpha),-.046,Math.cos(alpha)];
      K.quad(white,[base,base2,top2,top],normal);
      K.quad(0xe2e3dd,[base,base2,top2,top],normal.map(k=>-k));
    }
  }
  K.detail({name:'공공라운지 · 원탁과 열람석',floor:'B1',poly:R(80,7,110,29),y0:F,y1:F+5},()=>{
    for(const {s,v,i}of tables){
      for(let j=0;j<6;j++){
        const a=j*pi/3+.17*i,r=1.134;
        const u=s+Math.cos(a)*r,w=v+Math.sin(a)*r;
        chair(u,w,a);
        if([[0,2],[2],[1,3,5],[1,4],[0,1,5]][i].includes(j)){
          person(u,w,0,a+pi,i*3+j,true);
          const m=s+Math.cos(a)*.449,n=v+Math.sin(a)*.449;
          if((j+i)%2){
            T(m,n,.789,.078,.011,0xd4d3c5);T(m,n,.8,.046,.108,0xd6ba92);
            T(m,n,.908,.052,.018,0xf4f3e9);
          }else{
            B(m,n,.792,.218,.291,.018,[0x4f6b71,0x94755b,0xb2a58c][j%3],a);
            B(m,n,.81,.209,.281,.005,0xfff9ee,a);
            B(m,n,.816,.147,.049,.002,0x49545b,a);
          }
        }
      }
      T(s,v,.789,.083,.038,0x91958f);T(s,v,.827,.063,.003,0x3f4b4f);
      T(s,v,3.301,.018,1.697,0x6f716b,7);
      T(s,v,3.219,.308,.111,0xc0b29b,18);
      T(s,v,3.196,.284,.026,warm,18);
    }
    // Vertical acoustic wall and its continuous recessed light.
    B(95,28.803,.067,29.757,.063,4.81,oak);
    for(let i=0;i<159;i++)B(80.329+i*.184,28.735,.173,.055,.086,4.614,0xa98c71);
    B(95,28.673,.023,29.624,.114,.157,0x6c5f4e);
    B(95,28.691,4.776,29.626,.21,.174,0xa99070);
    B(95,28.557,4.762,29.652,.041,.043,warm);
    for(let v=8;v<29;v+=1.5){
      if(v>10&&v<14)continue;
      B(80.171,v,.011,.031,1.42,4.879,0xe9e9e5);
      B(80.205,v,.021,.048,.031,4.9,0xbfc3c4);
    }
    for(const v of [10.895,13.106])B(80.093,v,0,.093,.069,3.025,ink);
    B(80.103,12,2.875,.108,2.291,.108,steel);
    for(const m of [83.553,91.084,98.615,106.148]){
      for(const v of [11.217,18.077,24.926]){
        B(m,v,4.71,6.041,.136,.186,0xe2dfd4);
        B(m,v,4.686,5.987,.083,.031,cool);
      }
    }
    for(const s of [82.117,102.418,107.371]){
      B(s,28.005,.076,2.681,.64,1.024,oak);
      B(s,28.001,1.083,2.791,.706,.056,0xe9e2d2);
      for(let k=-2;k<=2;k++){
        B(s+k*.515,27.682,.141,.5,.037,.883,0xb69e85);
        B(s+k*.515,27.647,.871,.174,.042,.019,brass);
      }
    }
    for(let i=0;i<3;i++){
      const s=94.622+i*2.773;
      B(s,28.399,.096,2.724,.548,2.492,oak);
      B(s,28.096,.22,2.606,.075,2.297,0x5d4c43);
      for(let j=0;j<6;j++){
        B(s,27.983,.21+j*.439,2.612,.256,.047,0xb89d7d);
        if(j>4)continue;
        const rnd=K.rand(7493+i*61+j*7);
        for(let n=0;n<17;n++)if(rnd()>.16){
          const a=s-1.226+n*.149;
          B(a,27.918,.257+j*.439,.102+rnd()*.042,.212,.247+rnd()*.112,shirts[(n+i+j)%8]);
          if(rnd()>.7)B(a,27.809,.411+j*.439,.091,.014,.024,0xede1c5);
        }
      }
    }
    const {grass}=planting(K,9345);
    for(const [u,v]of [[82.732,8.175],[81.537,26.31],[108.51,22.797],[108.418,8.61],[91.681,27.814]]){
      T(u,v,.021,.317,.521,0xded9cf);T(u,v,.541,.3,.016,0x574636);
      const [x,z]=P(u,v);grass(x,F+.549,z,.678,24);
    }
    // A comfortable reading ledge and small speaker panels against the
    // plain side of the lounge. Leave the clear centre lane between tables.
    B(109.609,16.331,.72,.51,10.834,.072,oak);
    B(109.837,16.332,.054,.047,10.836,.704,0xa59179);
    for(let i=0;i<6;i++){
      const v=11.833+1.785*i;
      B(109.641,v,.092,.369,.101,.626,0x958673);
      B(109.764,v,1.139,.111,1.476,2.587,i%3===0?0xb5b59d:0xccb9a1);
      B(109.676,v,1.166,.071,1.39,2.533,0xd4cec2);
      T(109.504,v,.794,.094,.046,steel);
      B(109.419,v,.808,.167,.097,.092,ink);
      chair(108.898,v,pi);
      if(i===1||i===4)person(108.898,v,0,0,i+5,true);
    }
    B(95.488,7.314,1.218,4.224,.05,1.573,0xe6dfd0);
    sign('공공개방시설  라운지',95.488,7.35,F+2.29,3.361,.313,ROT+pi/2,{bg:null,fg:'#605947'});
    sign('원베일리  ·  지하 1층',95.488,7.35,F+1.856,3.159,.222,ROT+pi/2,{bg:null,fg:'#786f62'});
    person(97.732,26.823,0,pi/2-.138,0,false,true);
    person(92.341,10.753,0,.219,1,false,true);
    person(93.641,11.367,0,pi+.162,4,false,true);
  });
}

function garden({K,P,F,R,B,T,person,sign,ROT}){
  for(const [s,v]of beds)B(s,v,0,5.2,4.3,.45,0x414b48,0,true);
  openWell(K,{name:'대나무 중정 · 식재와 받침',floor:'B1',poly:R(182,7,210,23),y0:F,y1:1.19},()=>{
    const {bamboo,rod,grass,rnd,crown}=planting(K,805419);
    const point=(u,v,y)=>{
      const [x,z]=P(u,v);
      return [x,F+y,z];
    };
    K.hpoly('ob-hall-stone',R(182.151,7.134,209.843,22.834),F+.006,true,null,ROT);
    for(const [s,v]of beds){
      B(s,v,.399,5.224,4.322,.046,0x65746b);
      B(s,v,.444,5.097,4.169,.029,0x564f41);
      for(let i=0;i<15;i++){
        const u=s+(rnd()-.5)*3.852,w=v+(rnd()-.5)*2.969;
        bamboo(...point(u,w,.473),3.583+rnd()*2.348);
      }
      for(let j=0;j<42;j++){
        const u=s+(rnd()-.5)*4.77,w=v+(rnd()-.5)*3.835;
        grass(...point(u,w,.47),.172+rnd()*.267,9);
      }
      for(let j=0;j<9;j++){
        const u=s+(rnd()-.5)*4.173,w=v+(rnd()-.5)*3.341;
        crown(...point(u,w,.512),.269+rnd()*.239,undefined,14);
      }
      for(const side of [-1,1]){
        const u=s+side*2.062,d=v+side*1.75;
        rod(point(u,v-1.751,1.61),point(u,v+1.751,1.61),.041,.044,0x917858,6);
        rod(point(s-2.066,d,1.547),point(s+2.067,d,1.547),.043,.044,0x8e7356,6);
        for(const n of [-1,1]){
          const z=v+n*1.75;
          T(u,z,.46,.045,1.287,0x806247,7);
          T(u,z,1.491,.067,.166,0x443f34,7);
          rod(point(u,z,.557),point(u-side*.919,z,1.51),.032,.032,0x806247,5);
        }
      }
    }
    for(const [x,v]of [[184,8.6],[208,8.6],[196.863,20.539],[204.031,14.626]]){
      B(x,v,0,.178,.178,.911,0x273532);
      B(x,v,.911,.142,.142,.143,warm);
      B(x,v,1.047,.182,.182,.043,0x273532);
    }
    for(const u of [182.128,209.87]){
      B(u,14.996,.014,.133,15.916,5.938,'ob-court-joints');
      for(const v of [9.34,13.266,17.193,21.12]){
        B(u,v,.021,.168,.066,5.946,0x74786e);
        B(u,v,2.131,.19,.366,.63,0x6f766d);
        B(u,v,2.109,.197,.292,.026,warm);
      }
    }
    B(196,22.878,.008,27.683,.131,5.974,'ob-court-joints');
    B(196,22.754,.109,27.631,.157,.241,0x404c48);
    B(196,22.77,4.96,27.656,.127,.099,0x5d6966);
    for(let j=0;j<8;j++)B(183.718+j*3.511,22.781,.086,.062,.066,5.796,0x78827d);
    for(const v of [7.041,22.972]){
      B(196,v,6.011,28.013,.119,.13,steel);
      B(196,v,7.117,28.013,.081,.049,0x45524c);
      for(let i=0;i<18;i++)B(182+i*28/17,v,6.04,.046,.071,1.104,steel);
    }
    for(const u of [182.02,209.98]){
      B(u,15,6.011,.121,15.945,.124,steel);
      B(u,15,7.117,.091,15.986,.049,0x45524c);
      for(let i=0;i<11;i++)B(u,7+i*1.6,6.029,.077,.042,1.096,steel);
    }
    B(196,7.216,2.594,4.422,.162,.573,0x45574f);
    for(const m of [-1.827,1.827])B(196+m,7.233,3.13,.032,.047,.691,steel);
    sign('대나무 중정',196,7.121,F+2.877,4.278,.472,ROT-pi/2,{bg:'#45574f'});
    person(199.677,15.331,0,-.64,5,false,true);
    person(201.061,15.107,0,pi-.403,3,false,true);
    person(189.995,15.043,0,-2.71,4,false,true);
  });
}
export function publicSpaces(K,kit){
  const c=context(K,kit);
  audience(c);
  civicLounge(c);
  garden(c);
}
