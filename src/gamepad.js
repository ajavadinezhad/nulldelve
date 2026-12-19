/**
 * Gamepad support (standard mapping: Xbox / PlayStation / most Android pads).
 *
 * In a run: left stick moves, right stick aims, RT fires, A dodges, X interacts
 * (hold for crates), B reloads, Y swaps weapon, LB (hold to aim in slow-mo) throws a grenade, RB uses the
 * field ability, D-pad up uses a medkit, D-pad down is the knife, Back opens the
 * map and Start pauses.
 * In menus: D-pad or left stick moves focus (sent as arrow keys), A presses the
 * focused control and B goes back (Escape).
 *
 * `read(pads)` is pure so tests can feed fake pads; `createGamepadInput` polls the browser.
 */
export const PAD=Object.freeze({A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,BACK:8,START:9,LS:10,RS:11,UP:12,DOWN:13,LEFT:14,RIGHT:15});
export const PAD_DEADZONE=.22;
const dead=(x,z,zone=PAD_DEADZONE)=>{const m=Math.hypot(x,z);if(!(m>zone))return {x:0,z:0};const k=Math.min(1,(m-zone)/(1-zone))/m;return {x:x*k,z:z*k};};
const pressed=(pad,i)=>{const b=pad?.buttons?.[i];return !!(b&&(b.pressed||b.value>.5));};
/** First connected standard-ish pad's state, or null. */
export function read(pads){
 const pad=[...(pads??[])].find(p=>p&&p.connected!==false&&(p.axes?.length??0)>=4);if(!pad)return null;
 const ax=i=>Number(pad.axes[i])||0;
 const move=dead(ax(0),ax(1)),aimRaw=dead(ax(2),ax(3),.3);
 const buttons={};for(const [name,i] of Object.entries(PAD))buttons[name]=pressed(pad,i);
 return {id:pad.id??'pad',move,aim:{...aimRaw,active:Math.hypot(aimRaw.x,aimRaw.z)>0},fire:buttons.RT||(pad.buttons?.[PAD.RT]?.value??0)>.3,buttons};
}
export function createGamepadInput({getPads=()=>globalThis.navigator?.getGamepads?.()??[],onAction=()=>{},onMenu=()=>{}}={}){
 let previous={},state=null,menuRepeat=0,lastMenuDir=null,connected=false;
 return {
  get connected(){return connected;},
  get state(){return state;},
  /** Call once per frame. inRun: true while a run is playing (not paused or in a menu). */
  poll(dt=0,{inRun=false}={}){
   let pads;try{pads=getPads();}catch{pads=[];}
   state=read(pads);connected=!!state;if(!state){previous={};return null;}
   const b=state.buttons,edge=name=>b[name]&&!previous[name],release=name=>!b[name]&&previous[name];
   if(inRun){
    const map={A:'dodge',B:'reload',Y:'weapon',LB:'grenade',RB:'ability',UP:'medkit',DOWN:'knife',BACK:'map',START:'pause'};
    for(const [button,action] of Object.entries(map))if(edge(button))onAction(action);
    if(release('LB'))onAction('grenadeEnd');if(edge('X'))onAction('interact');if(release('X'))onAction('interactEnd');
   }else{
    // Menu navigation: D-pad or stick, with a short repeat when held.
    const dir=b.UP||state.move.z<-.6?'ArrowUp':b.DOWN||state.move.z>.6?'ArrowDown':b.LEFT||state.move.x<-.6?'ArrowLeft':b.RIGHT||state.move.x>.6?'ArrowRight':null;
    menuRepeat-=dt;if(dir&&(dir!==lastMenuDir||menuRepeat<=0)){onMenu(dir);menuRepeat=dir===lastMenuDir?.12:.35;}lastMenuDir=dir;
    if(edge('A'))onMenu('press');if(edge('B'))onMenu('back');if(edge('START'))onMenu('start');
   }
   previous={...b};return state;
  },
  reset(){previous={};state=null;}
 };
}
