import {S} from './state.js'; import {log} from './logger.js'; import {SYSTEM_MENTOR,REPLY_STYLE} from './prompts.js'; import {speak} from './voice.js';
const chatBox=document.getElementById('chatBox');
const push=(role,content)=>{ const d=document.createElement('div'); d.className='msg'; d.innerHTML=`<span class="role">${role==='user'?'You':'Guide'}</span>: ${content}`; chatBox.appendChild(d); chatBox.scrollTop=chatBox.scrollHeight; if(role!=='user') speak(content); };
const ctx=()=>{ const last=S.journey[S.journey.length-1]; const visited=S.journey.map(j=>`${j.n}:${j.name}`).join(' • '); return `Current cell: ${last?`${last.n} – ${last.name}`:'?'}\nVisited: ${visited||'1 – start'}`; };
export function mentorOnLand(cell){
  S.journey.push({n:cell.num,name:cell.name,ts:Date.now()});
  const key=document.getElementById('apiKey').value.trim();
  if(!key){ push('assistant',`You landed on ${cell.name}. What does this theme reveal in your life today?`); return; }
  (async()=>{
    try{
      const body={model:'gpt-4o-mini',messages:[{role:'system',content:SYSTEM_MENTOR},{role:'system',content:ctx()},{role:'user',content:`Player landed on **${cell.name}**. Give two-sentence meaning, then ONE question.`}]};
      const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body)});
      const j=await r.json();
      const text=j?.choices?.[0]?.message?.content||`This square invites reflection. What does "${cell.name}" bring up for you?`;
      push('assistant',text); log.info('mentor reply ok');
    }catch(e){ push('assistant',`You landed on ${cell.name}. What feels most alive right now?`); log.error('mentor failed: '+e.message); }
  })();
}
export async function replyUser(text){
  const key=document.getElementById('apiKey').value.trim();
  if(!key){ push('assistant','⚠️ Enter your OpenAI API key.'); return; }
  push('user',text);
  try{
    const body={model:'gpt-4o-mini',messages:[{role:'system',content:REPLY_STYLE},{role:'system',content:ctx()},...S.journey.slice(-5).map(j=>({role:'system',content:`Visited: ${j.n} ${j.name}`})),{role:'user',content:text}]};
    const r=await fetch('https://api.openai.com/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify(body)});
    const j=await r.json();
    const out=j?.choices?.[0]?.message?.content||'[No response]';
    push('assistant',out);
  }catch(e){ push('assistant','⚠️ AI request failed.'); log.error('reply failed: '+e.message); }
}
