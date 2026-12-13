'use strict';
/* ===== helpers shared by the planning pages ===== */
const todayS=()=>iso(new Date());
const numIn=(v,max)=>clamp(Math.round(+v)||0,0,max||1e8);
function upsertExpense(ref,fields){
 S.expenses=S.expenses.filter(e=>e.ref!==ref);
 if(fields&&fields.a>0)S.expenses.push(Object.assign({id:uid(),d:todayS(),by:PREF.me||'a',ref},fields));
 commit('expenses');
}
function pageHead(t,lead){return`<header class="page-head rv"><h1 class="disp">${t}</h1><p class="lead2">${lead}</p></header>`}
const kvRow=(a,b,cls)=>`<span>${a}</span><b class="${cls||''}">${b}</b>`;

/* ===== GUESTS page wraps the guest list and the tables ===== */
V.guests=()=>{
 const tab=PREF.gtab||'guests',g=S.guests,inv=g.reduce((a,x)=>a+x.n,0);
 return`<section class="wrap page">${pageHead(_('المدعوون','Guests'),_('قائمة المدعوين والردود وتوزيع الطاولات في مكان واحد.','Guest list, RSVPs and seating in one place.'))}${demoBanner()}
 <div class="tabs" role="tablist">${[['guests',_('قائمة الضيوف','Guest list')],['tables',_('الطاولات','Tables')]].map(x=>`<button role="tab" class="tab ${tab===x[0]?'on':''}" aria-selected="${tab===x[0]}" data-a="gtab" data-k="${x[0]}">${x[1]}</button>`).join('')}</div>
 ${S.core.guestsEst&&inv>S.core.guestsEst?`<p class="chip warn">${_(`قائمتكما (${nf(inv)}) أكبر من العدد المتوقع (${nf(S.core.guestsEst)}). راجعا ميزانية الضيافة.`,`Your list (${nf(inv)}) is above the expected ${nf(S.core.guestsEst)}. Review catering cost.`)}</p>`:''}
 ${tab==='guests'?V_guests():V_tables()}</section>`;
};
A.gtab=b=>{PREF.gtab=b.dataset.k;savePref();render()};

/* ===== TIMELINE: calendar + agenda ===== */
const EVK={task:['مهمة','Task'],visit:['زيارة قاعة','Venue visit'],hold:['انتهاء حجز','Hold ends'],pay:['دفعة مورد','Vendor payment'],event:['مناسبة','Occasion'],fitting:['قياس أو تجربة','Fitting or trial'],family:['عائلية','Family'],night:['برنامج الليلة','Wedding night'],wedding:['يوم الزفاف','Wedding day']};
const evkName=k=>(EVK[k]||EVK.event)[AR()?0:1];
function tlItems(){
 const it=[];
 S.tasks.forEach(t=>{const d=dueOf(t);if(d)it.push({d,k:'task',t:taskTitle(t),done:t.done})});
 S.venues.forEach(v=>{if(v.visit)it.push({d:v.visit,k:'visit',t:_('زيارة: ','Visit: ')+v.name});if(v.hold&&v.status!=='booked')it.push({d:v.hold,k:'hold',t:_('ينتهي الحجز المبدئي: ','Hold ends: ')+v.name})});
 S.vendors.forEach(v=>{if(v.due)it.push({d:v.due,k:'pay',t:_('دفعة: ','Payment: ')+v.name})});
 S.events.forEach(e=>it.push({d:e.date,k:e.kind||'event',t:e.t,time:e.time,id:e.id}));
 if(S.core.date)it.push({d:S.core.date,k:'wedding',t:_('يوم الزفاف','Wedding day')});
 return it;
}
function monthKey(){const m=PREF.tlm;if(m&&/^\d{4}-\d{2}$/.test(m))return m;return todayS().slice(0,7)}
V.timeline=()=>{
 const mk=monthKey(),[y,m]=mk.split('-').map(Number),first=new Date(y,m-1,1),lead=first.getDay(),dim=new Date(y,m,0).getDate();
 const all=tlItems(),by={};all.forEach(i=>{(by[i.d]=by[i.d]||[]).push(i)});
 const sel=PREF.tld&&/^\d{4}-\d{2}-\d{2}$/.test(PREF.tld)?PREF.tld:todayS(),tod=todayS(),wd=S.core.date;
 const heads=Array.from({length:7},(_x,i)=>new Intl.DateTimeFormat(loc(),{weekday:'short'}).format(new Date(2023,0,1+i)));
 let cells='';for(let i=0;i<lead;i++)cells+='<span class="cd empty"></span>';
 for(let d=1;d<=dim;d++){const ds=`${mk}-${String(d).padStart(2,'0')}`,L=by[ds]||[],kinds=[...new Set(L.map(x=>x.k))].slice(0,4);
  cells+=`<button class="cd ${ds===tod?'today':''} ${ds===sel?'sel':''} ${ds===wd?'wed':''}" data-a="tlday" data-d="${ds}" aria-label="${fmtD(ds,{day:'numeric',month:'long'})}${L.length?'، '+nf(L.length):''}" ${ds===sel?'aria-current="date"':''}><span class="dn">${nf(d)}</span><span class="dots">${kinds.map(k=>`<i class="k-${k}"></i>`).join('')}</span></button>`}
 const day=(by[sel]||[]).sort((a,b)=>(a.time||'').localeCompare(b.time||''));
 const up=all.filter(i=>{const n=daysTo(i.d);return n!==null&&n>=0&&n<=45&&!i.done&&i.k!=='night'}).sort((a,b)=>a.d.localeCompare(b.d)).slice(0,10);
 const hasRun=S.events.some(e=>e.kind==='night');
 return`<section class="wrap page">${pageHead(_('الجدول الزمني','Timeline'),_('كل مواعيد زواجكما في تقويم واحد: المهام والزيارات والدفعات والمناسبات.','All your dates in one calendar: tasks, visits, payments and occasions.'))}${demoBanner()}
 <div class="cal-grid"><div class="blk rv"><div class="cal-bar"><button class="btn line sm" data-a="tlnav" data-n="-1" aria-label="${_('الشهر السابق','Previous month')}">${AR()?'›':'‹'}</button><h2>${fmtD(mk+'-01',{month:'long',year:'numeric'})}</h2><button class="btn line sm" data-a="tlnav" data-n="1" aria-label="${_('الشهر التالي','Next month')}">${AR()?'‹':'›'}</button><button class="btn line sm" data-a="tltoday">${_('اليوم','Today')}</button></div>
 <div class="cal" role="grid">${heads.map(h=>`<span class="ch" role="columnheader">${h}</span>`).join('')}${cells}</div>
 <div class="legend">${['task','visit','pay','event','wedding'].map(k=>`<span><i class="k-${k}"></i>${evkName(k)}</span>`).join('')}</div></div>
 <div class="side"><div class="blk rv"><h2>${fmtD(sel,{weekday:'long',day:'numeric',month:'long'})}</h2>${day.length?day.map(i=>`<div class="ag ${i.done?'done':''}"><i class="k-${i.k}"></i><span class="grow">${i.time?`<b>${esc(i.time)}</b> `:''}${esc(i.t)}<small class="mute"> ${evkName(i.k)}</small></span>${i.id?`<button class="lnk bad" data-a="evdel" data-id="${i.id}" aria-label="${_('حذف','Delete')}">×</button>`:''}</div>`).join(''):`<p class="mute">${_('لا شيء في هذا اليوم.','Nothing on this day.')}</p>`}
 <form class="stack" data-f="ev"><input type="hidden" name="date" value="${sel}"><input type="text" name="t" placeholder="${_('عنوان المناسبة أو الموعد','Occasion or appointment')}" aria-label="${_('العنوان','Title')}" required maxlength="80"><div class="inline wrap"><input type="time" name="time" aria-label="${_('الوقت','Time')}"><select name="kind" aria-label="${_('النوع','Type')}">${['event','fitting','family'].map(k=>`<option value="${k}">${evkName(k)}</option>`).join('')}</select><button class="btn gold sm">${_('أضف إلى هذا اليوم','Add to this day')}</button></div></form></div>
 <div class="blk rv"><h2>${_('القادم خلال 45 يوماً','Next 45 days')}</h2>${up.map(i=>`<div class="ag"><i class="k-${i.k}"></i><span class="grow">${esc(i.t)}</span><span class="chip">${fmtD(i.d,{day:'numeric',month:'short'})}</span></div>`).join('')||`<p class="mute">${_('لا مواعيد قريبة.','Nothing coming up.')}</p>`}</div>
 <div class="blk rv"><h2>${_('برنامج ليلة الزفاف','Wedding-night run sheet')}</h2><p class="mute small">${_('يولّد جدولاً مقترحاً للمساء لتعدّلاه مع المنسق. المواعيد تقديرية.','Generates a suggested evening schedule to adjust with your coordinator. Times are estimates.')}</p><button class="btn line sm" data-a="runsheet" ${S.core.date?'':'disabled'}>${hasRun?_('أعد توليد البرنامج','Regenerate'):_('ولّد برنامج الليلة','Generate run sheet')}</button></div></div></div></section>`;
};
A.tlnav=b=>{const [y,m]=monthKey().split('-').map(Number),d=new Date(y,m-1+(+b.dataset.n),1);PREF.tlm=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;savePref();render()};
A.tltoday=()=>{PREF.tlm=todayS().slice(0,7);PREF.tld=todayS();savePref();render()};
A.tlday=b=>{PREF.tld=b.dataset.d;savePref();render()};
F.ev=f=>{const fd=Object.fromEntries(new FormData(f)),t=String(fd.t||'').trim();if(!t||!fd.date)return;S.events.push({id:uid(),date:fd.date,t:t.slice(0,80),time:fd.time||'',kind:fd.kind||'event'});commit('events');render()};
A.evdel=b=>{S.events=S.events.filter(e=>e.id!==b.dataset.id);commit('events');render()};
A.runsheet=()=>{
 if(!S.core.date)return;
 const rows=[['15:00',_('وصول المصور والمنسق للقاعة','Photographer and coordinator arrive')],['16:00',_('جاهزية القاعة والطاولات والكوشة','Hall, tables and stage ready')],['18:00',_('تجهيز العروس ومراجعة القائمة الأخيرة','Bride preparation, final list check')],['20:00',_('استقبال الضيوف','Guests arrive')],['21:00',_('دخول العروسين','The couple enters')],['21:30',_('التصوير مع العائلتين','Photos with both families')],['22:30',_('العشاء والضيافة','Dinner and hospitality')],['23:30',_('القالب والتقاط الصور','Cake and photos')],['00:30',_('توديع الضيوف وانتهاء الحفل','Farewell, end of the event')]];
 S.events=S.events.filter(e=>e.kind!=='night');
 rows.forEach(r=>S.events.push({id:uid(),date:S.core.date,t:r[1],time:r[0],kind:'night'}));
 commit('events');PREF.tld=S.core.date;PREF.tlm=S.core.date.slice(0,7);savePref();render();toast(_('أُضيف برنامج الليلة إلى التقويم','Run sheet added to the calendar'));
};

/* ===== VENUE ===== */
const VST={lead:['مهتمون','Interested'],visit:['تمت الزيارة','Visited'],booked:['محجوزة','Booked'],rejected:['مستبعدة','Rejected']};
const vst=k=>(VST[k]||VST.lead)[AR()?0:1];
function setVenueStatus(v,st){
 v.status=st;
 if(st==='booked'){S.venues.forEach(o=>{if(o!==v&&o.status==='booked')o.status='visit';upsertExpense('ven'+o.id,null)});
  if((+v.deposit||0)>0)upsertExpense('ven'+v.id,{t:_('عربون القاعة: ','Venue deposit: ')+v.name,a:+v.deposit,c:'venue'})}
 else upsertExpense('ven'+v.id,null);
 commit('venues');
}
V.venue=()=>{
 const est=+S.core.guestsEst||0,pv=+S.core.plan.venue||0,list=[...S.venues].sort((a,b)=>({booked:0,visit:1,lead:2,rejected:3}[a.status]-{booked:0,visit:1,lead:2,rejected:3}[b.status]));
 const card=v=>{const fit=est&&v.cap?(v.cap>=est?'ok':'bad'):'',over=pv&&v.price>pv;
  return`<article class="vcard ${v.status} rv"><div class="vc-h"><div><h3>${esc(v.name)}</h3><p class="mute small">${esc(v.city||'')} ${v.phone?'· '+esc(v.phone):''}</p></div><select data-c="vstat" data-id="${v.id}" aria-label="${_('الحالة','Status')}">${Object.keys(VST).map(k=>`<option value="${k}" ${v.status===k?'selected':''}>${vst(k)}</option>`).join('')}</select></div>
  <div class="vc-g"><label>${_('السعة','Capacity')}<input type="number" min="0" value="${v.cap||0}" data-c="vf" data-k="cap" data-id="${v.id}"></label><label>${_('السعر (ر.س)','Price (SAR)')}<input type="number" min="0" step="500" value="${v.price||0}" data-c="vf" data-k="price" data-id="${v.id}"></label><label>${_('العربون (ر.س)','Deposit (SAR)')}<input type="number" min="0" step="500" value="${v.deposit||0}" data-c="vf" data-k="deposit" data-id="${v.id}"></label>
  <label>${_('موعد الزيارة','Visit date')}<input type="date" value="${v.visit||''}" data-c="vf" data-k="visit" data-id="${v.id}"></label><label>${_('انتهاء الحجز المبدئي','Hold until')}<input type="date" value="${v.hold||''}" data-c="vf" data-k="hold" data-id="${v.id}"></label><label>${_('ملاحظات','Notes')}<input type="text" maxlength="120" value="${esc(v.note||'')}" data-c="vf" data-k="note" data-id="${v.id}"></label></div>
  <div class="vc-f">${fit?`<span class="chip ${fit}">${fit==='ok'?_('تتسع لضيوفكما','Fits your guests'):_(`أقل من ${nf(est)} ضيفاً`,`Below ${nf(est)} guests`)}</span>`:''}${over?`<span class="chip warn">${_('أعلى من ميزانية القاعة','Above venue budget')} ${sar(v.price-pv)}</span>`:v.price?`<span class="chip ok">${_('ضمن ميزانية القاعة','Within venue budget')}</span>`:''}${v.price&&v.cap?`<span class="chip">${sar(v.price/v.cap)} ${_('للمقعد','per seat')}</span>`:''}<span class="grow"></span>${v.status!=='booked'?`<button class="btn gold sm" data-a="vbook" data-id="${v.id}">${_('تأكيد الحجز','Mark as booked')}</button>`:''}<button class="lnk bad" data-a="vdel" data-id="${v.id}">${_('حذف','Delete')}</button></div></article>`};
 return`<section class="wrap page">${pageHead(_('القاعة','Venue'),_('قارنا القاعات بالسعة والسعر والمواعيد، وأكّدا الحجز حين تقرران.','Compare venues by capacity, price and dates, then confirm the booking.'))}${demoBanner()}
 <div class="kv wrapkv rv">${kvRow(_('الضيوف المتوقعون','Expected guests'),nf(est))}${kvRow(_('ميزانية القاعة','Venue budget'),sar(pv))}${kvRow(_('خيارات قيد المتابعة','Options in play'),nf(S.venues.filter(v=>v.status!=='rejected').length))}</div>
 <div class="vgrid">${list.map(card).join('')||`<div class="empty"><p>${_('لم تضيفا قاعات بعد.','No venues yet.')}</p></div>`}</div>
 <h3>${_('إضافة قاعة','Add a venue')}</h3><form class="inline wrap" data-f="venue"><input type="text" name="name" placeholder="${_('اسم القاعة','Venue name')}" aria-label="${_('الاسم','Name')}" required maxlength="60"><input type="text" name="city" placeholder="${_('المدينة','City')}" aria-label="${_('المدينة','City')}" maxlength="30"><input type="number" name="cap" min="0" placeholder="${_('السعة','Capacity')}" aria-label="${_('السعة','Capacity')}"><input type="number" name="price" min="0" placeholder="${_('السعر','Price')}" aria-label="${_('السعر','Price')}"><button class="btn gold">${_('إضافة','Add')}</button></form>
 <p class="mute small">${_('الأسعار والسعات التي تدخلانها هي من عروض القاعات نفسها، ولا تأتي من مصدر خارجي.','Prices and capacities are the ones you enter from each venue offer; none come from an outside source.')}</p></section>`;
};
F.venue=f=>{const fd=Object.fromEntries(new FormData(f)),n=String(fd.name||'').trim();if(!n)return;S.venues.push({id:uid(),name:n.slice(0,60),city:String(fd.city||'').slice(0,30),cap:numIn(fd.cap,20000),price:numIn(fd.price),status:'lead',visit:'',hold:'',deposit:0,phone:'',note:''});commit('venues');render()};
C.vf=b=>{const v=S.venues.find(x=>x.id===b.dataset.id);if(!v)return;const k=b.dataset.k;v[k]=['cap','price','deposit'].includes(k)?numIn(b.value):b.value;
 if(v.status==='booked'&&k==='deposit')upsertExpense('ven'+v.id,v.deposit>0?{t:_('عربون القاعة: ','Venue deposit: ')+v.name,a:v.deposit,c:'venue'}:null);commit('venues');render()};
C.vstat=b=>{const v=S.venues.find(x=>x.id===b.dataset.id);if(v){setVenueStatus(v,b.value);render()}};
A.vbook=b=>{const v=S.venues.find(x=>x.id===b.dataset.id);if(v){setVenueStatus(v,'booked');render();toast(_('تم تأكيد حجز القاعة','Venue booked'))}};
A.vdel=b=>{S.venues=S.venues.filter(x=>x.id!==b.dataset.id);upsertExpense('ven'+b.dataset.id,null);commit('venues');render()};

/* ===== CATERING ===== */
const CK={drinks:['مشروبات','Drinks'],coffee:['قهوة وشاي','Coffee and tea'],starter:['مقبلات','Starters'],main:['أطباق رئيسية','Mains'],dessert:['حلويات','Desserts'],drink:['مشروبات','Drinks'],other:['أخرى','Other']};
const ckName=k=>(CK[k]||CK.other)[AR()?0:1];
function caterGuests(){
 const c=S.cater,inv=S.guests.reduce((a,g)=>a+g.n,0),conf=S.guests.filter(g=>g.rsvp==='yes').reduce((a,g)=>a+g.n,0);
 return c.basis==='inv'?inv:c.basis==='conf'?conf:c.basis==='manual'?(+c.manual||0):(+S.core.guestsEst||0);
}
const caterPP=()=>{const s=S.cater.items.reduce((a,i)=>a+(+i.pp||0),0);return s>0?s:(+S.cater.pp||0)};
function caterTotals(){const c=S.cater,n=caterGuests(),eff=Math.ceil(n*(1+(+c.buffer||0)/100)),food=eff*caterPP(),svc=c.services.reduce((a,s)=>a+(+s.cost||0),0);return{n,eff,food,svc,total:food+svc}}
V.catering=()=>{
 const c=S.cater,t=caterTotals(),plan=+S.core.plan.catering||0,spent=spentBy('catering'),perAvail=t.eff?plan/t.eff:0,diff=plan-t.total;
 const basis=[['est',_('العدد المتوقع','Expected count'),S.core.guestsEst],['inv',_('كل المدعوين','Everyone invited'),S.guests.reduce((a,g)=>a+g.n,0)],['conf',_('المؤكدون فقط','Confirmed only'),S.guests.filter(g=>g.rsvp==='yes').reduce((a,g)=>a+g.n,0)],['manual',_('عدد أحدده','A number I set'),c.manual]];
 return`<section class="wrap page">${pageHead(_('الضيافة والتموين','Hospitality and catering'),_('حدّدا عدد الضيوف وتكلفة الفرد والبوفيه، ونحسب لكما الإجمالي مقابل ميزانيتكما.','Set guests, per-head cost and buffet, and we total it against your budget.'))}${demoBanner()}
 <div class="split2"><div class="blk rv"><h2>${_('عدد الضيوف للضيافة','Guest count for catering')}</h2><div class="chips">${basis.map(b=>`<button class="chip-b ${c.basis===b[0]?'on':''}" data-a="cbasis" data-k="${b[0]}" aria-pressed="${c.basis===b[0]}">${b[1]} · ${nf(b[2])}</button>`).join('')}</div>
 ${c.basis==='manual'?`<div class="fld"><label for="cman">${_('العدد','Count')}</label><input id="cman" type="number" min="0" value="${c.manual}" data-c="cfield" data-k="manual"></div>`:''}
 <div class="fld"><label for="cbuf">${_('هامش إضافي للضيوف غير المتوقعين (%)','Extra margin for unexpected guests (%)')}</label><input id="cbuf" type="number" min="0" max="50" value="${c.buffer}" data-c="cfield" data-k="buffer"></div>
 ${c.items.reduce((a,i)=>a+(+i.pp||0),0)>0?'':`<div class="fld"><label for="cpp">${_('تكلفة الفرد الإجمالية (ر.س)','Total cost per head (SAR)')}</label><input id="cpp" type="number" min="0" value="${c.pp||0}" data-c="cfield" data-k="pp"></div>`}
 <h3>${_('أصناف البوفيه والضيافة','Buffet and hospitality items')}</h3>
 <div class="list sm">${c.items.map(i=>`<div class="row"><label class="chk grow"><input type="checkbox" data-c="citem" data-id="${i.id}" data-k="done" ${i.done?'checked':''}><span>${esc(tx(i.n))} <small class="mute">${ckName(i.k)}</small></span></label><label class="inl">${_('للفرد','per head')}<input type="number" min="0" class="sm-in" value="${i.pp||0}" data-c="citem" data-id="${i.id}" data-k="pp"></label><button class="lnk bad" data-a="cidel" data-id="${i.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('')}</div>
 <form class="inline wrap" data-f="citem"><input type="text" name="n" placeholder="${_('صنف جديد','New item')}" aria-label="${_('الصنف','Item')}" required maxlength="60"><select name="k" aria-label="${_('النوع','Type')}">${Object.keys(CK).map(k=>`<option value="${k}">${ckName(k)}</option>`).join('')}</select><input type="number" name="pp" min="0" placeholder="${_('للفرد','Per head')}" aria-label="${_('للفرد','Per head')}"><button class="btn gold sm">${_('إضافة','Add')}</button></form>
 <h3>${_('خدمات الضيافة','Hospitality services')}</h3>
 <div class="list sm">${c.services.map(s=>`<div class="row"><label class="chk grow"><input type="checkbox" data-c="csvc" data-id="${s.id}" data-k="done" ${s.done?'checked':''}><span>${esc(tx(s.n))}</span></label><label class="inl">${_('التكلفة','cost')}<input type="number" min="0" class="sm-in" value="${s.cost||0}" data-c="csvc" data-id="${s.id}" data-k="cost"></label><button class="lnk bad" data-a="csdel" data-id="${s.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('')}</div>
 <form class="inline wrap" data-f="csvc"><input type="text" name="n" placeholder="${_('خدمة جديدة','New service')}" aria-label="${_('الخدمة','Service')}" required maxlength="60"><input type="number" name="cost" min="0" placeholder="${_('التكلفة','Cost')}" aria-label="${_('التكلفة','Cost')}"><button class="btn gold sm">${_('إضافة','Add')}</button></form></div>
 <aside class="blk rv sticky"><h2>${_('الحساب','The numbers')}</h2><div class="kv big">${kvRow(_('الضيوف','Guests'),nf(t.n))}${kvRow(_('بعد الهامش','With margin'),nf(t.eff))}${kvRow(_('تكلفة الفرد','Per head'),sar(caterPP()))}${kvRow(_('الطعام','Food'),sar(t.food))}${kvRow(_('الخدمات','Services'),sar(t.svc))}${kvRow(_('الإجمالي','Total'),sar(t.total))}${kvRow(_('ميزانية الضيافة','Catering budget'),sar(plan))}${kvRow(diff>=0?_('فائض عن الميزانية','Under budget'):_('تجاوز الميزانية','Over budget'),sar(Math.abs(diff)),diff<0?'bad':'')}${kvRow(_('المتاح للفرد','Available per head'),sar(perAvail))}${kvRow(_('المصروف فعلاً','Spent so far'),sar(spent))}</div>
 ${t.total>0?bar(pct(t.total,plan)):''}
 <form class="inline wrap" data-f="cexp"><input type="number" name="a" min="1" placeholder="${_('دفعة للضيافة','Catering payment')}" aria-label="${_('المبلغ','Amount')}" required><button class="btn line sm">${_('سجّلها في الميزانية','Record in budget')}</button></form>
 <div class="fld"><label for="cnote">${_('ملاحظات','Notes')}</label><textarea id="cnote" rows="3" maxlength="400" data-c="cfield" data-k="notes">${esc(c.notes||'')}</textarea></div></aside></div></section>`;
};
A.cbasis=b=>{S.cater.basis=b.dataset.k;commit('cater');render()};
C.cfield=b=>{const k=b.dataset.k;S.cater[k]=k==='notes'?b.value:numIn(b.value,k==='buffer'?50:1e7);commit('cater');render()};
C.citem=b=>{const i=S.cater.items.find(x=>x.id===b.dataset.id);if(i){const k=b.dataset.k;i[k]=k==='done'?b.checked:numIn(b.value);commit('cater');render()}};
C.csvc=b=>{const i=S.cater.services.find(x=>x.id===b.dataset.id);if(i){const k=b.dataset.k;i[k]=k==='done'?b.checked:numIn(b.value);commit('cater');render()}};
A.cidel=b=>{S.cater.items=S.cater.items.filter(x=>x.id!==b.dataset.id);commit('cater');render()};
A.csdel=b=>{S.cater.services=S.cater.services.filter(x=>x.id!==b.dataset.id);commit('cater');render()};
F.citem=f=>{const fd=Object.fromEntries(new FormData(f)),n=String(fd.n||'').trim();if(!n)return;S.cater.items.push({id:uid(),k:fd.k,n:n.slice(0,60),pp:numIn(fd.pp),done:false});commit('cater');render()};
F.csvc=f=>{const fd=Object.fromEntries(new FormData(f)),n=String(fd.n||'').trim();if(!n)return;S.cater.services.push({id:uid(),n:n.slice(0,60),cost:numIn(fd.cost),done:false});commit('cater');render()};
F.cexp=f=>{const a=numIn(new FormData(f).get('a'));if(!a)return;S.expenses.push({id:uid(),t:_('دفعة ضيافة','Catering payment'),a,c:'catering',d:todayS(),by:PREF.me||'a'});commit('expenses');render();toast(_('سُجّلت في الميزانية','Recorded in the budget'))};

/* ===== BRIDE AND GROOM LISTS ===== */
V.lists=()=>{
 const who=PREF.ltab==='groom'?'groom':'bride',L=S.lists[who],done=L.filter(x=>x.done).length,cost=L.reduce((a,x)=>a+(+x.cost||0),0);
 return`<section class="wrap page">${pageHead(_('العروس والعريس','Bride and groom'),_('قائمة تجهيزات منفصلة لكل منكما، مع التكلفة والملاحظات.','A separate preparation list for each of you, with cost and notes.'))}${demoBanner()}
 <div class="tabs" role="tablist">${[['bride',whoName('a')],['groom',whoName('b')]].map(x=>`<button role="tab" class="tab ${who===x[0]?'on':''}" aria-selected="${who===x[0]}" data-a="ltab" data-k="${x[0]}">${esc(x[1])}</button>`).join('')}</div>
 <div class="kv wrapkv rv">${kvRow(_('المنجز','Done'),nf(done)+' / '+nf(L.length))}${kvRow(_('تكلفة المسجّل','Listed cost'),sar(cost))}</div>${bar(pct(done,L.length))}
 <div class="list">${L.map(x=>`<div class="trow ${x.done?'done':''}"><label class="chk grow"><input type="checkbox" data-c="ldone" data-id="${x.id}" ${x.done?'checked':''}><span class="t">${esc(tx(x.t))}</span></label><label class="inl">${_('التكلفة','Cost')}<input type="number" min="0" class="sm-in" value="${x.cost||0}" data-c="lcost" data-id="${x.id}"></label><input type="text" class="note-in" maxlength="80" placeholder="${_('ملاحظة','Note')}" aria-label="${_('ملاحظة','Note')}" value="${esc(x.note||'')}" data-c="lnote" data-id="${x.id}"><button class="lnk bad" data-a="ldel" data-id="${x.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('')||`<div class="empty"><p>${_('القائمة فارغة.','The list is empty.')}</p></div>`}</div>
 <form class="inline wrap" data-f="litem"><input type="text" name="t" placeholder="${_('بند جديد','New item')}" aria-label="${_('البند','Item')}" required maxlength="80"><input type="number" name="cost" min="0" placeholder="${_('التكلفة','Cost')}" aria-label="${_('التكلفة','Cost')}"><button class="btn gold">${_('إضافة','Add')}</button></form>
 <p class="mute small">${_('حين تُعلّمان بنداً منجزاً وله تكلفة، يُسجَّل تلقائياً في ميزانية التجميل والملابس.','When you tick an item with a cost, it is recorded in the Beauty and outfits budget.')}</p></section>`;
};
const curL=()=>S.lists[PREF.ltab==='groom'?'groom':'bride'];
function syncL(x){upsertExpense('li'+x.id,x.done&&(+x.cost||0)>0?{t:x.t,a:+x.cost,c:'beauty'}:null)}
A.ltab=b=>{PREF.ltab=b.dataset.k;savePref();render()};
C.ldone=b=>{const x=curL().find(i=>i.id===b.dataset.id);if(x){x.done=b.checked;syncL(x);commit('lists');render()}};
C.lcost=b=>{const x=curL().find(i=>i.id===b.dataset.id);if(x){x.cost=numIn(b.value);syncL(x);commit('lists');render()}};
C.lnote=b=>{const x=curL().find(i=>i.id===b.dataset.id);if(x){x.note=b.value.slice(0,80);commit('lists')}};
A.ldel=b=>{const L=curL(),x=L.find(i=>i.id===b.dataset.id);if(x){upsertExpense('li'+x.id,null);S.lists[PREF.ltab==='groom'?'groom':'bride']=L.filter(i=>i!==x);commit('lists');render()}};
F.litem=f=>{const fd=Object.fromEntries(new FormData(f)),t=String(fd.t||'').trim();if(!t)return;curL().push({id:uid(),t:t.slice(0,80),done:false,cost:numIn(fd.cost),note:''});commit('lists');render()};

/* ===== VENDORS ===== */
const paidOf=v=>(v.pays||[]).reduce((a,p)=>a+(+p.a||0),0);
V.vendors=()=>{
 const vs=S.vendors,quote=vs.reduce((a,v)=>a+(+v.quote||0),0),paid=vs.reduce((a,v)=>a+paidOf(v),0),f=PREF.vf||'all';
 const L=vs.filter(v=>f==='all'||v.status===f);
 const card=v=>{const p=paidOf(v),rest=Math.max(0,(+v.quote||0)-p);
  return`<article class="vcard rv"><div class="vc-h"><div><h3>${esc(v.name)}</h3><p class="mute small">${vcatName(v.cat)} ${v.phone?'· '+esc(v.phone):''}</p></div><select data-c="vdstat" data-id="${v.id}" aria-label="${_('الحالة','Status')}">${Object.keys(VSTAT).map(k=>`<option value="${k}" ${v.status===k?'selected':''}>${VSTAT[k][AR()?0:1]}</option>`).join('')}</select></div>
  <div class="vc-g"><label>${_('قيمة الاتفاق (ر.س)','Agreed amount (SAR)')}<input type="number" min="0" step="100" value="${v.quote||0}" data-c="vdf" data-k="quote" data-id="${v.id}"></label><label>${_('موعد الدفعة القادمة','Next payment due')}<input type="date" value="${v.due||''}" data-c="vdf" data-k="due" data-id="${v.id}"></label><label>${_('الجوال','Phone')}<input type="tel" maxlength="20" value="${esc(v.phone||'')}" data-c="vdf" data-k="phone" data-id="${v.id}"></label></div>
  <label class="fldl">${_('بنود الاتفاق','Agreement terms')}<textarea rows="2" maxlength="300" data-c="vdf" data-k="note" data-id="${v.id}" placeholder="${_('ما تم الاتفاق عليه: ساعات العمل، التسليم، الإلغاء…','What was agreed: hours, delivery, cancellation…')}">${esc(v.note||'')}</textarea></label>
  <div class="kv wrapkv">${kvRow(_('المدفوع','Paid'),sar(p))}${kvRow(_('المتبقي','Remaining'),sar(rest),rest>0&&v.due&&daysTo(v.due)<0?'bad':'')}</div>${(+v.quote)>0?bar(pct(p,v.quote)):''}
  ${(v.pays||[]).map(x=>`<div class="row sm"><span class="grow">${fmtD(x.d,{day:'numeric',month:'short',year:'numeric'})} ${x.n?'· '+esc(x.n):''}</span><b>${sar(x.a)}</b><button class="lnk bad" data-a="vpdel" data-id="${v.id}" data-p="${x.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('')}
  <form class="inline wrap" data-f="vpay" data-id="${v.id}"><input type="number" name="a" min="1" placeholder="${_('مبلغ الدفعة','Payment')}" aria-label="${_('المبلغ','Amount')}" required><input type="date" name="d" value="${todayS()}" aria-label="${_('التاريخ','Date')}"><input type="text" name="n" placeholder="${_('ملاحظة','Note')}" aria-label="${_('ملاحظة','Note')}" maxlength="40"><button class="btn line sm">${_('سجّل دفعة','Record payment')}</button><span class="grow"></span><button type="button" class="lnk bad" data-a="vddel" data-id="${v.id}">${_('حذف المورد','Remove vendor')}</button></form></article>`};
 return`<section class="wrap page">${pageHead(_('الموردون والخدمات','Vendors and services'),_('المصوّر والمنسّق والـDJ والفرق وكل خدمة أخرى، مع الاتفاق والدفعات.','Photographer, coordinator, DJ, bands and every other service, with agreements and payments.'))}${demoBanner()}
 <div class="kv wrapkv rv">${kvRow(_('عدد الموردين','Vendors'),nf(vs.length))}${kvRow(_('إجمالي الاتفاقات','Total agreed'),sar(quote))}${kvRow(_('المدفوع','Paid'),sar(paid))}${kvRow(_('المتبقي','Remaining'),sar(Math.max(0,quote-paid)))}</div>
 <div class="chips">${[['all',_('الكل','All')],...Object.keys(VSTAT).map(k=>[k,VSTAT[k][AR()?0:1]])].map(x=>`<button class="chip-b ${f===x[0]?'on':''}" data-a="vf" data-k="${x[0]}">${x[1]}</button>`).join('')}</div>
 <div class="vgrid">${L.map(card).join('')||`<div class="empty"><p>${_('لا موردين هنا بعد. أضيفا أول مورد من النموذج أدناه.','No vendors here yet. Add the first one below.')}</p></div>`}</div>
 <h3>${_('إضافة مورد','Add a vendor')}</h3><form class="inline wrap" data-f="vendor"><input type="text" name="name" placeholder="${_('اسم المورد','Vendor name')}" aria-label="${_('الاسم','Name')}" required maxlength="60"><select name="cat" aria-label="${_('الفئة','Category')}">${Object.keys(VCATS).map(k=>`<option value="${k}">${vcatName(k)}</option>`).join('')}</select><input type="number" name="quote" min="0" placeholder="${_('قيمة الاتفاق','Agreed amount')}" aria-label="${_('قيمة الاتفاق','Agreed amount')}"><button class="btn gold">${_('إضافة','Add')}</button></form>
 <p class="mute small">${_('كل دفعة تسجّلها هنا تُضاف تلقائياً إلى مصروفات الميزانية في بندها.','Every payment recorded here is added to the matching budget category.')}</p></section>`;
};
A.vf=b=>{PREF.vf=b.dataset.k;savePref();render()};
F.vendor=f=>{const fd=Object.fromEntries(new FormData(f)),n=String(fd.name||'').trim();if(!n)return;S.vendors.push({id:uid(),name:n.slice(0,60),cat:fd.cat,status:'lead',phone:'',quote:numIn(fd.quote),paid:0,due:'',note:'',pays:[]});commit('vendors');render()};
const vendor=id=>S.vendors.find(v=>v.id===id);
C.vdstat=b=>{const v=vendor(b.dataset.id);if(v){v.status=b.value;commit('vendors');render()}};
C.vdf=b=>{const v=vendor(b.dataset.id);if(!v)return;const k=b.dataset.k;v[k]=k==='quote'?numIn(b.value):b.value;commit('vendors');render()};
F.vpay=f=>{const v=vendor(f.dataset.id),fd=Object.fromEntries(new FormData(f)),a=numIn(fd.a);if(!v||!a)return;const p={id:uid(),a,d:fd.d||todayS(),n:String(fd.n||'').slice(0,40)};v.pays.push(p);v.paid=paidOf(v);
 S.expenses.push({id:uid(),t:v.name+(p.n?': '+p.n:''),a,c:VBUD[v.cat]||'other',d:p.d,by:PREF.me||'a',ref:'vp'+p.id});commit('vendors','expenses');render();toast(_('سُجّلت الدفعة في الميزانية','Payment recorded in the budget'))};
A.vpdel=b=>{const v=vendor(b.dataset.id);if(!v)return;v.pays=v.pays.filter(x=>x.id!==b.dataset.p);v.paid=paidOf(v);S.expenses=S.expenses.filter(e=>e.ref!=='vp'+b.dataset.p);commit('vendors','expenses');render()};
A.vddel=b=>{const v=vendor(b.dataset.id);if(!v)return;const ids=v.pays.map(p=>'vp'+p.id);S.expenses=S.expenses.filter(e=>!ids.includes(e.ref));S.vendors=S.vendors.filter(x=>x!==v);commit('vendors','expenses');render()};
