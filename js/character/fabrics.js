// Adapted from GTA-Times-Square by Patrick Sun (MIT)
import * as THREE from 'three';
import { BONE_INDEX as joints } from './rig.js';
import { usesJacket, fullLength } from '../shopping/wardrobe.js';

// The UV tiles and sRGB swatches are shared with tools/hero_tailoring.py.
// Divide out the atlas base colour in linear space, preserving its weave,
// seams and baked shadows. Each avatar has its own uniforms.
function dye(uniform, colour, original) {
  const c = uniform.value.setHex(colour);
  const src = new THREE.Color(original);
  c.setRGB(c.r/src.r,c.g/src.g,c.b/src.b);
}
const patterns = { stripedshirt:1, puffer:2, knitwear:3, cardigan:4, shirt:5, blouse:5, pajamas:6, hanbok:7 };
export const shortSleeves = shape => shape === 'stripedshirt' || shape === 'shirt';

export function fabrics() {
  const uShell = {value:new THREE.Color()}, uDenim = {value:new THREE.Color()};
  const uFabric = {value:0}, uPants = {value:0}, uBare = {value:0}, uPullover = {value:0};
  return {
    shader: {
      uniforms: {uShell,uDenim,uFabric,uPants,uBare,uPullover},
      vertPars: 'varying float vSleeve;',
      vert: `{
        vSleeve = 0.;
        for (int j=0;j<4;j++) {
          float b = skinIndex[j];
          if (b==${joints.forearmL}. || b==${joints.forearmR}. ||
              b==${joints.upperarmL}. || b==${joints.upperarmR}.) vSleeve += skinWeight[j];
        }
      }`,
      fragPars: 'varying float vSleeve; uniform vec3 uShell, uDenim; uniform float uFabric, uPants, uBare, uPullover;',
      surface: `{
        vec3 p = vFigureRest;
        float tile = floor(vMapUv.x*4.)+4.*floor((1.-vMapUv.y)*3.);
        bool leg = tile==1. || tile==11.;
        if (tile < 3.) fabricDetail(diffuseColor.rgb,normal);
        if (leg) {
          if (tile==1.) diffuseColor.rgb *= uDenim;
          float crease = bell((abs(p.x)-.097)/.0021)*smoothstep(.01,.04,p.z);
          if (uPants==3.) {
            diffuseColor.rgb = vec3(.042,.033,.036);
            normal = nonPerturbedNormal;
            roughnessFactor = .81;
          } else if (uPants==1.) {
            diffuseColor.rgb *= 1.+.24*crease;
            roughnessFactor = .85;
          }
        } else if (tile==0. || tile==2. || (uPullover>0. && (tile==3. || tile==5.))) {
          if (tile==3.) diffuseColor.rgb *= vec3(.124,.061,.038);
          if (tile==5.) diffuseColor.rgb *= vec3(1.37,1.53,1.44);
          diffuseColor.rgb *= uShell;
          if (uPullover>0.) {
            roughnessFactor = .87;
            if (tile==2.) diffuseColor.rgb *= 2.2;
          }
          if (uFabric==1. && tile!=2.) {
            float band = smoothstep(.52,.74,cos((p.y+.006*sin(p.x*28.))*115.));
            diffuseColor.rgb = mix(diffuseColor.rgb,vec3(.81,.774,.70)*vColor.rgb,band*.94);
          } else if (uFabric==2.) {
            float row = (p.y+.026*cos(p.x*13.))*10.;
            diffuseColor.rgb *= .98-.36*bell(sin(row*3.14159)/.24);
            roughnessFactor = .43;
          } else if (uFabric==3.) {
            diffuseColor.rgb *= 1.+.10*sin(p.x*685.)*cos(p.y*333.);
            roughnessFactor = .95;
          } else if (uFabric==4. || uFabric==5.) {
            float placket = smoothstep(.086,.10,p.z)*(1.-smoothstep(.011,.014,abs(p.x)));
            float y = mod(p.y-.013,.083)-.0415;
            float button = 1.-smoothstep(.004,.0055,length(vec2(p.x,y)));
            diffuseColor.rgb = mix(diffuseColor.rgb,diffuseColor.rgb*.7+button*vec3(.69,.61,.49),placket);
          } else if (uFabric==7.) {
            float crossSeam = abs(p.x-(1.40-p.y)*.56+.073);
            float ribbon = (1.-smoothstep(.013,.015,crossSeam))*smoothstep(.07,.10,p.z);
            diffuseColor.rgb = mix(diffuseColor.rgb*.5+vec3(.56,.45,.36),vec3(.9,.78,.57),ribbon);
          } else if (uFabric==6.) {
            diffuseColor.rgb *= 1.+.22*step(.8,cos(p.x*255.));
          }
        }
        // The cuff and shorts have fitted, skinned limbs below the hem.
        if ((leg && uPants==2. && p.y<.551) ||
            (uBare>0. && !leg && vSleeve>.6 && p.y<1.225)) {
          diffuseColor.rgb = vec3(.64,.385,.272);
          normal = nonPerturbedNormal;
          roughnessFactor = .59;
          metalnessFactor = 0.;
        }
      }`,
    },
    wear(look) {
      const top = look.jacketShape, jacket = usesJacket(look);
      uPullover.value = jacket && top && !['jacket','coat','puffer'].includes(top) ? 1 : 0;
      uBare.value = +shortSleeves(top);
      uFabric.value = patterns[top] ?? 0;
      uPants.value = fullLength(top) || look.bottomShape === 'skirt' ? 3 :
        look.bottomShape === 'bermudas' ? 2 : +(look.bottomShape === 'trousers');
      const src = jacket ? 0x5b3f30 : 0xe0dcce;
      dye(uShell,look.jacket ? look.jacketColor ?? 0x36455f : src,src);
      dye(uDenim,look.bottomColor ?? 0x4d6c8f,jacket ? 0x2e333d : 0x4d6c8f);
    },
  };
}
