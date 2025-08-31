import {S} from './state.js';
import {render,setHUD,newGame,animateTo} from './field.js';
import {log} from './logger.js';
import {NAMES,LINKS} from './data.js';
import {speak,rtConnect} from './voice.js';
import {mentorOnLand,replyUser} from './mentor.js';

function apply(){
  S.cells.clear();
  NAMES.forEach((line,i)=>S.cells.set(i+1,{num:i+1,name:line.replace(/^\d+\s+/, '')}));
  S.links=LINKS;
  render();
  document.getElementById('summary').innerHTML=`<strong>Cells</strong><span>72</span><strong>Ladders</strong><span>10</span><strong>Snakes</strong><span>10</span>`;
  newGame();
  document.getElementById('bootStatus').textContent='board ready';
}
function roll(){
  if(S.finished) return;
  const d=1+Math.floor(Math.random()*6);
  document.getElementById('dice').textContent=d;
  const t=S.pos+d;
  const dest=t>72?72-(t-72):t;
  animateTo(dest,()=>{
    const link=S.links.find(L=>L.f===S.pos);
    if(link){ animateTo(link.to,()=>onLand(S.pos)); } else onLand(S.pos);
  });
}
function onLand(n){
  const c=S.cells.get(n); if(!c) return;
  log.info(`landed on ${n}: ${c.name}`);
  speak(`Cell ${n}: ${c.name}.`); // immediate readout
  mentorOnLand(c);
}
function bind(){
  document.getElementById('btnRoll').onclick=roll;
  document.getElementById('btnReload').onclick=apply;
  document.getElementById('rtConnect').onclick=rtConnect;
  document.getElementById('chatSend').onclick=()=>{
    const v=document.getElementById('chatInput').value.trim();
    if(v){ document.getElementById('chatInput').value=''; replyUser(v); }
  };
  document.getElementById('voiceSel').onchange=(e)=>S.rt.voice=e.target.value;
}
function boot(){ bind(); apply(); }
boot();
