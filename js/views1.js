/* ===== router, chrome and shared pieces ===== */
const ROUTES=['home','start','dashboard','journey','timeline','budget','venue','catering','lists','guests','vendors','couple','assistant','studio','designer','prefs'];
const NAV=[['dashboard','الرئيسية','Home'],['journey','رحلة الزواج','Journey'],['budget','الميزانية','Budget'],['guests','المدعوون','Guests'],['timeline','التقويم','Calendar']];
const MORE=[['venue','القاعة','Venue'],['catering','الضيافة والتموين','Catering'],['lists','العروس والعريس','Bride and groom'],['vendors','الموردون والخدمات','Vendors'],['couple','مساحة الزوجين','Couple space'],['assistant','مساعد مراسيم','Assistant'],['studio','استوديو الدار 3D','Home studio 3D'],['designer','مصمم الدار بالذكاء','Home AI designer'],['prefs','الإعدادات','Settings']];
let ROUTE='home';const V={},AFTER={},A={},C={},F={};
let HERO=null,MOREOPEN=false;
const go=r=>{location.hash=r};
function chrome(){
 const h=document.documentElement;h.lang=AR()?'ar':'en';h.dir=AR()?'rtl':'ltr';
 if(PREF.theme==='auto')h.removeAttribute('data-theme');else h.dataset.theme=PREF.theme;
 const inMore=MORE.some(m=>m[0]===ROUTE);
 $('#nav').innerHTML=NAV.map(n=>`<a href="#${n[0]}" class="${ROUTE===n[0]?'on':''}" ${ROUTE===n[0]?'aria-current="page"':''}>${_(n[1],n[2])}</a>`).join('')+`<button class="morebtn ${inMore?'on':''}" data-a="more" aria-expanded="${MOREOPEN}" aria-haspopup="true">${_('المزيد','More')} ▾</button>`;
 const mm=$('#moreMenu');mm.hidden=!MOREOPEN;mm.innerHTML=MORE.map(n=>`<a href="#${n[0]}" class="${ROUTE===n[0]?'on':''}">${_(n[1],n[2])}</a>`).join('');
 $('#lang').textContent=AR()?'English':'العربية';
 $('#themeBtn').setAttribute('aria-label',_('تبديل المظهر','Toggle theme'));
 $('#ft').hidden=ROUTE==='studio';const fb=$('#fab');if(fb)fb.hidden=ROUTE==='studio';
 $('#ftTxt').textContent=_('مراسيم. من فرحة العمر إلى تفاصيل الدار.','MARASEEM. From your wedding day to your dream home.');
 setBadge(BADGE);
}
function render(){
 if(!S)return;const y=scrollY;
 if(HERO&&ROUTE!=='home'){HERO.stop()}
 MOREOPEN=false;
 if(ROUTE==='studio'){$('#view').hidden=true;chrome();Studio.show()}
 else{Studio.hide();const v=$('#view');v.hidden=false;v.innerHTML=(V[ROUTE]||V.home)();v.classList.remove('pg');void v.offsetWidth;v.classList.add('pg');chrome();AFTER[ROUTE]&&AFTER[ROUTE]();if(window.revealInit)revealInit();scrollTo(0,y)}
}
let LASTH=null;
function onHash(){const n=location.hash.slice(1);const r=ROUTES.includes(n)?n:(n===''?(S.core.auto&&!PREF.began?'start':'dashboard'):'home');const ch=n!==LASTH;LASTH=n;ROUTE=r;render();if(ch)scrollTo(0,0)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&A[b.dataset.a])A[b.dataset.a](b,e);if(MOREOPEN&&!e.target.closest('#moreMenu,.morebtn')){MOREOPEN=false;const m=$('#moreMenu');if(m)m.hidden=true}});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(b&&C[b.dataset.c])C[b.dataset.c](b,e)});
document.addEventListener('submit',e=>{const f=e.target.closest('[data-f]');if(f&&F[f.dataset.f]){e.preventDefault();F[f.dataset.f](f,e)}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&MOREOPEN){MOREOPEN=false;chrome()}});
A.more=()=>{MOREOPEN=!MOREOPEN;chrome()};
A.lang=()=>{PREF.lang=AR()?'en':'ar';savePref();render()};
A.theme=()=>{const dark=PREF.theme==='dark'||(PREF.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches);PREF.theme=dark?'light':'dark';savePref();render()};

/* ===== shared building blocks ===== */
function aptSVG(rooms){
 if(!rooms.length)return'';
 const x0=Math.min(...rooms.map(r=>r.ox))-.3,z0=Math.min(...rooms.map(r=>r.oz))-.3,x1=Math.max(...rooms.map(r=>r.ox+r.w))+.3,z1=Math.max(...rooms.map(r=>r.oz+r.d))+.3;
 return`<svg viewBox="${x0} ${z0} ${x1-x0} ${z1-z0}" class="plan-svg" role="img" aria-label="${_('مخطط الشقة','Apartment plan')}">`+rooms.map(r=>planSVG(r).replace(/^<svg viewBox="([^"]+)"/,(m,vb)=>`<svg x="${r.ox-.3}" y="${r.oz-.3}" width="${r.w+.6}" height="${r.d+.6}" viewBox="${vb}"`)).join('')+'</svg>';
}
function donut(parts,total,c1,c2){
 const R=52,Cc=2*Math.PI*R;let off=0;
 const segs=parts.filter(p=>p.v>0).map(p=>{const len=total?Math.min(Cc,p.v/total*Cc):0;const s=`<circle r="${R}" cx="70" cy="70" fill="none" style="stroke:${p.c}" stroke-width="16" stroke-dasharray="${len} ${Cc-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"/>`;off+=len;return s}).join('');
 return`<svg viewBox="0 0 140 140" class="donut" role="img" aria-label="${esc(c2)}"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--line)" stroke-width="16"/>${segs}<text x="70" y="70" text-anchor="middle" class="dn">${esc(c1)}</text><text x="70" y="88" text-anchor="middle" class="dl">${esc(c2)}</text></svg>`;
}
const bar=(p,cls='')=>`<div class="bar ${cls}" role="progressbar" aria-valuenow="${Math.round(p)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${clamp(p,0,100)}%"></i></div>`;
const CC=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)','var(--c6)','var(--c7)','var(--c8)'];
function demoBanner(){return S.core.auto?`<div class="note"><span>${_('هذه خطة مقترحة بأرقام تقديرية. عدّلا أي شيء، أو أدخلا تاريخكما وميزانيتكما لتصير أدق.','This is a suggested plan with estimated figures. Edit anything, or add your date and budget to make it precise.')}</span><a class="btn sm gold" href="#start">${_('أدخلا بياناتكما','Add your details')}</a></div>`:''}
function dueChip(t){const d=dueOf(t);if(!d)return`<span class="chip">${_('بلا موعد','No date')}</span>`;const n=daysTo(d);if(t.done)return`<span class="chip ok">${fmtD(d,{day:'numeric',month:'short'})}</span>`;if(n<0)return`<span class="chip bad">${_('متأخرة','Overdue')} · ${fmtD(d,{day:'numeric',month:'short'})}</span>`;if(n<=14)return`<span class="chip warn">${fmtD(d,{day:'numeric',month:'short'})}</span>`;return`<span class="chip">${fmtD(d,{day:'numeric',month:'short'})}</span>`}
/* ===== GUESTS AND TABLES (page lives in wed.js) ===== */
let V_guests,V_tables;
V_guests=()=>{
 const g=S.guests,f=PREF.gf||'all',list=g.filter(x=>f==='all'||x.rsvp===f),sum=k=>g.filter(x=>x.rsvp===k).reduce((a,x)=>a+x.n,0);
 return`<div class="kv wrapkv"><span>${_('المدعوون','Invited')}</span><b>${nf(g.reduce((a,x)=>a+x.n,0))}</b><span>${_('سيحضرون','Attending')}</span><b>${nf(sum('yes'))}</b><span>${_('اعتذروا','Declined')}</span><b>${nf(sum('no'))}</b><span>${_('بانتظار الرد','Waiting')}</span><b>${nf(sum('wait'))}</b></div>
 <form class="inline wrap" data-f="guest"><input type="text" name="name" placeholder="${_('اسم الضيف أو العائلة','Guest or family name')}" aria-label="${_('الاسم','Name')}" required><select name="grp" aria-label="${_('المجموعة','Group')}">${GROUPS_G.map(x=>`<option value="${x}">${gname(x)}</option>`).join('')}</select><input type="number" name="n" min="1" max="50" value="1" aria-label="${_('عدد الأشخاص','People')}" class="sm-in"><button class="btn gold">${_('إضافة','Add')}</button></form><p id="gErr" class="err" role="alert"></p>
 <div class="chips">${[['all',_('الكل','All')],['yes',_('سيحضرون','Attending')],['wait',_('بانتظار الرد','Waiting')],['no',_('اعتذروا','Declined')]].map(x=>`<button class="chip-b ${f===x[0]?'on':''}" data-a="gf" data-f="${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="list">${list.map(x=>`<div class="row"><span class="grow"><b>${esc(x.name)}</b> <span class="mute small">${esc(gname(x.grp))} · ${nf(x.n)} ${_('أشخاص','people')}</span></span>
 <select data-c="rsvp" data-id="${x.id}" aria-label="RSVP"><option value="wait" ${x.rsvp==='wait'?'selected':''}>${_('بانتظار الرد','Waiting')}</option><option value="yes" ${x.rsvp==='yes'?'selected':''}>${_('سيحضر','Attending')}</option><option value="no" ${x.rsvp==='no'?'selected':''}>${_('اعتذر','Declined')}</option></select>
 <button class="lnk bad" data-a="gdel" data-id="${x.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('')||`<div class="empty"><p>${_('لا ضيوف هنا بعد. أضيفا أول ضيف من النموذج أعلاه.','No guests here yet. Add the first one with the form above.')}</p></div>`}</div>`;
};
F.guest=f=>{const fd=Object.fromEntries(new FormData(f)),n=Math.round(+fd.n),name=String(fd.name||'').trim();
 if(!name){$('#gErr').textContent=_('اكتبا اسم الضيف.','Enter a guest name.');return}if(!(n>=1&&n<=50)){$('#gErr').textContent=_('عدد الأشخاص بين 1 و50.','People must be between 1 and 50.');return}
 S.guests.push({id:uid(),name:name.slice(0,60),grp:fd.grp,n,rsvp:'wait',table:0});commit('guests');render()};
A.gf=b=>{PREF.gf=b.dataset.f;savePref();render()};
A.gdel=b=>{S.guests=S.guests.filter(x=>x.id!==b.dataset.id);commit('guests');render()};
C.rsvp=b=>{const g=S.guests.find(x=>x.id===b.dataset.id);if(g){g.rsvp=b.value;if(b.value==='no')g.table=0;commit('guests');render()}};

V_tables=()=>{
 const N=S.core.tables,cap=S.core.seat,conf=S.guests.filter(g=>g.rsvp==='yes'),un=conf.filter(g=>!g.table||g.table>N);
 const used=t=>conf.filter(g=>g.table===t).reduce((a,g)=>a+g.n,0);
 return`<div class="inline wrap"><label class="inl">${_('عدد الطاولات','Tables')} <input type="number" min="1" max="80" value="${N}" data-c="tn" class="sm-in"></label><label class="inl">${_('مقاعد كل طاولة','Seats per table')} <input type="number" min="2" max="30" value="${cap}" data-c="tc" class="sm-in"></label><button class="btn line" data-a="autoseat">${_('توزيع تلقائي','Auto-seat')}</button></div>
 <p class="mute small">${_('يوزّع المؤكدين مع بقاء كل مجموعة معاً قدر الإمكان.','Seats confirmed guests, keeping each group together where possible.')}</p>
 ${un.length?`<div class="unseated"><b>${_('بلا طاولة','Unseated')}:</b> ${un.map(g=>`<span class="chip">${esc(g.name)} · ${g.n}<select data-c="seat" data-id="${g.id}" aria-label="${_('الطاولة','Table')}"><option value="0">${_('اختر','Pick')}</option>${Array.from({length:N},(_x,i)=>`<option value="${i+1}">${i+1}</option>`).join('')}</select></span>`).join(' ')}</div>`:''}
 ${conf.length?'':`<div class="empty"><p>${_('لا ضيوف مؤكدون بعد. عيّنوا الردود من تبويب الضيوف.','No confirmed guests yet. Set RSVPs in the Guests tab.')}</p></div>`}
 <div class="tables">${Array.from({length:N},(_x,i)=>{const t=i+1,u=used(t),over=u>cap;return`<div class="tbl ${over?'over':''}"><div class="tbl-h"><b>${_('طاولة','Table')} ${nf(t)}</b><span class="${over?'bad':'mute'}">${nf(u)}/${nf(cap)}</span></div>${bar(pct(u,cap),over?'bad':'')}<ul>${conf.filter(g=>g.table===t).map(g=>`<li>${esc(g.name)} <span class="mute">${g.n}</span> <button class="lnk" data-a="unseat" data-id="${g.id}" aria-label="${_('إزالة','Remove')}">×</button></li>`).join('')}</ul></div>`}).join('')}</div>`;
};
C.tn=b=>{S.core.tables=clamp(Math.round(+b.value)||1,1,80);commit('core');render()};
C.tc=b=>{S.core.seat=clamp(Math.round(+b.value)||2,2,30);commit('core');render()};
C.seat=b=>{const g=S.guests.find(x=>x.id===b.dataset.id);if(g&&+b.value){g.table=+b.value;commit('guests');render()}};
A.unseat=b=>{const g=S.guests.find(x=>x.id===b.dataset.id);if(g){g.table=0;commit('guests');render()}};
A.autoseat=()=>{
 const N=S.core.tables,cap=S.core.seat,conf=S.guests.filter(g=>g.rsvp==='yes');conf.forEach(g=>g.table=0);
 const order=[...conf].sort((a,b)=>String(a.grp).localeCompare(String(b.grp))||b.n-a.n);const fill=Array(N+1).fill(0);let miss=0;
 order.forEach(g=>{let t=0;for(let i=1;i<=N;i++){if(fill[i]+g.n<=cap){t=i;break}}if(!t){let m=1;for(let i=2;i<=N;i++)if(fill[i]<fill[m])m=i;t=m;if(fill[m]+g.n>cap)miss++}g.table=t;fill[t]+=g.n});
 commit('guests');render();toast(miss?_('بعض الطاولات تجاوزت سعتها. زيدوا الطاولات.','Some tables went over capacity. Add tables.'):_('تم توزيع الضيوف','Guests seated'))};

