// Adapted from GTA-Times-Square by Patrick Sun (MIT)
import * as THREE from 'three';
import { BONE_INDEX as joints } from './rig.js';
import { usesJacket, fullLength, shortSleeves } from '../shopping/wardrobe.js';

const cuts = { stripedshirt:1, puffer:2, knitwear:3, cardigan:4, shirt:5, pajamas:6, hanbok:7,
  jacket:8, coat:9, blouse:10, hoodie:11, sweatshirt:12, vest:13, sleeveless:14, dress:15, crew:16 };

// Follow the GLB patterns from assets/models/shopping-goods in bind space.
// A single material program covers the whole wardrobe, including both rigs.
// Line markings use a pixel feather so thread and piping survive the zoom.
const pattern = `
  varying float vSleeve;
  uniform vec3 uShell, uTrim, uDenim, uHem;
  uniform float uFabric, uPants, uShort, uJacket;
  float threadLine(float x, float w, float aa) {
    return 1.-smoothstep(w-aa,w+aa,abs(x));
  }
  float buttons(vec2 p, float start, float spacing, float count, float aa) {
    float id=clamp(floor((p.y-start)/spacing+.5),0.,count-1.);
    return threadLine(length(vec2(p.x,p.y-start-id*spacing)),.007,aa);
  }
  vec3 tailoring(vec3 p, float tile, float aa) {
    float x=abs(p.x), y=p.y;
    float front=smoothstep(.012,.052,p.z)*(1.-smoothstep(.25,.65,vSleeve));
    vec3 fabric=uShell;
    if (uFabric==${cuts.stripedshirt}.) {
      // The shop's striped jersey alternates equal 26 mm bands all the way down the sleeves.
      float row=mod(y-.939+.003*sin(p.x*32.),.052);
      return mix(uShell,uTrim,threadLine(row-.039,.013,aa));
    }
    if (uFabric==${cuts.puffer}.) {
      float row=(y+.017*cos(p.x*13.))*12.;
      return mix(uShell*(1.-.47*bell(sin(row*3.14159)/.27)),uTrim,front*threadLine(x,.003,aa));
    }
    if (uFabric==${cuts.sleeveless}. || uFabric==${cuts.vest}.) {
      return tile==2. && y>1.2 ? uTrim : fabric;
    }
    if (uFabric==${cuts.hanbok}.) {
      float collar=threadLine(p.x-(1.40-y)*.91,.013,aa)*step(1.3,y);
      float tie=threadLine(abs(p.x-.079)-.019,.011,aa)*step(y,1.315)*step(1.192,y);
      return mix(mix(uTrim,vec3(.34,.48,.40),front*collar),vec3(.20,.041,.058),front*tie);
    }
    if (uFabric==${cuts.sweatshirt}.) {
      float seam=x-.064-.74*(1.49-y);
      return mix(fabric,uTrim,smoothstep(.0,.04,p.z)*threadLine(seam,.0026,aa));
    }
    if (front==0.) return fabric;
    if (uFabric==${cuts.jacket}. || uFabric==${cuts.coat}.) {
      bool coat=uFabric==${cuts.coat}.;
      float neckline=(y-1.19)*.224;
      float width=min(.124-.65*abs(y-1.41),neckline*2.55);
      float lapel=step(neckline,x)*step(x,width-.022*bell((y-1.395)/.009));
      fabric=mix(fabric,uTrim,lapel);
      if (x<neckline) fabric=coat ? .48*uShell : vec3(.83,.80,.73);
      float button=buttons(vec2(p.x-.013,y),coat ? .805 : 1.035,coat ? .125 : .055,3.,aa);
      fabric=mix(fabric,coat ? vec3(.042,.024,.015) : vec3(.66,.40,.12),button);
      float pocket=threadLine(y-(coat ? .987 : 1.10)-.17*x,.004,aa)*threadLine(x-.10,.038,aa);
      fabric=mix(fabric,uTrim,pocket);
    } else if (uFabric==${cuts.knitwear}.) {
      float braid=mod(p.x+.025,.05)-.025;
      float field=threadLine(x,.129,aa)*threadLine(y-1.215,.186,aa);
      float strand=threadLine(abs(braid)-.008*abs(sin(72.*y)),.005,aa);
      fabric=mix(fabric,uTrim,.38*field*strand);
    } else if (uFabric==${cuts.shirt}. || uFabric==${cuts.pajamas}.) {
      float pocket=threadLine(p.x-.083,.036,aa)*step(1.267,y)*step(y,1.336);
      if (uFabric==${cuts.shirt}.) fabric=mix(fabric,uTrim,pocket);
      else {
        float piping=threadLine(x-max(0.,(y-1.327)*.51),.0035,aa);
        float button=buttons(vec2(p.x-.011,y),1.015,.08,4.,aa);
        fabric=mix(fabric,uTrim,max(piping,max(button,pocket*threadLine(y-1.33,.004,aa))));
      }
    } else if (uFabric==${cuts.cardigan}. || uFabric==${cuts.blouse}.) {
      bool knit=uFabric==${cuts.cardigan}.;
      float neck=max(0.,(y-1.257)*.36);
      if (knit && x<neck) fabric=uShell*.30;
      float seam=knit ? threadLine(x-neck,.009,aa)*step(1.257,y) : 0.;
      float pocket=knit ? threadLine(x-.093,.034,aa)*threadLine(y-1.119,.005,aa) : 0.;
      fabric=mix(fabric,uTrim,max(seam,pocket));
      float placket=threadLine(x,.012,aa)*(knit ? step(y,1.257) : 1.);
      float button=buttons(p.xy,1.001,knit ? .057 : .079,knit ? 5. : 6.,aa);
      fabric=mix(fabric*.75,vec3(.9,.85,.71),button)*placket+fabric*(1.-placket);
      if (!knit && y>1.38 && abs(x-.066)<.42*(y-1.38)) fabric=uTrim;
    } else if (uFabric==${cuts.hoodie}.) {
      float cord=threadLine(x-.054-.005*sin(y*34.),.0034,aa)*step(1.30,y)*step(y,1.464);
      float edge=.12-max(0.,y-1.086)*.67;
      float pouch=step(1.02,y)*step(y,1.16)*step(x,edge);
      fabric=mix(fabric,fabric*.81,pouch);
      if (y>1.075 && y<1.16) fabric*=1.-.64*threadLine(x-edge,.004,aa);
      fabric=mix(fabric,uTrim,cord);
    }
    return mix(uShell,fabric,front);
  }
  // Determine the height of twisted cable yarn along the front and back.
  // The two ridges swap over and under at each crossover.
  float cableKnit(vec3 p) {
    float row=72.*p.y;
    float braid=mod(p.x+.025,.05)-.025;
    float a=bell((braid-.008*sin(row))/.0045);
    float b=bell((braid+.008*sin(row))/.0045);
    float over=.5+.5*cos(row);
    float height=max(a*(.53+.47*over),b*(1.-.47*over));
    float edge=bell((abs(braid)-.020)/.0029);
    float field=(1.-smoothstep(.121,.134,abs(p.x)))*
      (1.-smoothstep(.17,.189,abs(p.y-1.215)));
    return field*(height-.28*edge);
  }

`;

export function fabrics() {
  const uShell={value:new THREE.Color()}, uTrim={value:new THREE.Color()};
  const uDenim={value:new THREE.Color()}, uHem={value:new THREE.Color()};
  const uFabric={value:0}, uPants={value:0}, uShort={value:0}, uJacket={value:0};
  return {
    shader: {
      uniforms: {uShell,uTrim,uDenim,uHem,uFabric,uPants,uShort,uJacket},
      vertPars: 'varying float vSleeve;',
      vert: `{
        vSleeve = 0.;
        for (int j=0;j<4;j++) {
          float b = skinIndex[j];
          if (b==${joints.forearmL}. || b==${joints.forearmR}. ||
              b==${joints.upperarmL}. || b==${joints.upperarmR}.) vSleeve += skinWeight[j];
        }
      }`,
      fragPars: pattern,
      surface: `{
        vec3 p = vFigureRest;
        float tile = floor(vMapUv.x*4.)+4.*floor((1.-vMapUv.y)*3.);
        bool leg = tile==1. || tile==11.;
        float aa=clamp(length(fwidth(p))*.48,.0008,.014);
        bool facing=tile==7. && uFabric>0.;
        bool jersey=(uFabric==${cuts.crew}. || uShort>0.) && !leg && !facing;
        if (jersey) {
          float rib=vColor.g;
          float stitch=cos((p.x+.42*p.z)*1690.)*(1.-smoothstep(.001,.003,aa));
          normal=nonPerturbedNormal;
          vec3 body=uShort>0. ? tailoring(p,tile,aa) : uShell;
          diffuseColor.rgb=mix(body,uTrim,rib*(uShort>0. ? .52 : 1.))*(vColor.r+.057*stitch*rib);
          roughnessFactor=.87;
          metalnessFactor=0.;
        }
        if (tile<3. && !(leg && uPants==1.)) fabricDetail(diffuseColor.rgb,normal);
        // Divide out the linear luminance of each UV island in
        // tools/hero_tailoring.py. Keep the fibre detail and baked shadows,
        // so even light swatches stay neutral across the old brown collar.
        float light=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
        if (leg) {
          if (tile==1.) diffuseColor.rgb=uDenim*(light/mix(.1429,.0329,uJacket));
          if (uPants==3.) {
            diffuseColor.rgb=vec3(.042,.033,.036);
            normal=nonPerturbedNormal;
            roughnessFactor=.81;
          } else if (uPants==1. || uPants==2.) {
            bool slacks=uPants==1.;
            if (slacks) {
              // Smooth wool with a little weave, without the stonewashed knee
              // highlights or deep accordion folds of the original jeans.
              diffuseColor.rgb=uDenim*(1.+.13*grain(p.xy*265.))*mix(vec3(1.),vColor.rgb,.36);
              normal=normalize(mix(nonPerturbedNormal,normal,.24));
            }
            float cx=slacks ? .1-.012*smoothstep(.114,.772,p.y) : .097;
            float crease=threadLine(abs(p.x)-cx,.0025,aa)*smoothstep(.01,.04,p.z)*step(p.y,.885);
            float cuff=threadLine(p.y-(slacks ? .131 : .569),.004,aa);
            float pipe=uFabric==${cuts.pajamas}. ? cuff : max(crease*.60,cuff*(slacks ? .12 : .85));
            diffuseColor.rgb=mix(diffuseColor.rgb,uHem,pipe);
            roughnessFactor=.85;
          } else if (uPants==4. && tile==1.) {
            // Contrast thread on the slant pockets and inner leg of the
            // denim sample. The UV angle follows the centre of each leg.
            float x=abs(p.x);
            float seamY=.91-.045*smoothstep(.044,.105,x)-.022*smoothstep(.105,.172,x);
            float pocket=threadLine(p.y-seamY,.0036,aa)*threadLine(x-.102,.062,aa);
            float arc=(fract(vMapUv.x*4.)-.035)/.93;
            float seam=threadLine((min(arc,1.-arc)-.181)*.41,.0025,aa)*step(x,.089);
            seam*=smoothstep(.114,.158,p.y)*(1.-smoothstep(.67,.787,p.y));
            float stitch=max(pocket,seam)*smoothstep(-.014,.026,p.z);
            diffuseColor.rgb=mix(diffuseColor.rgb,uHem,stitch*.93);
          }
        } else if (facing) {
          vec3 dye=mix(uShell,uTrim,vColor.g);
          float tag=vColor.b;
          if (tag>.9) dye=vec3(.335,.465,.38);
          else if (tag>.8) dye=vec3(.222,.043,.059);
          else if (tag>.58) dye=vec3(.056,.036,.024);
          else if (tag>.4) dye=vec3(.61,.349,.095);
          else if (tag>.2) dye=vec3(.82,.79,.71);
          float fabric=grain(p.xy*305.)+.51*grain(p.xy*59.);
          diffuseColor.rgb=dye*(vColor.r+.19*fabric);
          normal=nonPerturbedNormal;
          bool hardware=tag>.2 && tag<.75;
          roughnessFactor=hardware ? .37 : .79;
          metalnessFactor=hardware ? .36 : 0.;
        } else if (!jersey && uFabric>0. && tile<=6.) {
          float base=tile==0. ? mix(.7149,.0599,uJacket) :
                     tile==2. ? mix(.564,.0223,uJacket) :
                     tile==3. ? .7993 : tile==5. ? .0414 : .0265;
          // The base jacket's pocket shadows do not belong on pullovers.
          float shade=clamp(light/base,.24,1.67);
          float donor=smoothstep(.028,.083,p.z)*bell((p.y-1.1)/.13)*bell((abs(p.x)-.101)/.041);
          shade=mix(shade,.97,.79*donor);
          diffuseColor.rgb=tailoring(p,tile,aa)*shade;
          roughnessFactor=uFabric==${cuts.puffer}. ? .57 : .86;
        }
        // Separate the yarn, edge stitching and fabric sheen from the
        // borrowed jacket's shading and pockets, even on the same UVs.
        if (!leg && !facing && !jersey && uFabric>0.) {
          float x=abs(p.x);
          float detail=1.-smoothstep(.001,.0037,aa);
          vec2 yarn=vec2(p.x+.52*p.z,p.y+.22*p.z);
          float rib=.54*cos(1388.*yarn.x)+.46*cos(1580.*yarn.y);
          float band=bell((p.y-.966)/.031)+vSleeve*bell((p.y-.912)/.041);
          float relief=0.;
          if (uFabric==${cuts.knitwear}. || uFabric==${cuts.cardigan}.) {
            float cable=uFabric==${cuts.knitwear}. ? cableKnit(p) : 0.;
            float knit=.069*detail*rib;
            float shadow=bell((x-.163)/.022)*bell((p.y-1.376)/.081);
            diffuseColor.rgb*=1.+knit+.16*cable+.38*shadow;
            relief=.0024*cable+.00012*detail*rib;
            roughnessFactor=.95;
          } else if (uFabric==${cuts.vest}.) {
            vec2 diag=vec2(p.x-.81*p.y,p.x+.81*p.y);
            vec2 check=cos(70.*diag);
            float diamond=.5+.5*check.x*check.y;
            float row=threadLine(max(check.x,check.y)-1.,.042,aa*51.);
            float front=smoothstep(.015,.051,p.z)*threadLine(p.y-1.18,.21,aa);
            diffuseColor.rgb=mix(diffuseColor.rgb*(.91+.12*diamond),
              uTrim,.14*row*front);
            relief=.00015*rib*detail;
          } else if (uFabric==${cuts.sleeveless}.) {
            float row=cos((p.x+.63*p.z)*1510.)*detail;
            diffuseColor.rgb*=1.+.1*row;
            relief=.00011*row;
          } else if (uFabric==${cuts.sweatshirt}. || uFabric==${cuts.stripedshirt}.) {
            float top=1.-smoothstep(1.46,1.489,p.y);
            float seam=x-.064-.74*(1.49-p.y);
            float edge=threadLine(abs(seam)-.004,.0016,aa)*top;
            float thread=.61+.38*detail*sin(1060.*p.y);
            if (uFabric==${cuts.sweatshirt}.) {
              diffuseColor.rgb*=1.-.34*edge*thread;
              relief=.00062*edge;
            }
            relief+=.00013*rib*detail*(.38+band);
          } else if (uFabric==${cuts.hanbok}. || uFabric==${cuts.blouse}.) {
            float sheen=.045*cos(947.*yarn.y)*detail;
            diffuseColor.rgb*=1.+sheen+.06*grain(yarn*109.);
            roughnessFactor=.65;
          }
          normal=fabricNormal(normal,relief);
        }
        if (leg && uPants==2. && p.y<.551) {
          diffuseColor.rgb=vec3(.64,.385,.272);
          normal=nonPerturbedNormal;
          roughnessFactor=.59;
          metalnessFactor=0.;
        }
      }`,
    },
    wear(look) {
      const top=look.jacketShape;
      uJacket.value=+usesJacket(look);
      uShort.value=+shortSleeves(top);
      uFabric.value=cuts[top] ?? (look.jacket ? 0 : cuts.crew);
      uPants.value=fullLength(top) || look.bottomShape==='skirt' ? 3 :
        look.bottomShape==='bermudas' ? 2 : look.bottomShape==='jeans' ? 4 : +(look.bottomShape==='trousers');
      uShell.value.setHex(look.jacketColor ?? (look.female ? 0xf0e3d5 : 0x425964));
      uTrim.value.setHex(look.jacketTrim ?? look.jacketColor ?? (look.female ? 0x943e35 : 0x324750));
      uDenim.value.setHex(look.bottomColor ?? 0x4d6c8f);
      uHem.value.setHex(look.bottomTrim ?? look.bottomColor ?? 0x4d6c8f);
    },
  };
}
