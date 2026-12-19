/** Discovery-only navigation: local readable radar, or an expanded facility map.
 * No enemy positions or unexplored room layout is ever drawn.
 */
export function createMinimap({canvas,map,width,height,explored,player,doors=[],roomDefs=[],landmarks=[],mission={intel:{x:41,z:6},exit:{x:42,z:29}},overlay=null}) {
  const ctx=canvas.getContext('2d');
  const localWidth=40,localHeight=30;
  const floorCount=map.reduce((total,row)=>total+row.filter(v=>v===0).length,0);
  const count=document.querySelector('#map-progress');
  const discoveredRooms=new Set();
  let expanded=false,lastExploredSize=-1,discovered=0;
  let cell=8,originX=0,originZ=0;
  function resize(){
    cell=expanded?6:8;
    canvas.width=expanded?width*cell:320;
    canvas.height=expanded?height*cell:240;
    canvas.style.aspectRatio=`${canvas.width} / ${canvas.height}`;
    canvas.setAttribute('aria-label',expanded?'Full map of discovered areas. White arrow marks your position. Unexplored areas stay dark.':'Local map of discovered areas near you. White arrow marks your position. Press M for the full map.');
  }
  const pixel=(x,z)=>[(x-originX+.5)*cell,(z-originZ+.5)*cell];
  const inView=(x,z)=>x>=originX-1&&z>=originZ-1&&x<=originX+canvas.width/cell&&z<=originZ+canvas.height/cell;
  function marker(point,color,size){
    if(!point||!inView(point.x,point.z))return;
    const id=Math.round(point.z)*width+Math.round(point.x);
    if(!explored.has(id))return;
    const [x,z]=pixel(point.x,point.z);ctx.fillStyle=color;
    ctx.fillRect(x-size/2,z-size/2,size,size);
    ctx.strokeStyle='#0b0b0a';ctx.lineWidth=1;ctx.strokeRect(x-size/2,z-size/2,size,size);
  }
  function discoveryProgress(){
    if(lastExploredSize===explored.size)return;
    lastExploredSize=explored.size;discovered=0;discoveredRooms.clear();
    for(const id of explored){
      const x=id%width,z=Math.floor(id/width);
      if(map[z]?.[x]!==0)continue;
      discovered++;
      const room=roomDefs.find(r=>x>=r.x&&x<r.x+r.w&&z>=r.z&&z<r.z+r.h);
      if(room)discoveredRooms.add(room);
    }
    if(count)count.textContent=`${Math.round(discovered/Math.max(1,floorCount)*100)}% MAPPED`;
  }
  function draw(visibleTiles=[]) {
    discoveryProgress();
    originX=expanded?0:Math.floor(player.x-localWidth/2);
    originZ=expanded?0:Math.floor(player.z-localHeight/2);
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.fillStyle='#0b0b0a';ctx.fillRect(0,0,canvas.width,canvas.height);
    const endX=Math.min(width,Math.ceil(originX+canvas.width/cell));
    const endZ=Math.min(height,Math.ceil(originZ+canvas.height/cell));
    // The small map touches only its 40x30 tile viewport, even in a much larger level.
    for(let z=Math.max(0,originZ);z<endZ;z++)for(let x=Math.max(0,originX);x<endX;x++){
      const id=z*width+x;if(!explored.has(id))continue;
      const visible=visibleTiles[id];
      ctx.fillStyle=map[z][x]===0?(visible?'#6b665a':'#38352e'):(visible?'#d8d2c2':'#6e6a60');
      ctx.fillRect((x-originX)*cell,(z-originZ)*cell,cell,cell);
    }
    // Hive Spread: tint discovered floor purple (infested) or yellow (clean); a spread pulses.
    const hive=typeof overlay==='function'?overlay():null;
    if(hive){
      for(const tint of hive.tints??[]){ctx.fillStyle=tint.color;for(let z=Math.max(tint.z,originZ);z<Math.min(tint.z+tint.h,endZ);z++)for(let x=Math.max(tint.x,originX);x<Math.min(tint.x+tint.w,endX);x++)if(map[z]?.[x]===0&&explored.has(z*width+x))ctx.fillRect((x-originX)*cell,(z-originZ)*cell,cell,cell);}
      for(const pulse of hive.pulses??[]){const [px,pz]=pixel(pulse.x,pulse.z),t=pulse.age%1.6/1.6;ctx.strokeStyle=`rgba(200,90,255,${(1-t).toFixed(2)})`;ctx.lineWidth=expanded?3:4;ctx.beginPath();ctx.arc(px,pz,cell*(1.5+t*7),0,Math.PI*2);ctx.stroke();}
    }
    for(const door of doors){
      if(!inView(door.x,door.z))continue;
      const id=Math.round(door.z)*width+Math.round(door.x);
      if(!explored.has(id))continue;
      ctx.strokeStyle=door.progressLocked||(door.needsPower&&!door.unlocked)?'#ff3b26':door.open?'#7bd88f':'#ffc400';ctx.lineWidth=expanded?2:3;
      const [x,z]=pixel(door.x,door.z),half=cell*1.15;
      ctx.beginPath();
      if(door.axis==='x'){ctx.moveTo(x-half,z);ctx.lineTo(x+half,z);}else{ctx.moveTo(x,z-half);ctx.lineTo(x,z+half);}ctx.stroke();
    }
    if(expanded){
      ctx.font="13px 'Bebas Neue','Arial Narrow',sans-serif";ctx.textAlign='center';ctx.textBaseline='middle';
      for(const room of discoveredRooms){
        const [x,z]=pixel(room.x+(room.w-1)/2,room.z+(room.h-1)/2);
        const text=room.name??'';if(!text)continue;
        ctx.lineWidth=3;ctx.strokeStyle='#0b0b0a';ctx.strokeText(text,x,z);
        ctx.fillStyle='#f6f4ee';ctx.fillText(text,x,z);
      }
    }
    for(const landmark of (typeof landmarks==='function'?landmarks():landmarks)){const complete=landmark.complete?landmark.complete():landmark.active;marker(landmark,complete?'#7bd88f':landmark.kind==='plate'?'#ffc400':'#f6f4ee',expanded?5:5);if(expanded&&inView(landmark.x,landmark.z)&&explored.has(Math.round(landmark.z)*width+Math.round(landmark.x))){const [lx,lz]=pixel(landmark.x,landmark.z);ctx.font="12px 'Bebas Neue','Arial Narrow',sans-serif";ctx.textAlign='left';ctx.fillStyle='#e1eadc';ctx.fillText(landmark.kind==='glyph'?landmark.label.slice(0,1):landmark.kind==='clue'?'?':landmark.label??'E',lx+5,lz-5);}}
    if(hive){for(const nest of hive.nests??[])marker(nest,'#c04dff',expanded?7:8);if(hive.heart)marker(hive.heart,hive.heart.open?'#ff3b4e':'#8a2a52',expanded?9:10);}
    if(!player.intel)marker(mission.intel,'#f6f4ee',expanded?7:8);
    marker(mission.exit,'#7bd88f',expanded?8:9);
    const [x,z]=pixel(player.x,player.z);
    ctx.save();ctx.translate(x,z);ctx.rotate(-player.angle);
    ctx.shadowColor='#000';ctx.shadowBlur=3;ctx.fillStyle='#ffc400';
    ctx.strokeStyle='#000';ctx.lineWidth=1.5;
    const size=expanded?7:8;
    ctx.beginPath();ctx.moveTo(0,-size);ctx.lineTo(size*.65,size*.7);ctx.lineTo(0,size*.3);ctx.lineTo(-size*.65,size*.7);ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
  }
  draw.setExpanded=value=>{const next=Boolean(value);if(next!==expanded){expanded=next;resize();}};
  draw.isExpanded=()=>expanded;
  resize();return draw;
}
