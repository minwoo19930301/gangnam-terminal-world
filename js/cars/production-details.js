// Original Korea-market-inspired design study. Each car owns a 3D lamp layout,
// bumper silhouette and side hardware. No real model, badge or artwork is copied.
// Co-ordinates are normalized across each bumper; segments follow the curved shell.
const full = (y) => [[-.91,y],[0,y],[.91,y]];
const one = (...p) => [p];
const tiers = (...p) => p.map(([x0,x1,y]) => [[x0,y],[x1,y]]);
const pixels = (y,x0=.47,n=4,dx=.102) => tiers(...Array.from({length:n},(_,i)=>[x0+dx*i,x0+dx*i+.053,y]));
const tail = {
  boomerang: one([.38,.48],[.62,.50],[.79,.67],[.89,.73],[.98,.76]),
  separated: one([.39,.83],[.85,.82],[.86,.33],[.59,.27]),
  c: one([.43,.8],[.86,.8],[.88,.25],[.52,.24]),
};
const DESIGN = {
  car:       {front:one([.35,.72],[.68,.69],[.91,.89]),rear:tail.boomerang, nose:'slats', valance:'lip', flank:'belt', rim:'machined'},
  hatch:     {front:one([.49,.50],[.61,.52],[.83,.84]),rear:one([.85,.25],[.86,.92],[.72,.97]), nose:'smile', valance:'single', flank:'rubstrip',rim:'flower'},
  suv:       {front:one([.44,.87],[.86,.86],[.85,.24]),rear:tail.separated, nose:'crossbar', valance:'shield', flank:'rocker',rim:'graphite'},
  executive: {front:tiers([.45,.89,.82],[.45,.89,.59]),rear:tiers([.41,.9,.80],[.42,.9,.55]), nose:'crest', valance:'dual', flank:'chrome', rim:'turbine'},
  grandSuv:  {front:[full(.91)], rear:one([.88,.32],[.87,.88],[.75,.88]), nose:'bridge', valance:'shield', flank:'chrome',rim:'diamond',frontFull:true},
  sportback: {front:one([.47,.84],[.85,.88],[.91,.66]), rear:[full(.78),...one([.86,.78],[.8,.31],[.58,.3])], nose:'wing', valance:'diffuser', flank:'aero',rim:'y',rearFull:true},
  cityEv:    {front:[...pixels(.74),...pixels(.47,.49,3)],rear:[...pixels(.83),...pixels(.43,.53,3)], nose:'sealed', valance:'sealed', flank:'rubstrip',rim:'aero', pixel:true},
  squareSuv: {front:[...one([.50,.48],[.81,.48]),...one([.65,.25],[.65,.84])],rear:[...one([.49,.58],[.86,.58]),...one([.68,.29],[.68,.88])], nose:'slots', valance:'guard', flank:'step',rim:'offroad', square:true},
  familyMpv: {front:one([.87,.22],[.87,.88],[.61,.92]),rear:[full(.86),...one([.86,.86],[.86,.23])],nose:'lattice',valance:'concealed',flank:'slider',rim:'multi',rearFull:true},
  touring:   {front:one([.40,.67],[.71,.68],[.87,.87],[.9,.62]),rear:one([.76,.31],[.79,.98],[.56,.98]), nose:'two', valance:'dual',flank:'rail',rim:'cross'},
};
export const EXTERIOR_DESIGN = Object.freeze(DESIGN);
export const carExterior = (s) => DESIGN[s.taxiPlate ? 'car' : s.type] || DESIGN.car;
const W=[1,1,1], BLACK=[.012,.014,.017], HOUSING=[.085,.096,.11], GLASS=[.28,.29,.31], RED=[.19,.006,.009], SMOKED_RED=[.064,.003,.007], GRAY=[.26,.28,.30], CHROME=[.53,.57,.61];
const mix=(a,b,t)=>a+(b-a)*t;

// A chamfered light guide extruded into a backing on the cap, with enough samples
// to hug the front/rear curvature. End seams are intentionally independent of paint.
export function addLightArchitecture(THREE,k) {
  const {s,parts,zF,zR,jS1,lvl}=k, design=carExterior(s);
  const V=new THREE.Vector3(), n=new THREE.Vector3(), anchors={head:[],tail:[]};
  const frontCap=k.caps[1], rearCap=k.caps[-1];
  k.surf(zF-.003,jS1+.30,V);
  const f1=Math.min(frontCap.yTop-.04,V.y-.007), f0=f1-(design.square?.25:design.pixel?.222:s.style==='suv'?.202:.155);
  k.surf(zR+.003,jS1+.66,V);
  const r1=Math.min(rearCap.yTop-.04,V.y-.004), r0=r1-(design.square?.225:s.style==='suv'?.24:.205);
  // Each strip samples the cap at its OWN height. Taking the minimum width over
  // a whole lamp (usually the rolled hood or trunk) pulls the entire fascia inward.
  const point=(end,x,v)=>{
    const [bot,top,cap]=end>0?[f0,f1,frontCap]:[r0,r1,rearCap];
    const y=mix(bot,top,v), w=Math.max(.02,cap.xe(y)-.002);
    return [x*w,y];
  };
  const caseW=(end,side,a,b,off,col,slot,shape)=>{
    const cap=k.caps[end], g=parts.get(slot), ids=[], rows=[2,3,8][lvl], cols=[3,7,12][lvl];
    const flip=end*side<0;
    for(let j=0;j<=rows;j++){
      const v=mix(a,b,j/rows), c=shape(j/rows);
      for(let i=0;i<=cols;i++){
        const u=mix(c[0],c[1],i/cols)*side,[x,y]=point(end,u,v);
        // Round the clear cover where it meets its surround. A hard step in
        // the normal made every lens look flat from the chase camera.
        const edge = Math.pow(2*j/rows-1,4);
        cap.nAt(x,y,n);
        if (slot==='lens') { n.y += .42*edge*Math.sign(2*j-rows); n.normalize(); }
        ids.push(g.v(x,y,cap.zAt(x,y)+end*(off-.001*edge)*[3,2,1.4][lvl],n.x,n.y,n.z,col));
      }
    }
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=ids[j*(cols+1)+i], b=ids[j*(cols+1)+i+1], c=ids[(j+1)*(cols+1)+i+1], d=ids[(j+1)*(cols+1)+i];
      if(flip)g.quad(a,d,c,b);else g.quad(a,b,c,d);
    }
  };
  const housing=(end,side)=>{
    const box=design.pixel || design.square;
    const round=(t)=>Math.pow(2*t-1,2);
    const plan=(t)=>[.36+(.09+(box?.06:0))*round(t),1-.014*round(t)];
    const bezel=(t)=>[.37+(.095+(box?.06:0))*round(t),.999-.013*round(t)];
    caseW(end,side,.08,.95,.005,BLACK,'matte',plan);
    caseW(end,side,.115,.915,.007,end>0?HOUSING:SMOKED_RED,'lens',bezel);
    // Follow the true side shell beyond the cap seam (not a panel drawn flat on
    // the nose). Production lamps carry a corner reflector/optic into the fender.
    const reach=(end>0?{
      car:.42,hatch:.35,suv:.36,executive:.33,grandSuv:.29,sportback:.43,cityEv:.22,
      squareSuv:.19,familyMpv:.28,touring:.38,
    }:{
      car:.40,hatch:.30,suv:.36,executive:.34,grandSuv:.32,sportback:.40,cityEv:.19,
      squareSuv:.20,familyMpv:.26,touring:.29,
    })[s.taxiPlate?'car':s.type];
    const zTip=end>0?zF:zR,zAway=zTip-end*reach, zMin=Math.min(zTip,zAway),zMax=Math.max(zTip,zAway);
    const upper=k.jS1+(end>0?.23:.55);
    const tipY=(end>0?f0:r0)+.021;
    const bottom=k.rowAtY(zTip,tipY);
    const ax=(t)=>end>0?t:1-t, low=(t)=>mix(upper-.20,bottom,ax(t)**.72);
    const top=(t)=>mix(upper-.06,upper,ax(t));
    const tint=end>0?HOUSING:SMOKED_RED;
    k.patch(parts.get('matte'),zMin,zMax,t=>low(t)-.09,t=>top(t)+.08,[2,4,14][lvl],2,.004,BLACK,side);
    k.patch(parts.get('lens'),zMin,zMax,low,top,[2,4,14][lvl],2,.006,tint,side);
    const trace0=(t)=>mix(low(t),top(t),end>0?.72:.62);
    const trace1=(t)=>mix(low(t),top(t),end>0?.94:.88);
    k.patch(parts.get(end>0?'lamp_drl':'lamp_tail'),zMin,zMax,trace0,trace1,[2,4,14][lvl],1,.008,W,side);
  };
  const stroke=(end,slot,path,hw,off,col)=>{
    const c=k.caps[end], g=parts.get(slot), spans=[];
    for (let i=0;i<path.length-1;i++) {
      const [a,b]=[path[i],path[i+1]].map(([x,y])=>point(end,x,y));
      const dx=b[0]-a[0],dy=b[1]-a[1],distance=Math.hypot(dx,dy);
      if(distance<1e-5)continue;
      const steps=Math.max(1, Math.ceil(distance/[.135,.086,.053][lvl])), vx=-dy/distance*hw,vy=dx/distance*hw;
      const ids=[];
      for(let j=0;j<=steps;j++) for(const q of [-1,1]){
        const t=j/steps,y=mix(a[1],b[1],t)+q*vy,x=mix(a[0],b[0],t)+q*vx;
        c.nAt(x,y,n);
        ids.push(g.v(x,y,c.zAt(x,y)+end*off*[3,2,1.4][lvl],n.x,n.y,n.z,col));
      }
      for(let j=0;j<steps;j++) {
        const a=ids[2*j],b=ids[2*j+1],c=ids[2*j+2],d=ids[2*j+3];
        if(end>0)g.quad(a,c,d,b);else g.quad(a,b,d,c);
      }
      if(i) {
        const [a,b]=spans;
        if(end>0){g.quad(a,ids[0],ids[1],b);g.quad(b,ids[1],ids[0],a);}
        else {g.quad(a,b,ids[1],ids[0]);g.quad(b,a,ids[0],ids[1]);}
      }
      spans.splice(0,2,...ids.slice(-2));
    }
  };
  const light=(end,path,wide)=>
    {stroke(end,'trim',path,wide+.014,.006,BLACK);stroke(end,'lens',path,wide+.004,.008,end>0?HOUSING:SMOKED_RED);
    stroke(end,end>0?'lamp_drl':'lamp_tail',path,wide,.011,W);};
  for (const [end,key,isFull] of [[1,'front',design.frontFull],[-1,'rear',design.rearFull]]) {
    for(const side of [-1,1]) housing(end,side);
    if(isFull)light(end,design[key][0],end>0?.010:.015);
    for(const side of [-1,1]) {
      const mirror=(p)=>p.map(([x,y])=>[x*side,y]);
      const paths=isFull?design[key].slice(1):design[key];
      for(const p of paths)light(end,mirror(p),design.pixel?.013:end>0?.009:design.nose==='crest'?.009:.016);
      if(end===1) {
        // Separate road beam below the DRL so it reads as optics within a dark pocket, not a painted logo.
        const box=design.square || design.pixel, double=s.type==='executive'||s.type==='grandSuv';
        const [x,y]=point(1,(box?.75:.77)*side,box?.15:.34);
        const radius=box?.032:double?.039:.041;
        if(box){
          k.capPatch(parts.get('trim'),1,x-.077,x+.077,y-.040,y+.038,2,1,.010,BLACK);
          k.capPatch(parts.get('lamp_head'),1,x-.045,x+.045,y-.013,y+.016,2,1,.013,W);
        } else for(const dx of double?[-.049,.049]:[0]) {
          k.capDisc(parts.get('trim'),1,x+dx,y,radius+.009,[7,9,12][lvl],.010,0,[[0,BLACK],[1,BLACK]]);
          k.capDisc(parts.get('lens'),1,x+dx,y,radius,[7,9,12][lvl],.012,0,[[0,GLASS],[.83,HOUSING],[1,GLASS]]);
          k.capDisc(parts.get('lamp_head'),1,x+dx,y,radius*.58,[6,8,10][lvl],.013,.004,[[0,W],[.68,W],[1,GLASS]]);
        }
        stroke(1,'lamp_ind',mirror([[.83,.11],[.91,.12]]),.01,.012,W);
        anchors.head.push([x,y,zF+.16]);
      } else {
        stroke(-1,'lamp_brake',mirror([[.50,.33],[.69,.34],[.87,.44]]),.011,.015,W);
        stroke(-1,'lamp_ind',mirror([[.71,.19],[.88,.22]]),.007,.012,W);
        stroke(-1,'lamp_rev',mirror([[.45,.19],[.56,.20]]),.009,.012,W);
        if (lvl && design===DESIGN.car) {
          for (let i=0;i<6;i++) {
            const u = .51+i*.059;
            stroke(-1,'lens',mirror([[u,.62+i*.017],[u+.026,.80+i*.007]]),.008,.009,RED);
          }
          stroke(-1,'metal',mirror([[.42,.82],[.56,.85],[.82,.86]]),.003,.011,CHROME);
        }
        const [x,y]=point(-1,side*.72,.66);
        anchors.tail.push([x,y,zR-.1]);
      }
    }
  }
  anchors.tailY=[r0,r1]; anchors.tailXi=point(-1,.45,.70)[0];
  if (design===DESIGN.car) {
    // Recessed rear light bar with an unbroken line across the boot lid.
    const y=point(-1,0,.48)[1], w=point(-1,.41,.48)[0];
    k.capPatch(parts.get('lens'),-1,-w,w,y-.022,y+.02,6,1,.008,SMOKED_RED);
    k.capPatch(parts.get('lamp_tail'),-1,-w,w,y-.005,y+.005,6,1,.011,[.5,.5,.5]);
  }
  // Preserve the upper stop lamp and the driven car's separately addressable light slots.
  if(lvl) k.capPatch(parts.get('lamp_brake'),-1,-.13,.13,r1+.018,r1+.034,2,1,.01,W);
  return anchors;
}

export function addExteriorHardware(THREE,k,anchors) {
  const {s,parts,caps,lvl}=k, d=carExterior(s), f=caps[1], r=caps[-1];
  const patch=(slot,e,x0,x1,y0,y1,depth,color)=>k.capPatch(parts.get(slot),e,x0,x1,y0,y1,4,1,depth,color);
  const fy=f.yBot+.065, maxW=Math.min(.68,f.xe(fy+.085)-.07);
  const ry=r.yBot+.043, rearW=Math.min(.72,r.xe(ry+.102)-.055);
  if(maxW>.25) {
    const lip=d.nose==='sealed'?.27:d.nose==='slats'?.54:maxW;
    patch('matte',1,-lip,lip,fy,fy+.047,.009,BLACK);
    if(lvl && ['slats','crossbar','lattice','two'].includes(d.nose)){
      for(let j=0;j<3;j++){
        const y=fy+.009+j*.015;
        patch('metal',1,-lip*.91,lip*.91,y,y+.006,.010,GRAY);
      }
    }
    if(['wing','slots','bridge','lattice','smile'].includes(d.nose))for(const side of [-1,1]) {
      const X=(x)=>side>0?[x,maxW]:[-maxW,-x];
      patch('trim',1,...X(maxW*.75),fy+.065,fy+(d.nose==='slots'?.19:.125),.007,W);
      patch('metal',1,...X(maxW*.85),fy+.062,fy+.075,.009,GRAY);
    }
    if(d.nose==='sealed'){
      // A charge-door perimeter following the fascia, not a dark "grille" painted over an EV.
      const y=anchors.head[0][1]-.046, x=.23;
      patch('matte',1,x,x+.119,y,y+.007,.005,GRAY);
      patch('matte',1,x,x+.006,y,y+.069,.005,GRAY);
      patch('matte',1,x+.113,x+.119,y,y+.069,.005,GRAY);
      patch('matte',1,x,x+.119,y+.063,y+.069,.005,GRAY);
    }
  }
  if(rearW>.2){
    const height=['guard','diffuser','shield'].includes(d.valance)?.104:.062;
    patch('matte',-1,-rearW,rearW,ry,ry+height,.009,BLACK);
    if(['guard','shield','lip'].includes(d.valance)){
      const w=d.valance==='guard'?rearW*.89:d.valance==='shield'?rearW*.62:rearW*.99;
      patch('metal',-1,-w,w,ry+.013,ry+.035,.011,GRAY);
    }
    if(['dual','single','diffuser'].includes(d.valance))for(const sgn of d.valance==='single'?[1]:[-1,1]){
      const x=(rearW-.13)*sgn;
      patch('metal',-1,x-.082,x+.082,ry+.016,ry+.058,.012,CHROME);
      patch('trim',-1,x-.065,x+.065,ry+.026,ry+.051,.014,W);
    }
    if(d.valance==='diffuser'&&lvl)for(let i=-2;i<=2;i++)
      patch('trim',-1,i*.091-.008,i*.091+.008,ry,ry+.098,.013,W);
  }
  // The number plate and deck mouldings are separately shaped rather than leaving
  // every tailgate with the same floating white plate on a painted panel.
  const plateY=anchors.tailY[0]+(anchors.tailY[1]-anchors.tailY[0])*.25-.13;
  const pocketY=Math.max(ry+.11,plateY);
  const [pocketW,pocketH,finish]=({
    lip:[.35,.076,'metal'], single:[.31,.067,'trim'], shield:[.42,.099,'trim'], dual:[.39,.076,'metal'],
    diffuser:[.46,.079,'trim'],sealed:[.36,.092,'trim'],guard:[.29,.119,'matte'],
    concealed:[.53,.078,'trim'],
  })[d.valance];
  const pocketEdge=Math.min(pocketW,r.xe(pocketY+pocketH)-.02);
  if(pocketEdge>.27){
    // This layer sits underneath the existing legal-size plate, not over its atlas.
    const g=parts.get('matte'), n=new THREE.Vector3(), rows=[1,2,5][lvl], cols=[4,8,12][lvl];
    const start=g.count;
    for (let j=0;j<=rows;j++) {
      const t=j/rows, y=pocketY+pocketH*(2*t-1);
      const width=mix(s.taxiPlate?.213:.272,pocketEdge,Math.sin(t*2.1));
      for (let i=0;i<=cols;i++) {
        const u=i/cols, x=width*(2*u-1);
        r.nAt(x,y,n);
        g.v(x,y,r.zAt(x,y)-.004*[3,2,1.4][lvl],n.x,n.y,n.z,BLACK);
        const b=start+j*(cols+1)+i;
        if (i && j) g.quad(b-cols-2,b-1,b,b-cols-1);
      }
    }
    const w=pocketEdge*.92;
    patch(finish,-1,-w,w,pocketY+pocketH-.011,pocketY+pocketH,.006,finish==='metal'?CHROME:W);
  }
  if (lvl && d.valance==='lip') {
    for (const side of [-1,1]) {
      const x=side*rearW*.83, y=ry+.09;
      patch('trim',-1,x-.063,x+.063,y-.014,y+.014,.005,W);
      patch('lens',-1,x-.055,x+.055,y-.008,y+.008,.008,RED);
      if (lvl===2) for (const u of [.35,.81]) {
        k.capDisc(parts.get('trim'),-1,side*u*rearW,ry+.05,.012,10,.005,.001,[[0,GRAY],[.75,GRAY],[1,BLACK]]);
      }
    }
  }
  if(['guard','shield','concealed','diffuser'].includes(d.valance))for(const side of [-1,1]){
    const xs=(a,b)=>side>0?[a,b]:[-b,-a];
    const c=Math.min(rearW,.67),bY=ry+.127;
    patch('trim',-1,...xs(c-.155,c+.025),bY,bY+.030,.008,W);
    patch('lens',-1,...xs(c-.135,c+.005),bY+.007,bY+.024,.010,RED);
  }
  // The flagship has a separate two-tier repeater just behind the front
  // wheel, not a bright sticker floating on the door. Same trim/lens batches.
  if(s.type==='executive'&&lvl){
    for(const side of [-1,1]) for(const [drop,shorten] of [[.069,0],[.107,.027]]){
      const z0=k.zD0+.034+shorten,z1=k.zD0+.235-shorten;
      const strip=(slot,ht,off,color)=>{
        const row=(t,dy)=>{
          const z=mix(z0,z1,t);
          const bevel=.42+.58*Math.min(1,t*6,(1-t)*6);
          return k.rowAtY(z,k.belt(z)-drop+dy*bevel);
        };
        k.patch(parts.get(slot),z0,z1,t=>row(t,-ht),t=>row(t,ht),lvl===2?5:3,1,off,color,side);
      };
      strip('matte',.012,.004,BLACK);
      strip('lens',.007,.007,[.21,.24,.26]);
      // Clear, unlit guides; the parked and traffic instances don't blink these.
      strip('metal',.0038,.010,[.36,.39,.42]);
    }
  }
  if(!lvl)return;
  if(s.type==='familyMpv') {
    // A satin C-pillar buckle distinguishes the passenger and cargo
    // glazing, using Kia's family-MPV construction as a visual reference.
    const nz=lvl===2?6:4, nr=lvl===2?8:5;
    const p=new THREE.Vector3(),n=new THREE.Vector3();
    const centre=k.zD2-.09, face=[.52,.56,.59], seal=[.064,.074,.082];
    for(const side of [-1,1]){
      const patchPillar=(g,margin,bottom,top,off,col,bevel)=>{
        const ids=[];
        for(let row=0;row<=nr;row++){
          const h=row/nr,rf=mix(k.jBelt+bottom,k.jRail-top,h);
          const hm=mix(.127,.072,h)+margin;
          for(let a=0;a<=nz;a++){
            const w=a/nz, edge=Math.min(1,w*5,(1-w)*5,h*6,(1-h)*6);
            const z=centre+mix(-.048,.066,h)+(2*w-1)*hm;
            k.surf(z,rf,p,side);k.surfN(z,rf,n,side);
            p.addScaledVector(n,off+bevel*edge);
            const tint=.86+.14*edge;
            ids.push(g.v(p.x,p.y,p.z,n.x,n.y,n.z,col.map(c=>c*tint)));
          }
        }
        for(let r=0;r<nr;r++)for(let a=0;a<nz;a++){
          const i=r*(nz+1)+a,j=i+nz+1;
          if(side>0)g.quad(ids[i],ids[j],ids[j+1],ids[i+1]);
          else g.quad(ids[i],ids[i+1],ids[j+1],ids[j]);
        }
      };
      patchPillar(parts.get('matte'),.014,.05,.05,lvl===2?.006:.016,seal,.002);
      patchPillar(parts.get('metal'),0,.15,.14,lvl===2?.013:.024,face,.007);
    }
  }
  const molding = {
    belt:[.035,.012,'metal',GRAY],rubstrip:[.20,.031,'trim',W],rocker:[.27,.041,'trim',W],
    chrome:[.246,.023,'metal',CHROME],aero:[.26,.032,'trim',W],step:[.305,.044,'matte',BLACK],
    slider:[.033,.017,'trim',W],rail:[.232,.017,'metal',GRAY],
  }[d.flank];
  const [drop,hw,slot,color]=molding;
  for (const side of [-1,1]){
    const start=d.flank==='slider'?k.zBp-.15:k.zD0-.16, end=k.zD2+.11;
    if(start-end<.16)continue;
    const nodes=[];
    for(let i=0;i<=14;i++){
      const z=mix(end,start,i/14);
      // A recessed sliding-door track sits under the window; other accents lie on the lower door.
      const y=d.flank==='slider'?k.belt(z)-.075:d.flank==='belt'?k.belt(z)-.105:k.s.yb+drop+.018*Math.sin(Math.PI*i/14);
      const row=k.rowAtY(z,y), p=new THREE.Vector3(), n=new THREE.Vector3();
      k.surf(z,row,p,side); k.surfN(z,row,n,side); nodes.push({p,n});
    }
    k.ribbon(parts.get(slot),nodes,hw,.012,color);
  }
}

export const WHEEL_DESIGN = {
  machined:[0,.044,.62,.012,[.55,.57,.59]], flower:[.08,.055,.76,.019,[.59,.62,.66]],
  graphite:[-.13,.058,.60,.008,[.24,.27,.3]], turbine:[.11,.028,.75,.018,[.80,.82,.85]],
  diamond:[-.13,.046,.66,.022,[.40,.43,.46]], y:[.18,.058,.46,.021,[.35,.37,.40]],
  aero:[-.18,.027,1.16,.008,[.41,.46,.52]], offroad:[.08,.064,1.15,.013,[.25,.27,.28]],
  multi:[.05,.05,.42,.01,[.62,.64,.66]], cross:[-.09,.040,.79,.012,[.56,.61,.68]],
};
