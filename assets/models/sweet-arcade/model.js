import {placeSingleDetail} from '../interior-architecture/single-detail.js';
import {relief} from '../../../js/banpo_relief.js';

export function arcadePiers(K,x,y,z,angle,spacing) {
  const T=K.THREE;
  const proxy=new T.BoxGeometry(.83,3.50,.83).translate(0,1.75,0);
  const paint=new T.MeshPhongMaterial({vertexColors:true,specular:0x342e22,shininess:36});
  const stone=new T.MeshLambertMaterial({color:0xe4d4bc});
  placeSingleDetail(K,{
    name:'스위트 파크 · 디저트 홀 타일 기둥',file:'../sweet-arcade/pier.glb',
    at:[x,y,z],angle,rigidGround:relief(x,z),
    translations:[-spacing,0,spacing].map(d=>[0,0,d]),
    fallback:proxy,fallbackMaterial:stone,material:paint,
    range:22,exitRange:26,floorTolerance:2.2,eyeHeight:1.65
  });
}

// Keep a continuous low-detail shell over each bay until the tile relief has
// arrived. The same pair of geometries serves the whole B1 arcade.
export function vaultRenderer(K,width,depth) {
  const T=K.THREE;
  const proxy=new T.PlaneGeometry(width,depth,8,8).rotateX(Math.PI/2);
  const position=proxy.attributes.position;
  for(let i=0;i<position.count;i++) {
    const a=position.getX(i)*2/width, b=position.getZ(i)*2/depth;
    position.setY(i,3.47+1.38*Math.sqrt(Math.max(0,1-Math.min(a*a,b*b))));
  }
  proxy.computeVertexNormals();
  const plaster=new T.MeshBasicMaterial({color:0xe7d5bf,side:T.DoubleSide});
  const ceramic=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide});
  return (x,y,z,angle)=>placeSingleDetail(K,{
    name:'스위트 파크 · 곡면 타일 아치',file:'../sweet-arcade/vault.glb',
    at:[x,y,z],angle,fallback:proxy,fallbackMaterial:plaster,material:ceramic,
    range:29,exitRange:34,floorTolerance:2.4,eyeHeight:1.65
  });
}

// Six different cuts along each axis make long bands of veining much less
// apparent than on a single repeated black/white pair.
export function checkerFinish(K) {
  const cells=6;
  const rand=K.rand(202412);
  K.texture('ccSweetChecker',1024,1024,(g,w,h)=>{
    const size=w/cells;
    for(let i=0;i<cells;i++)for(let j=0;j<cells;j++){
      const dark=(i+j)%2===0;
      g.save();g.translate(i*size,j*size);
      g.beginPath();g.rect(0,0,size,size);g.clip();
      const wash=g.createLinearGradient(0,0,size,size*(.6+rand()));
      const shades=dark?['#211e1e','#373131','#282423']:['#fffdf5','#eee7df','#faf8ef'];
      wash.addColorStop(0,shades[0]);wash.addColorStop(.36+rand()*.38,shades[1]);wash.addColorStop(1,shades[2]);
      g.fillStyle=wash;g.fillRect(0,0,size,size);
      g.translate(size/2,size/2);g.rotate(rand()*Math.PI);
      const vein=(x,y,d,steps,fork)=>{
        g.beginPath();g.moveTo(x,y);
        const points=[];
        for(let k=0;k<steps;k++){
          d=.8*d+(rand()-.5)*1.35;
          x+=d*4;y+=4;g.lineTo(x,y);
          if(fork&&rand()<.07)points.push([x,y,d]);
        }
        g.strokeStyle=dark?'#f1e3d1':'#977b64';
        g.lineWidth=fork?2.6:1;g.globalAlpha=dark?.11:.05;g.stroke();
        g.lineWidth=fork?.93:.44;g.globalAlpha=(dark?.54:.21)*(.46+rand()*.54);g.stroke();
        for(const [px,py,slope] of points)vein(px,py,slope+(rand()>.5?1.35:-1.35),6+rand()*13,false);
      };
      for(let k=0;k<5;k++)vein((rand()-.5)*size,-size*.76,rand()-.5,68,true);
      g.restore();
      g.strokeStyle='#9b8f80';g.lineWidth=.72;g.strokeRect(i*size,j*size,size,size);
    }
  },[3.9,3.9]);
  return {tex:'ccSweetChecker',gloss:.24};
}

// Rear of the plan-east restaurant row. Approximate the plaster and wood
// returns with a single finish so the traced wall openings stay unchanged.
export function endWall(K) {
  return K.texture('ccSweetArcadeReturn',384,512,(g,w,h)=>{
    const wash=g.createLinearGradient(0,0,0,h);
    for(const [y,tone] of [[0,'#b4a18c'],[.30,'#decaab'],[.45,'#ffeccb'],[.80,'#d0bfa8'],[1,'#a28b73']]){
      wash.addColorStop(y,tone);
    }
    g.fillStyle=wash;g.fillRect(0,0,w,h);
    const light=g.createRadialGradient(w*.5,218,8,w*.5,241,179);
    light.addColorStop(0,'rgba(255,251,237,.9)');light.addColorStop(1,'rgba(255,250,229,0)');
    g.fillStyle=light;g.fillRect(0,0,w,h);
    for(let i=0;i<4;i++){
      const x=i*96;
      g.fillStyle='#cbb693';g.fillRect(x,205,1.4,204);
      g.fillStyle='#684732';g.fillRect(x,409,96,103);
      g.fillStyle='#916343';g.fillRect(x+5,416,86,81);
      g.fillStyle='#755033';g.fillRect(x+8,419,80,76);
      g.fillStyle='#805a3d';g.fillRect(x+10,421,76,72);
    }
    for(const [y,t,shade] of [[201,4,'#7a5638'],[205,2,'#ffe7a6'],[407,3,'#b38d54'],[410,4,'#5f412e'],[501,11,'#453426']]){
      g.fillStyle=shade;g.fillRect(0,y,w,t);
    }
  },[4.5,6]);
}
