// The five row patterns follow the public 2026-11-15 central branch charts.
// Numbers that the charts omit stay vacant. Dimensions are a fit to the
// game floor, in metres. See data/research/shinsegae.json for the references.
export const charts=[
  {number:101,columns:10,aisles:[6],rows:[
    ['A',1,9],['BCDEFGHI',1,10],['J',2,4]]},
  {number:102,columns:14,aisles:[4,10],rows:[
    ['A',3,13],['BCDEJ',2,13],['FGHI',1,14],['KL',2,3,6,9,11,12],
    ['M',2,3,5,12],['N',1,3,11,13]]},
  {number:103,columns:12,aisles:[3,9],rows:[
    ['A',2,12],['BCDEFGHIJKL',1,12],['MN',2,3,5,8,10,11],['O',2,11],
    ['P',1,3,10,12]]},
  {number:104,columns:12,aisles:[4,9],rows:[
    ['ABCDJ',2,11],['E',2,12],['FGHI',1,12],['KL',2,3,6,8,10,11],
    ['M',2,3,5,8,10,11],['N',1,3,10,11]]},
  {number:105,columns:12,aisles:[3,9],rows:[
    ['AB',1,12],['CDEFGH',2,12],['IJ',1,3,6,8,10,12],['K',1,3,5,8,10,12]]}
];

export function places(chart,width,gap,edge=.161){
  const seat=(width-edge*2-chart.aisles.length*gap)/chart.columns;
  const centres=[],lanes=[],rows=[];
  let x=edge;
  for(let i=1;i<=chart.columns;i++){
    centres.push(x+seat/2);x+=seat;
    if(chart.aisles.includes(i)){
      lanes.push(x+gap/2);x+=gap;
    }
  }
  for(const [letters,...limits]of chart.rows){
    for(const letter of letters){
      const seats=[],arms=[];
      for(let k=0;k<limits.length;k+=2){
        for(let number=limits[k];number<=limits[k+1];number++){
          const x=centres[number-1];
          seats.push({number,x});
          if(number===limits[k]||chart.aisles.includes(number-1))arms.push(x-seat/2);
          arms.push(x+seat/2);
        }
      }
      rows[letter.charCodeAt(0)-65]={letter,seats,arms};
    }
  }
  return {seat,centres,lanes,rows};
}

// One upholstered shell and one shared wooden arm with a recessed cup
// inlay. A single local basis is used for every row. The viewer faces -Z.
// Indexed lofts keep smooth silhouettes without a mesh per individual seam.
function surface(){
  const vertices=[],colours=[],indices=[];
  function vertex(x,y,z,c){
    colours.push(c);return vertices.push([x,y,z])-1;
  }
  function join(last,row){
    const n=row.length;
    for(let i=0;i<n;i++){
      const j=(i+1)%n;
      indices.push(last[i],row[i],row[j],last[i],row[j],last[j]);
    }
  }
  function lid(ring,upper){
    for(let i=2;i<ring.length;i++){
      if(upper)indices.push(ring[0],ring[i],ring[i-1]);
      else indices.push(ring[0],ring[i-1],ring[i]);
    }
  }
  // Horizontal rounded rectangles specified as y, width, depth, longitudinal
  // offset, corner radius and finish. Small rolls also shift along their axis.
  function loft(rows,facets=2,offset=0){
    let last;
    for(const [y,w,d,z,corner,c]of rows){
      const row=[],r=Math.min(w*.49,d*.49,corner);
      for(let k=0;k<4;k++){
        const x=offset+(k===1||k===2?-1:1)*(w*.5-r);
        const t=z+(k<2?1:-1)*(d*.5-r);
        for(let i=0;i<=facets;i++){
          const a=(k+i/facets)*Math.PI*.5;
          row.push(vertex(x+r*Math.cos(a),y,t+r*Math.sin(a),c));
        }
      }
      if(last)join(last,row);else lid(row,false);
      last=row;
    }
    lid(last,true);
  }
  function lathe(z,profile,facets=12){
    let last;
    for(const [y,r,c]of profile){
      const row=[];
      for(let i=0;i<facets;i++){
        const a=i*2*Math.PI/facets;
        row.push(vertex(r*Math.cos(a),y,z+r*Math.sin(a),c));
      }
      if(last)join(last,row);else lid(row,false);
      last=row;
    }
    lid(last,true);
  }
  return {loft,lathe,vertices,colours,indices};
}
export function chairData(){
  const seat=surface(),arm=surface();
  const metal=0x353638,frame=0x1e2023,shadow=0x19191a;
  // Cast support on the riser and the lifting pan.
  seat.loft([[.006,.353,.391,.016,.046,shadow],[.047,.344,.382,.016,.047,metal],
    [.071,.174,.249,.037,.041,frame],[.268,.148,.228,.048,.044,metal],
    [.314,.341,.411,.006,.051,frame]],1);
  seat.loft([[.285,.364,.448,-.021,.047,frame],[.322,.426,.492,-.035,.053,metal],
    [.36,.412,.492,-.043,.05,frame]],1);
  // Leather over a moulded cushion. The rear rolls under the back pad.
  seat.loft([[.341,.391,.449,-.061,.054,0x28272a],[.359,.437,.491,-.059,.063,0x413f3b],
    [.414,.451,.515,-.067,.074,0x393736],[.436,.445,.504,-.069,.068,0x56534e],
    [.458,.397,.446,-.071,.058,0x4a4745],[.448,.259,.337,-.058,.054,0x433f3b]]);
  // Rear shell leans back. The edge piping returns around the crest.
  seat.loft([[.318,.318,.132,.195,.039,shadow],[.366,.393,.159,.191,.041,frame],
    [.553,.431,.175,.211,.053,0x383633],[.814,.445,.164,.266,.048,0x403d3a],
    [1.011,.452,.166,.303,.064,0x363433],[1.072,.454,.171,.309,.064,0x555149],
    [1.083,.453,.173,.311,.061,0xe2ccb1],[1.09,.447,.166,.312,.061,0xd3bb98],
    [1.112,.427,.139,.313,.052,0x514c46],[1.127,.369,.101,.314,.044,0x605b54]]);
  seat.loft([[.441,.349,.081,.123,.032,0x292827],[.518,.391,.099,.114,.043,0x3d3936],
    [.619,.407,.111,.13,.045,0x4b4846],[.844,.407,.082,.184,.037,0x46413f],
    [.902,.369,.053,.218,.022,0x393532]],1);
  seat.loft([[.887,.357,.067,.202,.028,0x292626],[.924,.402,.112,.202,.038,0x413d39],
    [1.012,.424,.129,.211,.044,0x494541],[1.075,.408,.096,.24,.039,0x504b45],
    [1.107,.352,.065,.278,.028,0x423f3a]],1);
  // The two adjacent chairs share the arm support, including on a short
  // row with an unused position. Make a fresh pair at each aisle break.
  arm.loft([[.004,.068,.273,.023,.017,shadow],[.043,.074,.21,.048,.015,frame],
    [.091,.045,.122,.104,.011,metal],[.52,.051,.182,.037,.019,0x414040],
    [.579,.058,.477,-.034,.024,shadow],[.617,.071,.519,-.048,.031,frame]],1);
  arm.loft([[.601,.068,.567,-.047,.028,0x53331f],[.623,.098,.636,-.069,.047,0x855028],
    [.648,.103,.632,-.068,.047,0xa16432],[.661,.093,.614,-.068,.043,0xd08947]]);
  arm.lathe(-.296,[[.65,.045,0x352d27],[.668,.048,0x53443a],[.677,.046,0x292728],
    [.678,.041,0x514c4a],[.677,.037,0x171718],[.662,.033,0x09090a]]);
  return {seat,arm};
}

export function chairLibrary(T){
  let stock;
  const materials={
    seat:new T.MeshPhongMaterial({vertexColors:true,shininess:31,specular:0x363333}),
    arm:new T.MeshPhongMaterial({vertexColors:true,shininess:25,specular:0x6f5035})
  };
  function geometry(data){
    const g=new T.BufferGeometry(),rgb=[];
    g.setAttribute('position',new T.Float32BufferAttribute(data.vertices.flat(),3));
    const colour=new T.Color();
    for(const c of data.colours){colour.setHex(c);rgb.push(colour.r,colour.g,colour.b);}
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(data.indices);g.computeVertexNormals();g.computeBoundingBox();
    return g;
  }
  return (K,name,layout,rows,at,angle)=>{
    if(!stock){
      const data=chairData();
      stock={seat:geometry(data.seat),arm:geometry(data.arm)};
    }
    const m=new T.Matrix4(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),angle);
    const position=new T.Vector3(),size=new T.Vector3(1,1,1);
    for(const part of ['seat','arm']){
      const count=rows.reduce((n,row)=>n+(part==='arm'?row.arms.length:row.seats.length),0);
      const mesh=new T.InstancedMesh(stock[part],materials[part],count);
      mesh.name=name+(part==='arm'?' · 팔걸이':' · 등받이와 좌방석');
      const ratio=layout.seat/.551;
      size.x=part==='seat'?Math.min(1.077,ratio):Math.min(1.025,ratio);
      let i=0;
      for(const row of rows){
        for(const item of part==='arm'?row.arms:row.seats){
          const [x,y,z]=at(part==='arm'?item:item.x,row.index);
          m.compose(position.set(x,y,z),q,size);mesh.setMatrixAt(i++,m);
        }
      }
      // The native terrain shader adds local ground relief once per fixed
      // instance. All matrices here use the terrain-relative B1 floor.
      mesh.computeBoundingSphere();mesh.computeBoundingBox();
      K.addMesh(mesh,{stationaryInstances:true});
    }
  };
}

// A gold location stamp sits toward the right of every crest. All 65 rows
// share one small sheet. No screen-space text or per-chair canvas.
export function stampCrests(K,h,F){
  const stamps=K.texture('ssg-cinema-place',1024,768,(g,w,t)=>{
    g.fillStyle='#4c4844';g.fillRect(0,0,w,t);
    g.fillStyle='#e9d6b6';g.font='bold 26px sans-serif';
    g.textAlign='center';g.textBaseline='middle';
    for(let i=0;i<16;i++)for(let j=0;j<14;j++){
      g.fillText(String(j+1)+String.fromCharCode(65+i),j*64+32,i*48+24,51);
    }
  });
  for(const row of h.layout.rows){
    const i=row.index,v=h.at(i)+.314,y=F+h.step(i)+1.137;
    const vert=(u,z)=>{const [x,d]=h.p(u,z);return [x,y,d];};
    const top=1-(i+.073)/16,bottom=1-(i+.927)/16;
    for(const slot of row.seats){
      const u=slot.x+.103*Math.min(1.077,h.layout.seat/.551);
      const left=(slot.number-.947)/16,right=(slot.number-.053)/16;
      K.quad(stamps,[vert(u-.046,v+.027),vert(u+.046,v+.027),vert(u+.046,v-.027),vert(u-.046,v-.027)],
        [0,1,0],[[left,bottom],[right,bottom],[right,top],[left,top]]);
    }
  }
}
