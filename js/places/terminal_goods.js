// All dimensions follow the tenant's counter axes. Run only inside shopFurnish
// so unrelated floors do not draw stock or register more collision surfaces.
export function counterDetails(boxAt,ip,lcyl,y,um,len,v,dv,kind) {
  const screen=0x21252c,metal=0x958775,cream=0xf3e7ce;
  const box=(x,z,w,d,h,r,m)=>boxAt(um+x,v+dv*z,w,d,y+1.05+h,r,m,{solid:false});
  const disk=(x,z,h,r,d,m)=>lcyl(...ip(um+x,v+dv*z),y+1.05+h,r,d,m,{solid:false,seg:10});
  const register=Math.min(0,1.32-len/2);
  box(register,0,.38,.3,0,.042,screen);
  box(register,0,.09,.09,.042,.16,metal);
  box(register,0,.38,.07,.18,.238,screen);
  box(register,.037,.34,.01,.21,.184,0x426060);
  for(let i=0;i<3;i++)box(register-.047,.045,.19-i*.035,.006,.34-i*.036,.014,cream);
  box(register+.103,.045,.079,.006,.23,.04,0xa4c68b);
  box(register,.208,.138,.211,0,.064,screen);
  box(register,.161,.102,.072,.064,.005,0x83a5a8);
  for(let i=0;i<3;i++)box(register,.23+i*.024,.094,.012,.064,.006,metal);
  if(len<3.8)return;
  const w=Math.min(2.32,len*.32),cx=Math.min(len*.15,len/2-.9-w/2);
  if(kind==='cafe'){
    box(cx,0,w,.54,0,.052,screen);
    for(const side of [-1,1]){
      box(cx+side*(w/2-.012),0,.023,.535,.052,.57,metal);
      box(cx+side*(w/2-.015),.275,.03,.02,.052,.56,screen);
    }
    box(cx,.262,w-.04,.014,.052,.55,'glass');
    box(cx,0,w,.55,.59,.036,screen);
    box(cx,.212,w-.052,.045,.561,.03,{tex:'emit',color:0xfff0cb});
    const n=Math.floor(w/.29);
    for(let row=0;row<2;row++){
      const h=.053+row*.269;
      if(row)box(cx,0,w-.04,.48,h-.02,.02,metal);
      for(let i=0;i<n;i++){
        const x=cx+((i+.5)/n-.5)*(w-.045),fill=[0xd69b51,0x6c3b2c,0xe39591][(i+row)%3];
        disk(x,-.02,h,.124,.015,cream);
        disk(x,-.02,h+.015,.096,.098,fill);
        disk(x,-.02,h+.057,.098,.014,cream);
        disk(x,-.02,h+.112,.099,.013,i%2?0x523028:cream);
        disk(x-.026,-.037,h+.124,.027,.03,i%2?0xe6b574:0xb22731);
        box(x,.166,.13,.025,h,.071,cream);
        box(x,.18,.085,.008,h+.035,.013,screen);
      }
    }
  }else{
    box(cx,0,w,.48,0,.027,0x493a36);
    for(const side of [-1,1])box(cx,.224*side,w,.024,.027,.036,metal);
    for(let i=0;i<3;i++){
      const x=cx+w*(i-1)*.28;
      disk(x,0,.027,.119,.07,cream);
      disk(x,0,.097,.14,.045,0xe2d5bc);
      disk(x,0,.142,.122,.005,i===0?0x85442b:i===1?0xabb763:cream);
    }
  }
}

export function tableDetails(boxAt,ip,lcyl,y,u,v,kind,name,index){
  const cafe=kind==='cafe', steak=name.includes('아웃백');
  for(const side of [-1,1]){
    const a=u+.196*side, b=v-.01;
    const disk=(x,z,h,r,d,m)=>lcyl(...ip(a+x,b+z),y+.756+h,r,d,m,{solid:false,seg:9});
    disk(0,0,0,.129,.019,0xf3eee3);
    const cupZ=.225*side;
    disk(0,cupZ,0,.046,.108,cafe?0xf7f1e4:0xb2c1c5);
    disk(0,cupZ,.108,.039,.003,cafe?0x512e21:0x7a9ca2);
    for(const off of [-.018,.016])boxAt(a-side*.153+off,v,.011,.23,y+.756,.012,0xbfb396,{solid:false});
    if((index+(side>0?1:0))%3!==0)continue;
    if(steak || cafe){
      boxAt(a,b,.16,.098,y+.776,.039,steak?0x6a3b2a:0xc3844b,{solid:false});
      for(const x of [-.051,0,.051])boxAt(a+x,b,.012,.09,y+.815,.004,steak?0x382017:0xfae4b7,{solid:false});
      disk(0,.076,.02,.036,.035,steak?0x88a843:0x96432b);
    }else{
      disk(0,0,.019,.093,.052,0x374047);
      disk(0,0,.071,.11,.033,0x414644);
      disk(0,0,.104,.099,.003,index%2?0xc88639:0xb05f33);
      disk(.013,.018,.108,.046,.013,0x8fa456);
    }
  }
}

export function stockShelves(boxAt,y,um,w,v,dv,beauty){
  if(w<.7)return;
  const box=(x,z,a,b,h,d,m)=>boxAt(um+x,v+dv*z,a,b,y+h,d,m,{solid:false});
  const n=Math.max(3,Math.min(26,Math.floor(w/.195))),width=Math.min(w/n*.76,.224);
  const tones=beauty?[0xf0d4ce,0xe3b9ac,0x856264,0xecd7a0]:[0x718c91,0xd09460,0x993734,0x534d50,0xb8b993];
  for(let row=0;row<4;row++){
    const h=.274+row*.42;
    box(0,.38,w,.29,h-.045,.045,0x857566);
    for(let i=0;i<n;i++){
      const a=w*((i+.5)/n-.5),b=(Math.floor(i/3)+2*row)%tones.length;
      const height=.168+.037*(b%4);
      box(a,.374,width,.157,h,height,tones[b]);
      box(a,.456,width*.71,.01,h+.052,.069,0xf4eade);
      if(beauty)box(a,.374,width*.66,.12,h+height,.047,0x4a3937);
      if(i%3===1)box(a,.531,.108,.018,h-.04,.039,0xf8e5b6);
    }
  }
}
