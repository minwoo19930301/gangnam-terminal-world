// Repeating material swatches. Dimensions are metres on the building.
// The random stream belongs to the finish so distant districts agree at seams.
function sequence(seed) {
  return () => (seed = (seed*16807)%2147483647)/2147483647;
}
function rect(g,colour,x,y,w,h) {
  g.fillStyle = colour;
  g.fillRect(x,y,w,h);
}

function fade(g,x,y,w,h,stops,across=false) {
  const gradient = g.createLinearGradient(x,y,x+(across?w:0),y+(across?0:h));
  for (const [key,colour] of stops) gradient.addColorStop(key,colour);
  rect(g,gradient,x,y,w,h);
}

// Pores vary from pinholes to larger fired inclusions. Fine horizontal
// striations on the face of a brick follow the extrusion direction.
export function cladding(g,w,h,{cols,rows,palette,joint,brick=false,seed=181,depth=1}) {
  const rand=sequence(seed);
  const dx=w/cols, dy=h/rows, gap=brick?dy*.095:Math.max(.63,dx*.019);
  rect(g,joint,0,0,w,h);
  for(let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const x=(i+(brick && j%2 ? .5:0))*dx, y=j*dy;
    const colour=palette[Math.floor(rand()*palette.length)];
    for(let left=x;left+dx>0;left-=w){
      const u=left+gap/2, v=y+gap/2, a=dx-gap, b=dy-gap;
      rect(g,colour,u,v,a,b);
      rect(g,'#49261c52',left,y,dx,.55*gap);
      rect(g,'#fff6dc4f',u,v,a,.7*depth);
      rect(g,'#443c3842',u,v+b-depth,a,depth);
      rect(g,'#3027292e',u+a-.8*depth,v,.8*depth,b);
      if(brick){
        for(let k=0;k<9;k++) rect(g, k%2 ? '#452a2628' : '#ffdbb823',
          u+a*rand()*.62, v+rand()*(b-1), a*(.08+rand()*.3), .45+rand()*.6);
      }else{
        rect(g,'#fffbef2b',u,v,.9*depth,b);
        rect(g,'#3328210a',u,v,a,b*.19);
      }
    }
  }
  // Rain collects below recessed panel joints. Streak widths vary at
  // two scales so they survive mipmapping without reading as tile grout.
  if (!brick) {
    for(let j=0;j<rows;j++) {
      for(let i=0;i<cols;i++){
        const x=i*dx+gap*.6,y=j*dy+gap*.6;
        fade(g,x,y,dx-gap,dy*.31,[[0,'#332d2a1c'],[1,'#5b585200']]);
        for(let k=0;k<4;k++) {
          const left=x+rand()*dx*.89;
          fade(g,left,y,.8+rand()*dx*.05,dy*(.11+.54*rand()),
            [[0,'#493f3617'],[.25,'#2429270e'],[1,'#41372900']]);
        }
      }
    }
  }
  for(const c of ['#1b151519','#f7f1de2a']) {
    g.fillStyle=c;
    for(let i=0;i<w*h/42;i++){
      const size=.5+1.6*rand()**3;
      g.fillRect(rand()*w,rand()*h,size*(brick?1.7:1),size);
    }
  }
}

// Sections measured within a single storey. The apartment opening matches
// the emissive panel mask, the sill and the recess are kept outside it.
const sections = {
  apt:     [6,  .06,.225,.88,.57,4,.71,'#d4d5d0'],
  office:  [3,  .01,.055,.98,.71,2,.78,'#768692'],
  hotel:   [3.6,.08,.07,.84,.79,3,.74,'#756e63'],
  oldshop: [3.6,.10,.18,.80,.53,3,.34,'#d1d4cd'],
  shop:    [4,  .055,.14,.89,.63,3,.28,'#47525a'],
  school:  [3.6,.07,.20,.86,.56,4,.37,'#e1e0d5'],
  blank:   [3],
};
const finishes={
  apt:{cols:2,rows:1,palette:['#dddcd7','#deddd9'],joint:'#aaa595'},
  office:{cols:2,rows:1,palette:['#40535f','#3f5162'],joint:'#28333f'},
  hotel:{cols:3,rows:3,palette:['#a79982','#ad9d88','#b4a48e'],joint:'#716956'},
  oldshop:{cols:15,rows:40,palette:['#a46d52','#965a45','#885240','#9c6149'],joint:'#b39884',brick:true},
  shop:{cols:4,rows:6,palette:['#bcb6ab','#c2bcb1','#b6afa3'],joint:'#79756e'},
  school:{cols:16,rows:40,palette:['#b29274','#bfa083','#bb9c7e','#bc9982'],joint:'#d7bdab',brick:true},
  blank:{cols:3,rows:5,palette:['#cac7bf','#c3beb8','#ccc6bb'],joint:'#988f80'},
};

// The deep reveal is underneath the metal sash, and the exterior guard is
// in front. Daylight and household changes are applied by the glass shader.
function elevation(type,g,w,h) {
  const [scale,u,v,a,b,n,rail,metal]=sections[type];
  cladding(g,w,h,finishes[type]);
  if(type==='blank') return [scale,1];
  const x=w*u,y=h*v,width=w*a,height=h*b,dx=width/n;
  const office=type==='office',apt=type==='apt';
  const sky=apt?'#8195a1':office?'#81a4b7':'#7293a3';
  // Edge seal, lit sill and deep outer reveals are wider than the sash.
  const reveal=apt?6:office?2:4;
  rect(g,'#f2eee3',x-reveal,y-reveal,width+2*reveal,height+2*reveal);
  rect(g,'#514c45',x-reveal,y-reveal,width+2*reveal,height+reveal);
  rect(g,'#847e74',x+width,y,reveal,height);
  rect(g,'#1a2730',x-3,y-3,width+6,height+6);
  // Warm inner jamb in the shaded side of the recess.
  rect(g,'#827f78',x+width,y,3,height);
  for(let i=0;i<n;i++){
    const l=x+dx*i;
    fade(g,l,y,dx,height,[[0,'#152333'],[.14,sky],[.52,'#587381'],[.84,'#364956'],[1,'#1e2d37']]);
    rect(g,['#1216232a','#34525703','#add7ed17','#24272b28'][i%4],l,y,dx,height);
    // Reflection of the companion wall and the ceiling light cove.
    rect(g,'#bacfd52a',l+.11*dx,y,.087*dx,height);
    rect(g,'#2230384a',l+.2*dx,y,.06*dx,height);
    rect(g,'#a5bbcf15',l+.56*dx,y,.36*dx,height);
    rect(g,'#dbdec85b',l+.12*dx,y+.12*height,.76*dx,1.6);
    if(!office && i===0) {
      for(let j=0;j<4;j++) rect(g,'#dedcc836',l+.05*dx*j,y,dx*.032,height);
    }
  }
  // In shop and office windows the interiors sit behind the reflected
  // parapets. Apartment glass gets its view-dependent layer at render time.
  if(!apt){
    const rand=sequence(317+n+width*13);
    const line=y+height*.57;
    for(let left=x;left<x+width;){
      const span=Math.min(x+width-left,width*(.13+rand()*.31));
      const top=line-height*(.02+.27*rand());
      rect(g,'#10243758',left,top,span,y+height-top);
      rect(g,'#0620314d',left,top,span*.22,y+height-top);
      rect(g,'#bfdae57a',left,top,span,1);
      for(let t=top+5;t<y+height-3;t+=8)
        rect(g,'#799db342',left+.27*span,t,.68*span,3);
      left+=span;
    }
    if(!office){
      const l=x+width-dx, drop=height*(type==='shop'?.28:.47);
      rect(g,'#e2d9c250',l,y,dx,drop);
      for(let j=4;j<drop;j+=4){
        rect(g,'#1b27333d',l,y+j,dx,1.2);
        rect(g,'#fff2ce2d',l,y+j+1.25,dx,1);
      }
      rect(g,'#263039ae',l,y+drop,dx,2);
    }
  }
  fade(g,x,y,width,.34*height,[[0,'#090e16e5'],[.38,'#17243265'],[1,'#15202b00']]);
  fade(g,x,y,.11*width,height,[[0,'#0d1419c3'],[1,'#09172400']],true);
  for(let i=0;i<=n;i++){
    const l=x+dx*i;
    rect(g,'#192933',l-2.5,y,5,height);
    rect(g,metal,l-1.7,y,2.1,height);
    rect(g,'#e1e5e6',l-1.7,y,.65,height);
    if(i && i<n) rect(g,'#0d192533',l+2,y,2,height);
  }
  for(const fraction of [0,rail,1]) {
    const line=y+fraction*height;
    rect(g,'#131e28',x,line-2,width,5);
    rect(g,metal,x,line-1.7,width,2.25);
    rect(g,'#ebeeed99',x,line-2,width,.8);
  }
  const sill=y+height+3;
  // Water marks concentrate under the drain channels at both ends.
  if(!office){
    const rand=sequence(6053);
    for(const end of [x,x+width]) for(let j=0;j<8;j++){
      fade(g,end-4+rand()*8,sill+2,.6+rand()*3,(h-sill-2)*(.24+.74*rand()),
        [[0,'#211b1530'],[.31,'#58473816'],[1,'#41321f00']]);
    }
  }
  rect(g,'#e5e3dd',x-3,sill,width+6,2);
  rect(g,'#827868',x-reveal,sill+2,width+2*reveal,2);
  fade(g,x-4,sill+2,width+8,h*.054,[[0,'#121724b6'],[.32,'#1719225d'],[1,'#13171800']]);
  if(apt){
    // The balcony cap projects over the pier and below the window.
    fade(g,0,y*.79,w,h*.097,[[0,'#10151bba'],[.39,'#131b2255'],[1,'#36373800']]);
    rect(g,'#182025b0',x,y+height*.6,width,3);
    rect(g,'#e4e6e5',x,y+height*.6,width,1.35);
    for(let j=0;j<15;j++){
      const l=x+width*(j+.5)/15;
      rect(g,'#07132161',l+3,y+height*.64,2,height*.36);
      rect(g,'#2131399c',l,y+height*.61,2,height*.39);
      rect(g,'#c2c5c3',l,y+height*.61,1,height*.39);
    }
    fade(g,0,0,w,y*.8,[[0,'#757472'],[.08,'#e2dfd6'],[.76,'#d4d2c9'],[.8,'#7b7871'],[1,'#373637']]);
    rect(g,'#faf7ec',0,y*.5,w,.95);
    rect(g,'#37343450',0,y*.48,w,1);
    fade(g,0,h*.967,w,h*.033,[[0,'#c8c3b800'],[1,'#554b425e']]);
  }
  if(office){
    fade(g,0,h*.80,w,h*.2,[[0,'#253442'],[.09,'#415767'],[.87,'#2d3f4c'],[1,'#131c23']]);
    for(const l of [0,w*.5,w]){
      rect(g,'#192a38',l-3.5,0,7,h);rect(g,'#92a4af',l-1.5,0,2,h);
    }
  }
  return [scale,1];
}

export const FACADES = Object.fromEntries(Object.keys(sections).map(name=>[name,
  (g,w,h)=>elevation(name,g,w,h)]));

// Reflection film for Banpo Shopping Town's real openings. The lower four
// cells stay translucent for the visible shop interiors. Three texels of
// padding around each cell keep the frame out of neighbouring mip levels.
export function shopGlazing(g) {
  const rand=sequence(8215);
  const glazing=['#a0bac3','#7695a4','#9daea8','#bfcdd2','#7b939d'];
  for(let i=0;i<16;i++) {
    const store=i>=12;
    g.save();
    g.translate(i%4*192,Math.floor(i/4)*192);
    g.beginPath(); g.rect(0,0,192,192); g.clip();
    const film=glazing[i%5];
    fade(g,0,0,192,192,[[0,'#182832b0'],[.22,film+(store?'6e':'e6')],
      [.74,store?'#65819263':'#435d6fd1'],[1,'#172937a4']]);
    if(!store) {
      const drop=[0,160,0,60,172,115,0,0,180,84,0,40][i];
      for(let j=0;j<2;j++) {
        const left=j*96, h=drop ? drop+rand()*8 : 0;
        if(h) {
          rect(g,['#ebe7cfbe','#c6c2b19e','#cdd6d3cc'][i%3],left,0,96,h);
          for(let k=3;k<h;k+=4) {
            rect(g,'#38495365',left,k,96,1.25);
            rect(g,'#fff9e336',left,k+1.3,96,1);
          }
          rect(g,'#584d3cc3',left,h,96,3);
          for(const n of [16,77]) rect(g,'#40454d44',left+n,0,1,h);
        }else{
          // Ceiling, fluorescent fittings and filing cabinets in clear bays.
          rect(g,'#09152282',left,0,96,192);
          rect(g,'#484e4c83',left,0,96,51);
          if(i%3!==1) rect(g,'#fff2cba5',left+18,27,60,3);
          const top=112+rand()*54;
          rect(g,'#1c293593',left,top,96,192-top);
          for(let n=2;n<94;n+=6) rect(g,n%4?'#a1b3b350':'#f1dfc757',left+n,top+4,4,13+rand()*8);
        }
      }
    }
    // Broken silhouettes across both halves of the same sliding window.
    const base=store?66:93;
    for(let left=-6;left<192;) {
      const t=base+rand()*62, span=21+rand()*49;
      rect(g,'#172b3b42',left,t,span,192-t);
      rect(g,'#16293936',left,t,span*.22,192-t);
      for(let k=t+4;k<190;k+=7) rect(g,'#bdced231',left+span*.24,k,span*.7,2.6);
      left+=span;
    }
    if(!store){
      rect(g,'#1d2737b3',94,0,5,192);
      rect(g,'#f1f4e970',95,0,1.4,192);
    }
    fade(g,0,0,192,192,[[0,'#0f202d9f'],[.08,'#47617200'],[.59,'#d3e9ff00'],
      [.74,'#d3e9ff25'],[.76,'#d3e9ff11'],[.95,'#0f202d00'],[1,'#0f202d99']],true);
    fade(g,0,0,192,192,[[0,'#00121dee'],[.18,'#01142100'],[.86,'#04112200'],[1,'#041122ab']]);
    g.restore();
  }
}
