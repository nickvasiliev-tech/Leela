import {S} from './state.js'; import {log} from './logger.js';
export function speak(text){ if(!document.getElementById('useRt').checked){ return; }
  if(!S.rt.connected||!S.rt.dc||S.rt.dc.readyState!=='open'){ S.rt.speakQ.push(text); return; }
  const payload={ type:'response.create', response:{ conversation:'none', modalities:['audio'], instructions:text, audio:{format:'wav',voice:S.rt.voice||'verse'} } };
  try{ S.rt.dc.send(JSON.stringify(payload)); log.debug('TTS sent: '+text); }catch(e){ log.error('TTS send failed: '+e); } }
export async function rtConnect(){ const key=document.getElementById('apiKey').value.trim(); if(!key){ alert('Enter OpenAI API key'); return; }
  if(S.rt.connected){ try{S.rt.dc.close();}catch{} try{S.rt.pc.close();}catch{} S.rt.connected=false; }
  const pc=new RTCPeerConnection(); S.rt.pc=pc; const dc=pc.createDataChannel('oai-events'); S.rt.dc=dc; const state=document.getElementById('rtState');
  dc.onopen=()=>{ S.rt.connected=true; state.textContent='connected';
    try{ dc.send(JSON.stringify({type:'session.update',session:{modalities:['audio'],output_audio_format:{type:'wav'}}})); }catch{}
    flushQ(); log.info('RT connected'); };
  dc.onclose=()=>{ S.rt.connected=false; state.textContent='disconnected'; log.warn('RT disconnected'); };
  pc.ontrack=(e)=>{ document.getElementById('rtAudio').srcObject=e.streams[0]; };
  try{
    const ms=await navigator.mediaDevices.getUserMedia({audio:true}).catch(()=>null);
    if(ms){ ms.getTracks().forEach(t=>pc.addTrack(t,ms)); }
    const offer=await pc.createOffer({offerToReceiveAudio:true}); await pc.setLocalDescription(offer);
    const resp=await fetch('https://api.openai.com/v1/realtime?model=gpt-4o-realtime-preview',{
      method:'POST',headers:{'Authorization':'Bearer '+key,'Content-Type':'application/sdp','OpenAI-Beta':'realtime=v1'},body:offer.sdp});
    const ans=await resp.text(); await pc.setRemoteDescription({type:'answer',sdp:ans});
  }catch(e){ state.textContent='error'; log.error('RT connect failed: '+e.message); }
}
function flushQ(){ if(!S.rt.dc||S.rt.dc.readyState!=='open') return; while(S.rt.speakQ.length){ const t=S.rt.speakQ.shift(); speak(t); } }
