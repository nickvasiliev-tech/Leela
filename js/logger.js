import {ENV} from './env.js';
const out = document.getElementById('log');
function line(lvl,msg){
  const d=document.createElement('div'); d.textContent=`[${lvl}] ${msg}`;
  out && out.prepend(d);
  if(ENV.DEBUG){ (console[lvl==='error'?'error':'log']||console.log)(d.textContent); }
}
export const log={debug:(m)=>line('debug',m),info:(m)=>line('info',m),warn:(m)=>line('warn',m),error:(m)=>line('error',m)};
