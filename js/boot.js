'use strict';
/* ===== boot ===== */
(function(){
 if(!S||typeof S!=='object')S=DEF();
 try{normalize()}catch(e){S=DEF();normalize()}
 addEventListener('hashchange',onHash);
 onHash();
 setBadge(CL?'wait':'local');
 const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
 if(!CL){setBadge('local');return}
 wait(useCap('db'),8000).then(db=>{if(db){DB=db;try{subscribe()}catch(e){setBadge('local')}}else setBadge('local')}).catch(()=>setBadge('local'));
 useCap('sample').then(s=>{if(s){SMP=s;if(ROUTE==='designer'||ROUTE==='assistant'||ROUTE==='budget'||ROUTE==='dashboard')softRender();else if(ROUTE==='studio')Studio.refresh()}});
 useCap('assets').then(a=>{ASSETS=a});
 useCap('room').then(r=>{
  if(!r)return;ROOM=r;
  try{r.presence({who:PREF.me});r.onPeers(ch=>{const n=(ch&&ch.peers?ch.peers.length:0);if(n!==PEERS){PEERS=n;if(ROUTE==='couple')softRender()}})}catch(e){}
 });
})();
