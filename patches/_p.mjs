import{readFileSync as R,writeFileSync as W}from'node:fs'
export function P(f,pairs){let s=R(f,'utf8'),miss=0
for(const[a,b]of pairs){const ok=typeof a==='string'?s.includes(a):a.test(s)
if(!ok){miss++;console.log('⚠ MISS',f,String(a).slice(0,50));continue}
s=typeof a==='string'?s.split(a).join(b):s.replace(a,b)}
W(f,s);console.log(miss?`✗ ${f} (${miss})`:`✓ ${f}`)}
