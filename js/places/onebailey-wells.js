// The street area streams details anchored at grade; the B1 area streams
// the view from below. An open courtyard is visible from both sides. Use
// two small trigger bounds and one shared build, regardless of entry side.
// Keeping the lower trigger is important for the stair foot beneath a slab.
export function openWell(K,lower,draw){
  let built=false;
  const show=kit=>{
    if(built)return;
    built=true;
    draw(kit);
  };
  K.detail(lower,show);
  K.detail({...lower,floor:'1F',name:lower.name+' · 지상에서 본 모습',y0:0,y1:Math.max(1.8,lower.y1)},show);
}

// The standard stair supplies the sloping top tube and both collision
// rails. On these open flights there is no continuous wall behind the tube.
// Fasten slim steel uprights on real tread centres, not the walking ramp.
export function stairFixings(K,a,b,base,top,width){
  const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
  const rise=top-base,n=Math.round(Math.abs(rise)/.17);
  const sections=Math.ceil(length/1.47);
  for(const side of [-1,1]){
    const sx=-dz/length*(width*.5-.024)*side,sz=dx/length*(width*.5-.024)*side;
    for(let i=0;i<=sections;i++){
      const step=Math.round((n-1)*i/sections),u=(step+.5)/n;
      const x=a[0]+dx*u+sx,z=a[1]+dz*u+sz;
      const foot=base+rise*(step+1)/n,hand=base+rise*u+.95;
      const stem=(y,r,h,mat)=>K.cyl({x,z,y,r,h,seg:8,mat,solid:false});
      stem(foot+.001,.067,.027,0x535959);
      stem(foot+.028,.039,.056,0x9a9f9e);
      stem(foot+.081,.025,hand-foot-.123,0x737d80);
      stem(hand-.05,.032,.048,0x919797);
    }
  }
}
