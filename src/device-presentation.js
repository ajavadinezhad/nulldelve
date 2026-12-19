/** Conservative first-run rendering choice; a saved user preference always wins. */
export function initialQuality(savedQuality,{coarse=false,touchPoints=0,touch=false}={}){
 if(['low','medium','high'].includes(savedQuality))return savedQuality;
 return coarse||touch||touchPoints>0?'medium':'high';
}
/** Phones use a fixed short-axis span. Browser bars can resize the long axis
 * without changing actor scale, and rotation preserves the same close framing.
 * The saved zoom remains effective; desktop framing is unchanged.
 */
export const PHONE_SPAN=.6;
export function cameraViewSize(viewHeight=22,aspect=1,touch=false){
 const base=Number.isFinite(viewHeight)?Math.max(14,Math.min(32,viewHeight)):22;
 const ratio=Number.isFinite(aspect)&&aspect>0?aspect:1;
 // Phones see about 13 tiles across the short axis at the default zoom: a middle
 // between 11 (too tight to see roaches coming) and 15 (operator too small).
 const shortSpan=base*PHONE_SPAN;
 const height=touch?shortSpan/Math.min(1,Math.max(.2,ratio)):base;
 return {height,width:height*ratio};
}
/** Smooth zoom only, never the viewport aspect: rotation must not stretch actors. */
export function createCameraFraming(){
 let current=null;
 return {update(zoom,aspect,touch,dt=0,{snap=false}={}){
  const target=Number.isFinite(zoom)?Math.max(14,Math.min(32,zoom)):22;
  if(current===null||snap)current=target;
  else current+=(target-current)*(1-Math.exp(-10*Math.max(0,Math.min(.1,Number(dt)||0))));
  if(Math.abs(target-current)<.001)current=target;
  return cameraViewSize(current,aspect,touch);
 }};
}

/** Respect high-density screens while bounding the render buffer's GPU cost.
 * Phones get the same presets as desktop (a 1.5x cap made them visibly blurry);
 * `scale` is the frame-rate governor's step-down, never below 1x CSS resolution. */
export function renderPixelRatio(quality='medium',{width=1,height=1,pixelRatio=1,scale=1}={}){
 const presets={low:{ratio:.75,pixels:1000000},medium:{ratio:2,pixels:2400000},high:{ratio:3,pixels:4000000}},preset=presets[quality]??presets.medium;
 const w=Number.isFinite(width)&&width>0?width:1,h=Number.isFinite(height)&&height>0?height:1,dpr=Number.isFinite(pixelRatio)&&pixelRatio>0?pixelRatio:1;
 const full=Math.min(dpr,preset.ratio,Math.sqrt(preset.pixels/(w*h))),step=Number.isFinite(scale)?Math.max(.25,Math.min(1,scale)):1;
 return step<1?Math.max(Math.min(full,1),full*step):full;
}

/** Keeps phones smooth at full quality: if gameplay holds under ~80% of the frame
 * cap for two seconds, step the render resolution down (one way per session, so it
 * never flickers between levels). The last step also asks to drop small-prop shadows. */
export const GOVERNOR_STEPS=Object.freeze([1,.85,.72,.6]);
export function createRenderGovernor({windowMs=2000,cooldownMs=3000}={}){
 let level=0,sum=0,frames=0,since=0,props=true;
 return {get scale(){return GOVERNOR_STEPS[level];},get propShadows(){return props;},get level(){return level;},
  sample(intervalMs,{running=true,cap=60}={}){
   if(!running||!(intervalMs>0)||intervalMs>250){sum=0;frames=0;return null;}
   sum+=intervalMs;frames++;since+=intervalMs;if(sum<windowMs)return null;
   const fps=frames*1000/sum,floor=(cap>0?cap:60)*.8;sum=0;frames=0;
   if(fps>=floor||since<cooldownMs)return null;since=0;
   if(props&&level>=1){props=false;return {scale:GOVERNOR_STEPS[level],propShadows:false};}
   if(level<GOVERNOR_STEPS.length-1){level++;return {scale:GOVERNOR_STEPS[level],propShadows:props};}
   return null;}};
}
