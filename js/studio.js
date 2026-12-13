'use strict';
const Studio=(()=>{
 const ST={v:'2d',sel:null,rid:null,snap:.1,mood:'day',undo:[],redo:[],k:60,ox:0,oy:0,fit:false,confirm:false,busy:false,mounted:false};
 let root,cv2,cv3,x2,V3=null,AP=null,drag=null;const ptrs=new Map();
 const PRESETS=[['غرفة معيشة','Living room',5.6,4.4],['غرفة نوم','Bedroom',4.2,3.8],['مطبخ','Kitchen',3.6,3],['غرفة طعام','Dining room',4.2,3.4],['غرفة ضيوف','Guest room',3.8,3.4],['مجلس','Majlis',6,4.6],['حمام','Bathroom',2.5,2.2]];
 const room=()=>S.rooms.find(r=>r.id===ST.rid)||S.rooms[0];
 const itemOf=id=>{for(const r of S.rooms){const it=r.items.find(i=>i.id===id);if(it)return{it,r}}return null};
 const snapv=v=>ST.snap?Math.round(v/ST.snap)*ST.snap:v;
 const cvar=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();

 /* ---- state mutation with undo ---- */
 function pushUndo(pre){ST.undo.push(pre||JSON.stringify(S.rooms));if(ST.undo.length>50)ST.undo.shift();ST.redo=[]}
 function mutate(fn){pushUndo();fn();commit('rooms');refresh()}
 function undo(){if(!ST.undo.length)return;ST.redo.push(JSON.stringify(S.rooms));S.rooms=JSON.parse(ST.undo.pop());fixSel();commit('rooms');refresh()}
 function redo(){if(!ST.redo.length)return;ST.undo.push(JSON.stringify(S.rooms));S.rooms=JSON.parse(ST.redo.pop());fixSel();commit('rooms');refresh()}
 function fixSel(){if(ST.sel&&!itemOf(ST.sel))ST.sel=null;if(!S.rooms.find(r=>r.id===ST.rid))ST.rid=S.rooms[0]&&S.rooms[0].id}

 /* ---- mount ---- */
 function mount(){
  if(ST.mounted)return;ST.mounted=true;root=$('#studioRoot');
  root.innerHTML=`<div class="studio"><aside class="st-l" id="stL"></aside><section class="st-m"><div class="st-bar" id="stBar"></div>
  <div class="st-cv" id="stCv"><canvas id="cv2" aria-label="plan"></canvas><canvas id="cv3" hidden aria-label="3D"></canvas><div class="st-hud" id="stHud"></div>
  <div class="walkpad" id="walkpad" hidden><button data-s="wf" aria-label="forward">▲</button><button data-s="wl" aria-label="turn left">◀</button><button data-s="wb" aria-label="back">▼</button><button data-s="wr" aria-label="turn right">▶</button></div></div>
  <form class="st-ai" id="stAi"><input id="aiTxt" type="text" autocomplete="off"><button class="btn gold sm" id="aiBtn"></button></form><p class="st-msg" id="aiMsg" role="status"></p></section><aside class="st-r" id="stR"></aside></div>`;
  cv2=$('#cv2');cv3=$('#cv3');x2=cv2.getContext('2d');
  bind2();bind3();
  root.addEventListener('click',onClick);root.addEventListener('change',onChange);
  $('#stAi').addEventListener('submit',e=>{e.preventDefault();refineAI()});
  addEventListener('resize',()=>{if(active())redraw()});
  document.addEventListener('keydown',onKey);
 }
 const active=()=>ST.mounted&&ROUTE==='studio';
 function show(){mount();fixSel();if(!ST.rid&&S.rooms[0])ST.rid=S.rooms[0].id;root.hidden=false;ST.fit=false;refresh();setTimeout(redraw,60)}
 function hide(){if(root)root.hidden=true}

 /* ---- panels ---- */
 function refresh(){if(!active())return;fixSel();renderBar();renderL();renderR();hud();const b=$('#aiBtn');b.textContent=_('عدّل بالذكاء','Edit with AI');b.disabled=ST.busy||!SMP;$('#aiTxt').placeholder=SMP?_('مثال: غيّر الأرضية إلى رخام وأضف إضاءة دافئة','Example: change the floor to marble and add warm lighting'):_('التعديل بالذكاء يحتاج تشغيل Claude داخل الصفحة','AI editing needs Claude enabled in this page');$('#aiTxt').disabled=!SMP;if(ST.v!=='2d')rebuild3();redraw()}
 function renderBar(){
  const B=(s,t,on,extra='')=>`<button class="seg-b${on?' on':''}" data-s="${s}" ${extra}>${t}</button>`;
  $('#stBar').innerHTML=`<div class="seg">${B('v2',_('مخطط 2D','2D plan'),ST.v==='2d')}${B('v3',_('عرض 3D','3D view'),ST.v==='3d')}${B('vw',_('جولة داخلية','Walkthrough'),ST.v==='walk')}</div>
  <div class="seg">${B('md',_('نهار','Day'),ST.mood==='day')}${B('me',_('مساء','Evening'),ST.mood==='eve')}</div>
  <div class="seg"><button class="seg-b" data-s="un" ${ST.undo.length?'':'disabled'}>${_('تراجع','Undo')}</button><button class="seg-b" data-s="re" ${ST.redo.length?'':'disabled'}>${_('إعادة','Redo')}</button></div>
  <label class="snap">${_('المحاذاة','Snap')}<select data-k="snap"><option value="0" ${!ST.snap?'selected':''}>${_('حرة','Free')}</option><option value="0.05" ${ST.snap===.05?'selected':''}>5 cm</option><option value="0.1" ${ST.snap===.1?'selected':''}>10 cm</option><option value="0.25" ${ST.snap===.25?'selected':''}>25 cm</option></select></label>
  <button class="seg-b solo" data-s="fit">${_('ملاءمة العرض','Fit view')}</button>`}
 function hud(){
  $('#stHud').textContent=ST.v==='2d'?_('اسحب القطع للتحريك. المربع الذهبي للحجم، الدائرة للتدوير. اسحب أرضية الغرفة لنقلها.','Drag items to move. Gold square resizes, circle rotates. Drag a room floor to move the room.'):ST.v==='3d'?_('اسحب القطع لتحريكها على الأرض. اسحب الخلفية للدوران. بالعجلة أو بإصبعين للتقريب.','Drag items across the floor. Drag the background to orbit. Wheel or pinch to zoom.'):_('اسحب للنظر. WASD أو الأزرار للتحرك.','Drag to look. WASD or the buttons to move.');
  $('#walkpad').hidden=ST.v!=='walk'}
 function renderL(){
  const rm=room();
  const rooms=S.rooms.map(r=>`<div class="row${r.id===rm.id?' on':''}"><button class="lnk grow" data-s="rm" data-id="${r.id}">${esc(r.n)}</button><span class="mute small">${nf1(r.w)}×${nf1(r.d)} m</span></div>`).join('')||`<p class="mute small">${_('لا توجد غرف بعد.','No rooms yet.')}</p>`;
  const cat=CATG.map(([g,a,e])=>`<h4>${_(a,e)}</h4><div class="cat-grid">${Object.keys(CAT).filter(t=>CAT[t].g===g).map(t=>{const c=CAT[t];return`<button class="cat-b" data-s="add" data-t="${t}" title="${esc(cname(t))}"><img alt="" src="${thumb(t,c.c,c.l,c.e,c.h)}"><span>${esc(cname(t))}</span></button>`}).join('')}</div>`).join('');
  const vers=S.versions.map(v=>`<div class="row"><div class="ver-th">${planSVG(v.rooms[0]||{w:1,d:1,fc:'#ccc',items:[]})}</div><div class="grow"><b class="small">${esc(v.n)}</b><div class="mute small">${fmtD(v.at,{day:'numeric',month:'short'})} · ${v.rooms.length} ${_('غرف','rooms')}</div></div><button class="lnk" data-s="vr" data-id="${v.id}">${_('فتح','Open')}</button><button class="lnk bad" data-s="vd" data-id="${v.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('');
  $('#stL').innerHTML=`<h3>${_('الشقة','Apartment')}</h3><div class="list">${rooms}</div>
  <div class="add-room"><select id="presetSel">${PRESETS.map((p,i)=>`<option value="${i}">${_(p[0],p[1])}</option>`).join('')}</select><button class="btn line sm" data-s="ar">${_('إضافة غرفة','Add room')}</button></div>
  <h3>${_('الأثاث والعناصر','Furniture and elements')}</h3>${cat}
  <h3>${_('النسخ المحفوظة','Saved versions')}</h3><form class="inline" data-s="sv"><input type="text" id="verName" placeholder="${_('اسم النسخة','Version name')}"><button class="btn line sm">${_('حفظ','Save')}</button></form>${vers||`<p class="mute small">${_('احفظ نسخة لتعود إليها لاحقاً.','Save a version to come back to it later.')}</p>`}`;
 }
 function renderR(){
  const f=ST.sel&&itemOf(ST.sel),N=(k,v,st=.05,mn=0,mx=60)=>`<input type="number" data-k="${k}" step="${st}" min="${mn}" max="${mx}" value="${Math.round(v*1000)/1000}">`;
  if(f){const it=f.it,r=f.r;
   $('#stR').innerHTML=`<h3>${esc(cname(it.t))}</h3><p class="mute small">${esc(r.n)}</p>
   <div class="fld"><label>${_('الموضع X (م)','Position X (m)')}</label>${N('x',it.x,.05,0,r.w)}</div><div class="fld"><label>${_('الموضع Z (م)','Position Z (m)')}</label>${N('z',it.z,.05,0,r.d)}</div>
   <div class="fld"><label>${_('الدوران (°)','Rotation (°)')}</label><div class="inline">${N('rot',Math.round(it.r*180/Math.PI*10)/10,15,-360,360)}<button class="btn line sm" data-s="rot" data-v="-15">⟲</button><button class="btn line sm" data-s="rot" data-v="15">⟳</button></div></div>
   <div class="fld"><label>${_('العرض (م)','Width (m)')}</label>${N('l',it.l,.05,.05,10)}</div><div class="fld"><label>${_('العمق (م)','Depth (m)')}</label>${N('e',it.e,.05,.02,10)}</div><div class="fld"><label>${_('الارتفاع (م)','Height (m)')}</label>${N('h',it.h,.05,.01,4)}</div><div class="fld"><label>${_('الارتفاع عن الأرض (م)','Elevation (m)')}</label>${N('y',elev(it),.05,0,3)}</div>
   <div class="fld"><label>${_('اللون','Color')}</label><input type="color" data-k="c" value="${hex(it.c)||'#999999'}"></div>
   <div class="inline wrap"><button class="btn line sm" data-s="dup">${_('نسخ','Duplicate')}</button><button class="btn line sm bad" data-s="del">${_('حذف','Delete')}</button><button class="btn line sm" data-s="desel">${_('إلغاء التحديد','Deselect')}</button></div>
   ${CAT[it.t].g==='open'?`<p class="mute small">${_('الأبواب والنوافذ تلتصق بأقرب جدار.','Doors and windows snap to the nearest wall.')}</p>`:''}`;
  }else{const r=room();
   if(!r){$('#stR').innerHTML=`<p class="mute">${_('أضف غرفة للبدء.','Add a room to begin.')}</p>`;return}
   $('#stR').innerHTML=`<h3>${_('الغرفة','Room')}</h3><div class="fld"><label>${_('الاسم','Name')}</label><input type="text" data-r="n" value="${esc(r.n)}"></div>
   <div class="fld"><label>${_('العرض (م)','Width (m)')}</label><input type="number" data-r="w" step=".1" min="1.5" max="25" value="${r.w}"></div><div class="fld"><label>${_('العمق (م)','Depth (m)')}</label><input type="number" data-r="d" step=".1" min="1.5" max="25" value="${r.d}"></div><div class="fld"><label>${_('ارتفاع الجدران (م)','Wall height (m)')}</label><input type="number" data-r="h" step=".1" min="2" max="5" value="${r.h}"></div>
   <div class="fld"><label>${_('لون الجدران','Wall color')}</label><input type="color" data-r="wc" value="${hex(r.wc)||'#EFE4CE'}"></div>
   <div class="fld"><label>${_('نوع الأرضية','Flooring')}</label><select data-r="ft">${Object.keys(FLOORS).map(k=>`<option value="${k}" ${r.ft===k?'selected':''}>${_(FLOORS[k][0],FLOORS[k][1])}</option>`).join('')}</select></div>
   <div class="fld"><label>${_('لون الأرضية','Floor color')}</label><input type="color" data-r="fc" value="${hex(r.fc)||'#C9A878'}"></div>
   <div class="fld"><label>${_('موضع الغرفة X / Z','Room position X / Z')}</label><div class="inline"><input type="number" data-r="ox" step=".1" value="${r.ox}"><input type="number" data-r="oz" step=".1" value="${r.oz}"></div></div>
   <div class="inline wrap"><button class="btn line sm bad" data-s="rdel">${ST.confirm?_('تأكيد حذف الغرفة','Confirm delete room'):_('حذف الغرفة','Delete room')}</button>${ST.confirm?`<button class="btn line sm" data-s="rno">${_('تراجع','Cancel')}</button>`:''}</div>
   <p class="mute small">${_('الأثاث هنا نماذج مبسطة بأبعادك. ليست موديلات تجارية دقيقة.','Furniture here is simplified models at your dimensions, not exact commercial models.')}</p>`}
 }

 /* ---- actions ---- */
 function onClick(e){
  const b=e.target.closest('[data-s]');if(!b||b.tagName==='FORM')return;const a=b.dataset.s;
  if(a==='v2'){ST.v='2d';V3&&(V3.walk=false);cv2.hidden=false;cv3.hidden=true;refresh()}
  else if(a==='v3'||a==='vw'){if(typeof THREE==='undefined'){toast(_('تعذّر تحميل مكتبة 3D.','The 3D library did not load.'));return}ST.v=a==='vw'?'walk':'3d';cv2.hidden=true;cv3.hidden=false;ensure3();V3.walk=a==='vw';if(a==='vw'){const r=room();V3.fp={x:r.ox+r.w/2,z:r.oz+r.d/2,yaw:0,pitch:0}}refresh()}
  else if(a==='md'||a==='me'){ST.mood=a==='md'?'day':'eve';refresh()}
  else if(a==='un')undo();else if(a==='re')redo();
  else if(a==='fit'){ST.fit=false;if(V3&&AP)V3.frame(AP);redraw()}
  else if(a==='rm'){ST.rid=b.dataset.id;ST.sel=null;refresh()}
  else if(a==='ar'){const p=PRESETS[+$('#presetSel').value];mutate(()=>{const r=newRoom(_(p[0],p[1]),p[2],p[3]);S.rooms.push(r);ST.rid=r.id;ST.sel=null});ST.fit=false;redraw()}
  else if(a==='add'){const t=b.dataset.t,c=CAT[t],r=room();if(!r){toast(_('أضف غرفة أولاً.','Add a room first.'));return}mutate(()=>{const it={id:uid(),t,x:r.w/2,z:r.d/2,r:0,l:c.l,e:c.e,h:c.h,c:c.c};if(c.g==='open'){it.z=.05;snapOpening(it,r)}r.items.push(it);ST.sel=it.id})}
  else if(a==='rot'){const f=itemOf(ST.sel);if(f)mutate(()=>{f.it.r+=+b.dataset.v*Math.PI/180})}
  else if(a==='dup'){const f=itemOf(ST.sel);if(f)mutate(()=>{const c=JSON.parse(JSON.stringify(f.it));c.id=uid();c.x=Math.min(f.r.w,c.x+.4);c.z=Math.min(f.r.d,c.z+.4);f.r.items.push(c);ST.sel=c.id})}
  else if(a==='del'){const f=itemOf(ST.sel);if(f)mutate(()=>{f.r.items=f.r.items.filter(i=>i.id!==ST.sel);ST.sel=null})}
  else if(a==='desel'){ST.sel=null;refresh()}
  else if(a==='rdel'){if(S.rooms.length<2){toast(_('يجب أن تبقى غرفة واحدة على الأقل.','Keep at least one room.'));return}if(!ST.confirm){ST.confirm=true;renderR();return}ST.confirm=false;mutate(()=>{S.rooms=S.rooms.filter(r=>r.id!==ST.rid);ST.rid=S.rooms[0].id;ST.sel=null});ST.fit=false}
  else if(a==='rno'){ST.confirm=false;renderR()}
  else if(a==='vr'){const v=S.versions.find(x=>x.id===b.dataset.id);if(v)mutate(()=>{S.rooms=JSON.parse(JSON.stringify(v.rooms));ST.sel=null;ST.rid=S.rooms[0]&&S.rooms[0].id});ST.fit=false;toast(_('تم فتح النسخة. يمكنك التراجع.','Version opened. You can undo.'))}
  else if(a==='vd'){S.versions=S.versions.filter(x=>x.id!==b.dataset.id);commit('versions');renderL()}
  else if(a==='wf'||a==='wb'){walk(a==='wf'?.5:-.5)}else if(a==='wl'||a==='wr'){V3.fp.yaw+=a==='wl'?-.25:.25;V3.request()}
 }
 root_submit();
 function root_submit(){document.addEventListener('submit',e=>{const f=e.target;if(f.dataset&&f.dataset.s==='sv'){e.preventDefault();const n=($('#verName').value||'').trim()||_('نسخة','Version')+' '+(S.versions.length+1);S.versions.unshift({id:uid(),n:n.slice(0,40),at:iso(new Date()),rooms:JSON.parse(JSON.stringify(S.rooms))});S.versions=S.versions.slice(0,6);commit('versions');renderL();toast(_('تم حفظ النسخة','Version saved'))}})}
 function onChange(e){
  const t=e.target;
  if(t.dataset.k==='snap'){ST.snap=+t.value;return}
  if(t.dataset.k){const f=itemOf(ST.sel);if(!f)return;const k=t.dataset.k;let v=k==='c'?t.value:parseFloat(t.value);if(k!=='c'&&!isFinite(v)){renderR();return}
   mutate(()=>{const it=f.it;if(k==='rot')it.r=v*Math.PI/180;else if(k==='c')it.c=v;else if(k==='x')it.x=clamp(v,0,f.r.w);else if(k==='z')it.z=clamp(v,0,f.r.d);else if(k==='y')it.y=Math.max(0,v);else it[k]=Math.max(.02,v);if(CAT[it.t].g==='open'&&(k==='x'||k==='z'||k==='l'))snapOpening(it,f.r)});return}
  if(t.dataset.r){const r=room(),k=t.dataset.r;let v=['n','wc','fc','ft'].includes(k)?t.value:parseFloat(t.value);if(!['n','wc','fc','ft'].includes(k)&&!isFinite(v)){renderR();return}
   mutate(()=>{if(k==='n')r.n=String(v).slice(0,40)||r.n;else if(k==='w'||k==='d'){r[k]=clamp(v,1.5,25);r.items.forEach(it=>{it.x=Math.min(it.x,r.w);it.z=Math.min(it.z,r.d);if(isOpen(it.t))snapOpening(it,r)})}else if(k==='h')r.h=clamp(v,2,5);else r[k]=v});ST.fit=false}
 }
 function onKey(e){
  if(!active())return;const tg=e.target&&e.target.tagName;if(/INPUT|TEXTAREA|SELECT/.test(tg))return;
  const k=e.key.toLowerCase(),f=itemOf(ST.sel);
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
  if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();redo();return}
  if(ST.v==='walk'){if(k==='w'||k==='arrowup'){walk(.4)}else if(k==='s'||k==='arrowdown'){walk(-.4)}else if(k==='a'||k==='arrowleft'){V3.fp.yaw-=.15;V3.request()}else if(k==='d'||k==='arrowright'){V3.fp.yaw+=.15;V3.request()}return}
  if(!f)return;
  if(k==='delete'||k==='backspace'){e.preventDefault();mutate(()=>{f.r.items=f.r.items.filter(i=>i.id!==ST.sel);ST.sel=null})}
  else if(k==='r'){mutate(()=>{f.it.r+=Math.PI/12})}
  else if(k.startsWith('arrow')){e.preventDefault();const s=ST.snap||.05,d={arrowleft:[-s,0],arrowright:[s,0],arrowup:[0,-s],arrowdown:[0,s]}[k];mutate(()=>{f.it.x=clamp(f.it.x+d[0],0,f.r.w);f.it.z=clamp(f.it.z+d[1],0,f.r.d)})}
 }
 function walk(d){const y=V3.fp.yaw;V3.fp.x+=Math.sin(y)*d;V3.fp.z-=Math.cos(y)*d;const bb=AP&&AP.b;if(bb){V3.fp.x=clamp(V3.fp.x,bb.x0+.3,bb.x1-.3);V3.fp.z=clamp(V3.fp.z,bb.z0+.3,bb.z1-.3)}V3.request()}

 /* ---- 2D canvas ---- */
 const bounds=()=>{if(!S.rooms.length)return{x0:0,z0:0,x1:5,z1:4};return{x0:Math.min(...S.rooms.map(r=>r.ox)),z0:Math.min(...S.rooms.map(r=>r.oz)),x1:Math.max(...S.rooms.map(r=>r.ox+r.w)),z1:Math.max(...S.rooms.map(r=>r.oz+r.d))}};
 function fit2(W,H){const b=bounds();const k=Math.max(12,Math.min((W-90)/(b.x1-b.x0),(H-90)/(b.z1-b.z0)));ST.k=k;ST.ox=(W-(b.x1-b.x0)*k)/2-b.x0*k;ST.oy=(H-(b.z1-b.z0)*k)/2-b.z0*k;ST.fit=true}
 const sx=x=>x*ST.k+ST.ox,sy=z=>z*ST.k+ST.oy;
 function redraw(){if(!active())return;if(ST.v==='2d')draw2();else if(V3)V3.request()}
 function draw2(){
  if(cv2.hidden)return;const W=cv2.clientWidth,H=cv2.clientHeight;if(!W||!H)return;const dpr=Math.min(devicePixelRatio||1,2);
  if(cv2.width!==Math.round(W*dpr)||cv2.height!==Math.round(H*dpr)){cv2.width=Math.round(W*dpr);cv2.height=Math.round(H*dpr)}
  x2.setTransform(dpr,0,0,dpr,0,0);x2.clearRect(0,0,W,H);if(!ST.fit)fit2(W,H);
  const ink=cvar('--ink')||'#2B1B11',gold=cvar('--gold')||'#B48A42',mute=cvar('--mute')||'#888',k=ST.k;
  x2.strokeStyle=mute;x2.globalAlpha=.16;x2.lineWidth=1;x2.beginPath();
  const gx0=Math.floor(-ST.ox/k),gx1=Math.ceil((W-ST.ox)/k),gz0=Math.floor(-ST.oy/k),gz1=Math.ceil((H-ST.oy)/k);
  for(let x=gx0;x<=gx1;x++){x2.moveTo(sx(x),0);x2.lineTo(sx(x),H)}for(let z=gz0;z<=gz1;z++){x2.moveTo(0,sy(z));x2.lineTo(W,sy(z))}x2.stroke();x2.globalAlpha=1;
  const cur=room();
  S.rooms.forEach(r=>{
   const x=sx(r.ox),y=sy(r.oz),w=r.w*k,d=r.d*k,t=Math.max(5,.11*k);
   x2.fillStyle=r.fc;x2.fillRect(x,y,w,d);x2.fillStyle='rgba(255,255,255,.14)';x2.fillRect(x,y,w,d);
   x2.strokeStyle=ink;x2.lineWidth=t;x2.strokeRect(x+t/2,y+t/2,w-t,d-t);
   if(cur&&r.id===cur.id){x2.strokeStyle=gold;x2.lineWidth=2.5;x2.setLineDash([7,5]);x2.strokeRect(x-4,y-4,w+8,d+8);x2.setLineDash([])}
   x2.fillStyle=ink;x2.font='600 13px IBM Plex Sans Arabic, sans-serif';x2.textAlign='start';x2.direction=AR()?'rtl':'ltr';
   const lab=`${r.n}  ·  ${nf1(r.w)}×${nf1(r.d)} m`;x2.textAlign='left';x2.direction='inherit';x2.fillText(lab,x+t+6,y+t+16);
   const order=[...r.items].sort((a,b)=>(a.t==='rug'?-1:isOpen(a.t)?1:0)-(b.t==='rug'?-1:isOpen(b.t)?1:0));order.forEach(it=>drawItem(it,r,it.id===ST.sel,ink,gold))});
  if(cur){x2.fillStyle=mute;x2.font='12px IBM Plex Sans Arabic, sans-serif';x2.textAlign='center';x2.fillText(nf1(cur.w)+' m',sx(cur.ox+cur.w/2),sy(cur.oz)-12);x2.save();x2.translate(sx(cur.ox)-12,sy(cur.oz+cur.d/2));x2.rotate(-Math.PI/2);x2.fillText(nf1(cur.d)+' m',0,0);x2.restore()}
 }
 function drawItem(it,r,sel,ink,gold){
  if(!CAT[it.t])return;const k=ST.k,w=it.l*k,d=Math.max(it.e*k,5);
  x2.save();x2.translate(sx(r.ox+it.x),sy(r.oz+it.z));x2.rotate(it.r);
  if(it.t==='door'){x2.fillStyle=r.fc;x2.fillRect(-w/2,-4,w,8);x2.strokeStyle=ink;x2.globalAlpha=.55;x2.lineWidth=1;x2.beginPath();x2.arc(-w/2,0,w,0,Math.PI/2);x2.stroke();x2.globalAlpha=1;x2.lineWidth=2.5;x2.beginPath();x2.moveTo(-w/2,0);x2.lineTo(-w/2,w);x2.stroke()}
  else if(it.t==='window'){x2.fillStyle='#BFD9E4';x2.fillRect(-w/2,-4.5,w,9);x2.strokeStyle=ink;x2.lineWidth=1.2;x2.strokeRect(-w/2,-4.5,w,9)}
  else{x2.fillStyle=it.c;x2.globalAlpha=it.t==='rug'?.8:1;x2.fillRect(-w/2,-d/2,w,d);x2.globalAlpha=1;x2.strokeStyle=ink;x2.globalAlpha=.55;x2.lineWidth=1.2;x2.strokeRect(-w/2,-d/2,w,d);x2.globalAlpha=1;
   if(w>46&&d>20&&it.t!=='rug'){x2.fillStyle=ink;x2.globalAlpha=.7;x2.font='11px IBM Plex Sans Arabic, sans-serif';x2.textAlign='center';x2.textBaseline='middle';x2.rotate(-it.r);x2.fillText(cname(it.t),0,0);x2.rotate(it.r);x2.textBaseline='alphabetic';x2.globalAlpha=1}}
  if(sel){const hw=Math.max(w,14)/2,hd=Math.max(d,14)/2;x2.strokeStyle=gold;x2.lineWidth=2.5;x2.strokeRect(-hw-2,-hd-2,hw*2+4,hd*2+4);
   x2.fillStyle=gold;x2.fillRect(hw-1,hd-1,10,10);x2.beginPath();x2.moveTo(0,-hd-2);x2.lineTo(0,-hd-24);x2.stroke();x2.beginPath();x2.arc(0,-hd-24,6,0,7);x2.fill()}
  x2.restore();
 }
 const s2w=(px,py)=>[(px-ST.ox)/ST.k,(py-ST.oy)/ST.k];
 function local(it,r,wx,wz){const dx=wx-(r.ox+it.x),dz=wz-(r.oz+it.z),c=Math.cos(-it.r),s=Math.sin(-it.r);return[dx*c-dz*s,dx*s+dz*c]}
 function hit2(wx,wz){for(const r of S.rooms)for(let i=r.items.length-1;i>=0;i--){const it=r.items[i];if(!CAT[it.t])continue;const[lx,lz]=local(it,r,wx,wz);if(Math.abs(lx)<=Math.max(it.l/2,.14)&&Math.abs(lz)<=Math.max(it.e/2,.14))return{it,r}}return null}
 function roomAt(wx,wz){return S.rooms.find(r=>wx>=r.ox&&wx<=r.ox+r.w&&wz>=r.oz&&wz<=r.oz+r.d)}
 function bind2(){
  cv2.addEventListener('pointerdown',e=>{
   cv2.setPointerCapture(e.pointerId);const b=cv2.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top,[wx,wz]=s2w(px,py),pre=JSON.stringify(S.rooms);
   const f=ST.sel&&itemOf(ST.sel);
   if(f){const[lx,lz]=local(f.it,f.r,wx,wz),hr=16/ST.k,hw=Math.max(f.it.l,14/ST.k)/2,hd=Math.max(f.it.e,14/ST.k)/2;
    if(Math.hypot(lx-hw,lz-hd)<hr&&!isOpen(f.it.t)){drag={m:'scale',it:f.it,r:f.r,pre};return}
    if(Math.hypot(lx,lz+hd+24/ST.k)<hr){drag={m:'rot',it:f.it,r:f.r,pre};return}}
   const h=hit2(wx,wz);
   if(h){ST.sel=h.it.id;ST.rid=h.r.id;drag={m:'move',it:h.it,r:h.r,ox:wx-(h.r.ox+h.it.x),oz:wz-(h.r.oz+h.it.z),pre};renderR();renderL();draw2();return}
   const rr=roomAt(wx,wz);ST.sel=null;
   if(rr){ST.rid=rr.id;drag={m:'room',r:rr,ox:wx-rr.ox,oz:wz-rr.oz,pre};renderR();renderL();draw2();return}
   drag={m:'pan',px,py,ox:ST.ox,oy:ST.oy};renderR();draw2()});
  cv2.addEventListener('pointermove',e=>{
   if(!drag)return;const b=cv2.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top,[wx,wz]=s2w(px,py);
   if(drag.m==='pan'){ST.ox=drag.ox+px-drag.px;ST.oy=drag.oy+py-drag.py}
   else if(drag.m==='move'){const r=drag.r,it=drag.it;it.x=clamp(snapv(wx-r.ox-drag.ox),0,r.w);it.z=clamp(snapv(wz-r.oz-drag.oz),0,r.d);if(isOpen(it.t))snapOpening(it,r)}
   else if(drag.m==='room'){drag.r.ox=Math.max(0,snapv(wx-drag.ox));drag.r.oz=Math.max(0,snapv(wz-drag.oz))}
   else if(drag.m==='scale'){const[lx,lz]=local(drag.it,drag.r,wx,wz);drag.it.l=Math.max(.1,snapv(Math.abs(lx)*2)||.1);drag.it.e=Math.max(.05,snapv(Math.abs(lz)*2)||.05)}
   else if(drag.m==='rot'){let a=Math.atan2(wz-(drag.r.oz+drag.it.z),wx-(drag.r.ox+drag.it.x))+Math.PI/2;if(ST.snap)a=Math.round(a/(Math.PI/12))*(Math.PI/12);drag.it.r=a}
   draw2()});
  const up=()=>{if(!drag)return;const d=drag;drag=null;if(d.pre&&JSON.stringify(S.rooms)!==d.pre){pushUndo(d.pre);commit('rooms');if(d.m==='room')ST.fit=false;refresh()}else if(d.m!=='pan')refresh()};
  cv2.addEventListener('pointerup',up);cv2.addEventListener('pointercancel',up);
  cv2.addEventListener('wheel',e=>{e.preventDefault();const b=cv2.getBoundingClientRect(),px=e.clientX-b.left,py=e.clientY-b.top,f=Math.exp(-e.deltaY*.0015),nk=clamp(ST.k*f,12,260);ST.ox=px-(px-ST.ox)*(nk/ST.k);ST.oy=py-(py-ST.oy)*(nk/ST.k);ST.k=nk;draw2()},{passive:false});
 }

 /* ---- 3D ---- */
 function ensure3(){initRay();if(V3)return;V3=new View3D(cv3);V3.before=cam=>{if(AP)wallFade(AP,cam,ST.v==='walk')}}
 function rebuild3(){
  ensure3();AP=buildApartment(S.rooms);composeScene(V3.s,AP,ST.mood);
  if(V3.sel){V3.s.remove(V3.sel);V3.sel=null}
  const g=ST.sel&&AP.items.get(ST.sel);if(g){V3.sel=new THREE.BoxHelper(g.g,0xD4B26E);V3.s.add(V3.sel)}
  if(!V3.framed){V3.frame(AP);V3.framed=true}V3.request();
 }
 let ray,plane,pt;const initRay=()=>{if(!ray&&typeof THREE!=='undefined'){ray=new THREE.Raycaster();plane=new THREE.Plane(new THREE.Vector3(0,1,0),0);pt=new THREE.Vector3()}};
 function ndc(e){const b=cv3.getBoundingClientRect();return new THREE.Vector2((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1)}
 function bind3(){
  cv3.addEventListener('pointerdown',e=>{
   cv3.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
   if(ptrs.size===2){const[a,b]=[...ptrs.values()];drag={m:'pinch',d:Math.hypot(a.x-b.x,a.y-b.y),rad:V3.rad};return}
   if(ST.v==='walk'||!AP){drag={m:'look',x:e.clientX,y:e.clientY};return}
   ray.setFromCamera(ndc(e),V3.cam);
   const hits=ray.intersectObjects(AP.itemGroups,true);
   if(hits.length){let o=hits[0].object;while(o&&!o.userData.item)o=o.parent;if(o){const id=o.userData.item,f=itemOf(id);ST.sel=id;ST.rid=f.r.id;ray.ray.intersectPlane(plane,pt);const wp=new THREE.Vector3();o.getWorldPosition(wp);drag={m:'item3',id,it:f.it,r:f.r,g:o,dx:pt.x-wp.x,dz:pt.z-wp.z,pre:JSON.stringify(S.rooms)};renderR();renderL();rebuild3();return}}
   const fh=ray.intersectObjects(AP.floors,false);if(fh.length){const rid=fh[0].object.userData.room;if(rid!==ST.rid){ST.rid=rid;renderR();renderL()}}
   if(ST.sel){ST.sel=null;renderR();rebuild3()}
   drag={m:'orbit',x:e.clientX,y:e.clientY}});
  cv3.addEventListener('pointermove',e=>{
   if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});if(!drag)return;
   if(drag.m==='pinch'&&ptrs.size===2){const[a,b]=[...ptrs.values()];V3.rad=clamp(drag.rad*drag.d/Math.max(10,Math.hypot(a.x-b.x,a.y-b.y)),2,40);V3.request();return}
   if(drag.m==='orbit'){V3.th-=(e.clientX-drag.x)*.008;V3.ph=clamp(V3.ph-(e.clientY-drag.y)*.008,.15,1.5);drag.x=e.clientX;drag.y=e.clientY;V3.request()}
   else if(drag.m==='look'){V3.fp.yaw+=(e.clientX-drag.x)*.006;V3.fp.pitch=clamp(V3.fp.pitch-(e.clientY-drag.y)*.004,-.9,.9);drag.x=e.clientX;drag.y=e.clientY;V3.request()}
   else if(drag.m==='item3'){ray.setFromCamera(ndc(e),V3.cam);if(!ray.ray.intersectPlane(plane,pt))return;const it=drag.it,r=drag.r;it.x=clamp(snapv(pt.x-drag.dx-r.ox),0,r.w);it.z=clamp(snapv(pt.z-drag.dz-r.oz),0,r.d);if(isOpen(it.t))snapOpening(it,r);drag.g.position.set(it.x,elev(it),it.z);drag.g.rotation.y=-it.r;V3.request()}});
  const up=e=>{ptrs.delete(e.pointerId);if(ptrs.size<2&&drag&&drag.m==='pinch')drag=null;if(!drag||e.type==='pointercancel'&&!drag)return;if(drag.m==='item3'){const d=drag;drag=null;if(JSON.stringify(S.rooms)!==d.pre){pushUndo(d.pre);commit('rooms');refresh()}}else if(ptrs.size===0)drag=null};
  cv3.addEventListener('pointerup',up);cv3.addEventListener('pointercancel',up);
  cv3.addEventListener('wheel',e=>{e.preventDefault();if(ST.v==='walk'){walk(e.deltaY>0?-.3:.3);return}V3.rad=clamp(V3.rad*(1+e.deltaY*.001),2,40);V3.request()},{passive:false});
 }

 /* ---- AI refine ---- */
 async function refineAI(){
  const txt=$('#aiTxt').value.trim(),r=room();if(!txt||!r||!SMP||ST.busy)return;
  ST.busy=true;$('#aiBtn').disabled=true;$('#aiMsg').textContent=_('Claude يعدّل التصميم…','Claude is editing the design…');
  try{const res=await AI.refineRoom(r,txt);
   mutate(()=>{if(res.wall)r.wc=res.wall;if(res.floor)r.ft=res.floor;if(res.floorColor)r.fc=res.floorColor;if(res.items&&res.items.length)r.items=res.items;ST.sel=null});
   $('#aiMsg').textContent=(res.summary||_('تم التعديل.','Done.'))+' '+_('يمكنك التراجع.','You can undo.');$('#aiTxt').value='';
  }catch(e){$('#aiMsg').textContent=aiErr(e)}
  ST.busy=false;refresh();
 }
 function setView3D(){ST.v='3d';if(cv2){cv2.hidden=true;cv3.hidden=false}ensure3();V3.walk=false}
 return{show,hide,refresh,redraw,ST,room,setView3D,rebuild3,focusRoom(id){ST.rid=id;ST.sel=null;ST.fit=false}};
})();
