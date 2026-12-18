import {CAMPAIGN_OPERATIONS} from './campaign-operations.js?v=hordetop-r83';
import {DAILY_TWISTS} from './daily-breach.js?v=hordetop-r83';
import {avatarPath} from './player-identity.js?v=hordetop-r83';
const OFFLINE_COPY="Connect to see today's board.";
const LINK_COPY='Link Google so your progress survives a lost phone.';
function el(tag,className,text){const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;}
function action(label,callback,className){const node=el('button',className,label);node.type='button';node.onclick=()=>callback?.();return node;}
/** Whole hours and minutes until the 00:00 UTC reset. */
export function formatResetIn(ms){const minutes=Math.max(0,Math.floor((Number(ms)||0)/60000));return `${Math.floor(minutes/60)}h ${minutes%60}m`;}
/** m:ss.t for a clear time in milliseconds. */
export function formatBoardTime(ms){const tenths=Math.max(0,Math.floor((Number(ms)||0)/100)),seconds=Math.floor(tenths/10);return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}.${tenths%10}`;}
/** Main-menu card for today's challenge. The caller decides whether it is unlocked. */
export function renderDailyCard(container,{challenge,msLeft,status,onPlay,onBoard}){
 const operation=CAMPAIGN_OPERATIONS.find(item=>item.id===challenge?.operation),twist=DAILY_TWISTS.find(item=>item.id===challenge?.twist);
 const card=el('section','daily-card');card.setAttribute('aria-label','Daily Breach');
 const title=el('h3','daily-title','Daily Breach');
 const meta=el('p','daily-meta',`${operation?.name??'Operation'} · Twist: ${twist?.name??'None'} · resets in ${formatResetIn(msLeft)}`);
 const rule=el('p','daily-rule',twist?.rule??'');
 const row=el('div','daily-actions');row.append(action(status==='ranked-used'?'Practice':'Play',onPlay,'menu-button primary'),action('Leaderboard',onBoard,'menu-button secondary'));
 card.append(title,meta,rule,row);container.append(card);return card;
}
const TWIST_ICONS={blackout:'M12 3a6 6 0 0 0-3.5 10.9V17h7v-3.1A6 6 0 0 0 12 3zM9.5 20h5M4 4l16 16',
 'scarce-ammo':'M10 21V9l2-5 2 5v12zM10 13h4',
 'runner-swarm':'M3 8h7M2 12h9M3 16h7M14 7l6 5-6 5',
 'glass-shell':'M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11zM12 8l-2 4 3 1-2 4',
 'thick-fog':'M4 10h12M7 14h13M3 18h11M8 6h8',
 'heavy-shells':'M12 3l7 3v6c0 4-3 7-7 9-4-2-7-5-7-9V6z'};
function svgIcon(path,className){const ns='http://www.w3.org/2000/svg',svg=document.createElementNS?document.createElementNS(ns,'svg'):el('svg');if(!svg.setAttribute)return el('span',className);svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class',className);svg.setAttribute('aria-hidden','true');const line=document.createElementNS?document.createElementNS(ns,'path'):el('path');line.setAttribute('d',path);svg.append(line);return svg;}
/** Compact lobby tile: twist icon, timer, and a leaderboard button. Text kept to a word or two. */
export function renderDailyTile(container,{challenge,msLeft,status,onPlay,onBoard}){
 const twist=DAILY_TWISTS.find(item=>item.id===challenge?.twist),done=status==='ranked-used';
 const tile=el('div','daily-tile'+(done?' done':''));
 const play=action('',onPlay,'daily-tile-play');play.setAttribute('aria-label',`${done?'Practice':'Play'} Daily Breach${twist?', twist: '+twist.name+'. '+twist.rule:''}, resets in ${formatResetIn(msLeft)}`);if(twist)play.title=twist.rule;
 play.append(svgIcon(TWIST_ICONS[twist?.id]??TWIST_ICONS['heavy-shells'],'daily-tile-icon'));
 const copy=el('span','daily-tile-copy');copy.append(el('strong','daily-tile-name',done?'Practice':'Daily'),el('small','daily-tile-twist',twist?.name??''),el('small','daily-tile-timer',formatResetIn(msLeft)));play.append(copy);
 const board=action('',onBoard,'daily-tile-board');board.setAttribute('aria-label','Leaderboard');board.title='Leaderboard';board.append(svgIcon('M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v2a3 3 0 0 0 3 3M17 6h3v2a3 3 0 0 1-3 3','daily-tile-trophy'));
 tile.append(play,board);container.append(tile);return tile;
}
const hasName=value=>typeof value==='string'&&value.length>0;
/** A row is the player's own when both call signs are present and equal, or, without call signs, when rank and time match. */
export function isOwnRow(entry,me){
 if(!entry||!me)return false;
 if(hasName(entry.username)&&hasName(me.username))return entry.username===me.username;
 return Number.isFinite(entry.rank)&&entry.rank===me.rank&&Number.isFinite(entry.elapsed_ms)&&entry.elapsed_ms===me.elapsed_ms;
}
/** Today's top 50 plus the player's own rank when outside it. */
export function renderDailyBoard(container,{board,offline,anonymous,onLink,error}){
 const panel=el('section','daily-board');panel.setAttribute('aria-label',"Today's Daily Breach board");container.append(panel);
 if(offline){panel.append(el('p','daily-board-note',OFFLINE_COPY));return panel;}
 if(anonymous){const banner=el('div','daily-link-banner');banner.append(el('span','',LINK_COPY),action('Link',onLink,'menu-button secondary'));panel.append(banner);}
 if(error){panel.append(el('p','daily-board-note',error));return panel;}
 if(!board){panel.append(el('p','daily-board-note','Loading the board…'));return panel;}
 const top=Array.isArray(board.top)?board.top:[];
 if(!top.length&&!board.me){panel.append(el('p','daily-board-note','No ranked clears yet today.'));return panel;}
 const list=el('ol','daily-board-list');
 const row=(rank,username,displayName,avatar,ms,mine=false)=>{const item=el('li','daily-board-row'+(mine?' mine':''));const picture=el('img','daily-board-avatar');picture.src=avatarPath(avatar);picture.alt='';picture.width=28;picture.height=28;const who=el('span','daily-board-name');who.append(el('strong','',displayName??'Operator'));if(hasName(username))who.append(el('small','','@'+username));item.append(el('span','daily-board-rank',String(rank)),picture,who,el('span','daily-board-time',formatBoardTime(ms)));return item;};
 const me=board.me;
 for(const entry of top)list.append(row(entry.rank,entry.username,entry.display_name,entry.avatar,entry.elapsed_ms,isOwnRow(entry,me)));
 if(me&&!top.some(entry=>isOwnRow(entry,me)))list.append(row(me.rank,me.username,'You',null,me.elapsed_ms,true));
 if(!top.length)panel.append(el('p','daily-board-note','No ranked clears yet today.'));
 panel.append(list);return panel;
}
