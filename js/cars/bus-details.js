// Details attached to the exported Blender shell. The glass remains its own
// reflective surface underneath the seals. Everything here goes into either
// the existing trim or rotating tyre geometry, with no new draw calls.
import { WHITE_UV } from './materials.js';

export function busDetails(THREE,kind,vehicle,parts,mat,glow,uv) {
  const [width,H,length] = vehicle.size, W=width/2, L=length/2;
  const coach=kind==='bus', service=coach ? 2 : kind==='minibus' ? 1 : 0;
  const bays=coach ? 8 : service ? 5 : 7, step=.91*length/bays;
  const sill=H*(coach ? .49 : .4), wheelbase=vehicle.contacts[1];
  const trim=parts[1], shade=new THREE.Color();
  const rubber=0x131a20, graphite=0x344148, alloy=0xb4bfc4, white=0xf0f2ed, amber=0xffab33;
  const light=[[0,0,0],[1.8,1.7,1.45],[2.3,.035,.015],[1,1,1],[.7,.3,.04]];
  const signX=1024+340*service;
  const led=[(signX+3)/2048,451/1024,(signX+337)/2048,509/1024];
  const badge=[led[0],387/1024,led[2],445/1024];
  // The forward door shares an edge with the window over the axle. Move
  // that division on the exported glazing and on the seals drawn below.
  const nose=.91*L, split=nose-step, prev=split-step;
  const division=wheelbase+.52;
  const adjust = z => z<split ? prev+(division-prev)*(z-prev)/step : nose-(nose-division)*(nose-z)/step;
  const P=trim.positions;
  for(let k=0;k<P.length;k+=3) {
    if(P[k]<-W*.96 && P[k+1]>.47 && P[k+2]>=prev && P[k+2]<=nose) P[k+2]=adjust(P[k+2]);
  }

  // u increases towards the viewer's right on every face. The side panels
  // taper onto the front and rear corners with the body.
  function face(side,end,u,y,depth) {
    if (end) return [end*u,y,end*(L+depth)];
    const z=-side*u;
    const taper=Math.max(0,(z-.93*L)/(.07*L),(-z-.954*L)/(.046*L));
    return [side*(W*(1-.09*taper)+depth),y,z];
  }
  function panel(side,end,u,y,w,h,depth,colour,lamp=0,map=null,lean=0) {
    shade.setHex(colour);
    const metal=colour===alloy;
    for (const [a,b] of [[0,0],[1,0],[1,1],[1,1],[0,1],[0,0]]) {
      trim.positions.push(...face(side,end,u+(a-.5)*w,y+(b-.5)*h+(a-.5)*lean,depth));
      trim.colors.push(shade.r,shade.g,shade.b);
      if (map) uv.push(map[2*a],map[2*b+1]); else uv.push(...WHITE_UV);
      mat.push(metal ? .22 : lamp ? .13 : .6,metal ? 1 : 0,lamp,map===led ? 2 : 0);
      glow.push(...(map===led ? [1.1,1,.85] : light[lamp]));
    }
  }
  for (const side of [-1,1]) {
    const strip=(...a)=>panel(side,0,...a);
    // Seals, upper sliding windows and a pair of split glazed doors.
    for(let i=0;i<bays;i++) {
      const front=side<0 && i<=1;
      const span=front ? (i===0 ? nose-division : division-prev) : step;
      const u=front ? (division+(i===0 ? nose : prev))/2 : side*(i+.5-bays/2)*step;
      const door=side===-1 && (i===0 || (!coach && i===Math.floor(bays/2)));
      const bottom=door ? .44 : sill, top=H-.245;
      const h=top-bottom;
      for (const edge of [-1,1]) strip(u+edge*span*.475,bottom+h/2,.075,h,.033,rubber);
      strip(u,top,span,.065,.034,rubber);
      strip(u,bottom,span,.062,.034,rubber);
      if (door) {
        strip(u,bottom+h/2,.065,h,.035,rubber);
        strip(u,.52,span-.08,.05,.037,amber);
        strip(u,sill,span-.08,.065,.036,rubber);
        for (const half of [-1,1]) {
          strip(u+half*span*.24,.85,span*.36,.41,.035,0x24323e);
          strip(u+half*.085,1.46,.021,.41,.037,alloy);
        }
      } else {
        strip(u,top-.33,span-.06,.032,.025,rubber);
        strip(u+.09,top-.17,.035,.32,.026,rubber);
        strip(u,sill-.064,span,.055,.026,white);
      }
    }
    strip(0,H-.17,1.84*L,.052,.03,alloy);
    strip(0,.41,2*(wheelbase-.5),.072,.018,graphite);
    for (const sign of [-1,1]) strip(sign*(division+nose)/2,.41,nose-division,.072,.018,graphite);
    strip(-side*L*.33,sill-.31,Math.min(1.95,L*.37),.335,.033,0xffffff,0,badge);
    // Engine ventilation bank, lower access covers and amber clearance lamps.
    const vent=side*L*.84;
    strip(vent,sill-.39,L*.14,.46,.019,rubber);
    for (let i=0;i<7;i++) strip(vent,sill-.564+.057*i,L*.134,.022,.024,graphite);
    for (const t of [-.84,-.46,.42,.83]) strip(t*L,.555,.126,.054,.036,amber,4);
    for (const t of [-.46,-.19,.19,.46]) strip(t*L,.75,.014,.57,.016,graphite);
    // Thin wheel-arch surrounds, just behind the outboard tyre face.
    for (const axle of [-wheelbase,wheelbase]) {
      for(let i=0;i<16;i++){
        const a=i*Math.PI/16,b=(i+1)*Math.PI/16;
        const arc=(t,r)=>face(side,0,axle+r*Math.cos(t),.45+r*Math.sin(t),.009);
        shade.setHex(rubber);
        for (const point of [arc(a,.445),arc(a,.51),arc(b,.51),arc(b,.51),arc(b,.445),arc(a,.445)]) {
          trim.positions.push(...point); trim.colors.push(shade.r,shade.g,shade.b);
          uv.push(...WHITE_UV); mat.push(.7,0,0,0); glow.push(0,0,0);
        }
      }
    }
  }
  const front=(...a)=>panel(0,1,...a), rear=(...a)=>panel(0,-1,...a);
  front(0,H-.29,width*.78,.284,.047,0xffffff,4,led);
  rear(0,H*.73,width*.65,.245,.036,0xffffff,4,led);
  front(0,.96,width*.855,.067,.042,rubber);
  front(0,.904,width*.84,.028,.043,alloy);
  front(0,.744,width*.39,.143,.035,rubber);
  for(let i=0;i<3;i++) front(0,.695+i*.043,width*.375,.012,.041,alloy);
  rear(0,.99,width*.62,.42,.025,rubber);
  for(let i=0;i<7;i++) rear(0,.826+i*.053,width*.61,.019,.028,graphite);
  rear(0,.461,width*.86,.064,.024,alloy);
  for(const side of [-1,1]) {
    const x=side*W;
    front(x*.86,H*.59,.057,H*.47,.045,rubber);
    front(x*.42,1.16,.84,.024,.046,rubber,0,null,.095);
    front(x*.68,.687,.54,.303,.044,rubber);
    front(x*.68,.773,.486,.036,.05,white,1);
    front(x*.58,.655,.195,.097,.052,0xf3f6ff,1);
    front(x*.759,.655,.137,.097,.052,alloy);
    front(x*.855,.677,.043,.166,.052,amber,4);
    rear(x*.799,.94,.182,.85,.04,rubber);
    for(let i=0;i<3;i++) rear(x*.799,.775+i*.105,.131,.083,.046,0xc51620,2);
    rear(x*.799,.64,.131,.069,.046,white,3);
    rear(x*.799,1.19,.131,.058,.046,amber,4);
    rear(x*.799,1.061,.131,.044,.046,0xd11b20,2);
  }

  // Recessed studs on the prototype wheel rotate with every instance.
  const wheel=parts[2];
  if (!wheel) return;
  function disk(y,z,r,x,colour,n) {
    shade.setHex(colour);
    const p=a=>[x,y+r*Math.cos(a),z+r*Math.sin(a)];
    for (let i=0;i<n;i++) {
      wheel.positions.push(x,y,z,...p(2*Math.PI*i/n),...p(2*Math.PI*(i+1)/n));
      for (let j=0;j<3;j++) wheel.colors.push(shade.r,shade.g,shade.b);
    }
  }
  disk(.45,0,.197,.066,graphite,16);
  for (let i=0;i<8;i++) {
    const a=i*Math.PI/4;
    disk(.45+.151*Math.sin(a),.151*Math.cos(a),.027,.067,alloy,6);
  }
  disk(.45,0,.098,.068,alloy,12);
}
