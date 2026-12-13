'use strict';
/* ===== reserved money, today's focus, dashboard, quick capture ("خلّها على مراسيم") ===== */
function reservedAll(){
 let r=0;
 S.vendors.forEach(v=>{if(['agreed','booked','done'].includes(v.status))r+=Math.max(0,(+v.quote||0)-paidOf(v))});
 const bk=S.venues.find(v=>v.status==='booked');if(bk){const paid=S.expenses.filter(e=>e.ref==='ven'+bk.id).reduce((a,e)=>a+e.a,0);r+=Math.max(0,(+bk.price||0)-paid)}
 return r;
}
const nearMode=()=>{const d=daysTo(S.core.date);return d!==null&&d>=-1&&d<=30};
let TODAYALL=false;
function overdueTasks(){return S.tasks.filter(t=>!t.done&&dueOf(t)&&daysTo(dueOf(t))<0)}
function upcoming(n,days){return tlItems().filter(i=>{const k=daysTo(i.d);return k!==null&&k>=0&&k<=(days||60)&&!i.done&&i.k!=='task'&&i.k!=='night'}).sort((a,b)=>a.d.localeCompare(b.d)).slice(0,n)}
A.recs=async b=>{if(!SMP)return;b.disabled=true;const m=$('#recMsg');m.textContent=_('Claude يقرأ بيانات زواجكما…','Claude is reading your wedding data…');
 try{const items=await AI.recommendations();S.recs={at:iso(new Date()),items};commit('recs');render()}catch(e){m.textContent=aiErr(e);b.disabled=false}};

/* ---------- dashboard ---------- */
function greeting(){
 const h=new Date().getHours(),b=PREF.me!=='b',n=S.core.names,mine=(b?n.a:n.b)||'';
 const hi=h<12?_('صباح الخير','Good morning'):h<18?_('أهلاً','Welcome'):_('مساء الخير','Good evening');
 return hi+' '+(mine?mine:(b?_('يا عروستنا','dear bride'):_('يا عريسنا','dear groom')))+' 🤍';
}
const WHY={budget:['الميزانية تعطيك صورة واضحة وتريّحك من التخمين.','A clear budget takes the guessing away.'],guests:['عدد الضيوف يحدد حجم القاعة والضيافة.','Guest count shapes the venue and catering.'],venue:['القاعات تنحجز بدري، وكل ما أبكرتي كان الاختيار أوسع.','Venues book early. The sooner you look, the more choice you have.'],catering:['الضيافة من أكبر البنود، وترتيبها بدري يريّحك.','Catering is a big item. Early planning calms things.'],vendors:['أفضل الموردين يمتلئ جدولهم بدري.','The best vendors fill their calendars early.'],lists:['القوائم تخلي التجهيزات الصغيرة ما تنسين منها شيء.','Lists make sure no small detail is forgotten.']};
const whyOf=t=>{const w=WHY[t.area];return w?_(w[0],w[1]):_('خطوة صغيرة تقرّبك من يوم الفرح.','A small step closer to the big day.')};
let SNOOZED=0;
function stepCard(){
 const t=nextActions(60).find(x=>!(x.snz&&x.snz>todayS()))||nextActions(1)[0];
 if(!t)return`<section class="step-card rv"><p class="eyebrow">${_('خطوتنا اليوم','Our step today')}</p><h2>${_('خلّصتي كل المهام. ما شاء الله عليك!','Every task is done. Wonderful!')}</h2></section>`;
 const d=dueOf(t);
 return`<section class="step-card rv"><p class="eyebrow">${_('خطوتنا اليوم','Our step today')}</p><h2>${esc(taskTitle(t))}</h2><p class="why">${whyOf(t)}</p>${d?`<p class="mute small">${_('الأنسب قبل','Best before')} ${fmtD(d,{day:'numeric',month:'long'})}</p>`:''}
 <div class="cluster"><button class="btn gold big-btn" data-a="stdone" data-id="${t.id}">${_('خلصتها','Done')}</button><button class="btn line big-btn" data-a="stlater" data-id="${t.id}">${_('أجّلها لبعدين','Later')}</button><a class="lnk" href="#journey">${_('كل الخطوات','All steps')} ›</a></div></section>`;
}
A.stdone=b=>{const t=S.tasks.find(x=>x.id===b.dataset.id);if(!t)return;t.done=true;commit('tasks');SNOOZED=0;render();const m=[_('أحسنتي! خطوة وانتهت.','Lovely! One step done.'),_('ما شاء الله، كل خطوة تقرّبك.','Every step brings you closer.'),_('رائع، تمشين بهدوء وثبات.','Calm and steady. Well done.')];toast(m[Math.floor(Math.random()*m.length)])};
A.stlater=b=>{const t=S.tasks.find(x=>x.id===b.dataset.id);if(!t)return;t.snz=addDays(todayS(),3);commit('tasks');render();toast(_('أجّلناها ثلاثة أيام. لا تشيلين هم.','Moved three days later. No worries.'))};
function quickTiles(){
 const rem=planAll()-spentAll()-reservedAll(),ng=S.guests.reduce((a,x)=>a+x.n,0),up=upcoming(1,365)[0];
 const T=[['journey',_('رحلتي','My journey'),_(`${nf(S.tasks.filter(t=>t.done).length)} مكتملة`,`${nf(S.tasks.filter(t=>t.done).length)} done`)],['budget',_('ميزانيتي','My budget'),_('المتبقي ','Left ')+sar(rem)],['guests',_('ضيوفي','My guests'),ng?_(`${nf(ng)} مدعو`,`${nf(ng)} guests`):_('ابدئي بإضافة أول ضيف','Add your first guest')],['timeline',_('مواعيدي','My appointments'),up?fmtD(up.d,{day:'numeric',month:'short'}):_('لا مواعيد بعد','None yet')],['vendors',_('اختياراتي','My choices'),_(`${nf(S.vendors.length+S.venues.length)} محفوظة`,`${nf(S.vendors.length+S.venues.length)} saved`)]];
 return`<div class="tiles rv">${T.map(x=>`<a class="tile" href="#${x[0]}"><b>${x[1]}</b><span>${x[2]}</span></a>`).join('')}</div>`;
}
function progBar(){const p=readiness().score,tp=progress('w');return`<section class="blk rv prog"><div class="blk-head"><h2>${_('تقدّم التجهيزات','Preparation progress')}</h2><b class="num-s">${nf(tp)}%</b></div><div class="pbar" role="progressbar" aria-valuenow="${tp}" aria-valuemin="0" aria-valuemax="100"><i style="width:${tp}%"></i></div><p class="mute small">${tp?_('كل خطوة تنعدّ. تمشين بشكل حلو.','Every step counts. You are doing well.'):_('البداية دايماً أهدأ مما تتوقعين.','Starting is always calmer than expected.')}</p></section>`}
function setupCard(){
 if(!S.core.auto||S.core.skip)return'';
 return`<section class="setup rv"><div><h2>${_('اجعلا الخطة أدق (اختياري)','Make the plan more precise (optional)')}</h2><p class="mute small">${_('ثلاث معلومات تكفي. يمكنكما تخطيها الآن وإدخالها لاحقاً.','Three facts are enough. Skip now and add them later.')}</p></div>
 <form class="setup-f" data-f="dsetup"><label class="fld"><span>${_('تاريخ الزفاف','Wedding date')}</span><input type="date" name="date" id="sdate" min="${addDays(todayS(),7)}"></label><label class="fld"><span>${_('الميزانية (ر.س)','Budget (SAR)')}</span><input type="number" name="budget" min="20000" step="5000" placeholder="${nf(planAll())}"></label><label class="fld"><span>${_('عدد الضيوف','Guests')}</span><input type="number" name="guests" min="10" max="2000" placeholder="${nf(S.core.guestsEst)}"></label>
 <div class="cluster tight"><button class="btn gold">${_('حدّث خطتي','Update my plan')}</button><button type="button" class="btn line" data-a="skipsetup">${_('تخطي الآن','Skip for now')}</button></div></form></section>`;
}
A.skipsetup=()=>{S.core.skip=true;commit('core');render()};
F.dsetup=f=>{
 const fd=Object.fromEntries(new FormData(f)),date=fd.date,bud=numIn(fd.budget),g=numIn(fd.guests);
 if(date&&daysTo(date)<7){toast(_('اختارا تاريخاً بعد أسبوع من اليوم على الأقل.','Pick a date at least a week from today.'));return}
 if(!date&&!bud&&!g){A.skipsetup();return}
 const budget=bud>=20000?bud:planAll(),guests=g>=10?g:S.core.guestsEst;
 if(date){applyPlan({names:{a:'',b:''},date,budget,guests,city:S.core.city||'',prio:[]})}
 else{const sp=splitFor(budget,guests,[]);CATS.forEach(c=>S.core.plan[c]=Math.round(budget*sp[c]/100));S.core.guestsEst=guests;S.core.skip=true;commit('core')}
 toast(_('حُدّثت خطتكما','Plan updated'));render();
};
function todayBlock(){
 const od=overdueTasks(),list=nextActions(TODAYALL?10:3),open=S.tasks.filter(t=>!t.done).length;
 return`<section class="today rv"><div class="blk-head"><h2>${_('وش عليّ اليوم؟','What is on my plate today?')}</h2>${od.length?`<span class="chip bad">${nf(od.length)} ${_('متأخرة','overdue')}</span>`:`<span class="chip ok">${_('لا متأخرات','Nothing overdue')}</span>`}</div>
 ${list.length?list.map(t=>taskRow(t,false)).join(''):`<p class="mute">${_('أنجزتما كل المهام. ما شاء الله.','Every task is done. Wonderful.')}</p>`}
 ${open>3?`<button class="lnk" data-a="tmore">${TODAYALL?_('إخفاء الباقي','Show fewer'):_('عرض الباقي','Show the rest')} (${nf(open-3)})</button>`:''}</section>`;
}
A.tmore=()=>{TODAYALL=!TODAYALL;render()};
function datesBlock(){
 const up=upcoming(4);
 return`<section class="blk rv"><div class="blk-head"><h2>${_('أقرب المواعيد','Next dates')}</h2><a class="lnk small" href="#timeline">${_('التقويم','Calendar')} ›</a></div>
 ${up.map(i=>`<div class="ag"><i class="k-${i.k}"></i><span class="grow">${esc(i.t)}</span><span class="chip">${fmtD(i.d,{weekday:'short',day:'numeric',month:'short'})}</span></div>`).join('')||`<p class="mute">${_('لا مواعيد قريبة. أضيفا موعداً من زر +.','No upcoming dates. Add one with the + button.')}</p>`}</section>`;
}
function budgetBlock(){
 const plan=planAll(),spent=spentAll(),res=reservedAll(),left=plan-spent-res;
 return`<section class="blk rv"><div class="blk-head"><h2>${_('الميزانية','Budget')}</h2><a class="lnk small" href="#budget">${_('التفاصيل','Details')} ›</a></div>
 <div class="kv wrapkv">${kvRow(_('الميزانية','Total'),sar(plan))}${kvRow(_('المصروف','Spent'),sar(spent))}${kvRow(_('المحجوز','Reserved'),sar(res))}${kvRow(_('المتبقي','Left'),sar(left),left<0?'bad':'okc')}</div>
 <div class="stackbar" role="img" aria-label="${_('المصروف والمحجوز والمتبقي','Spent, reserved and remaining')}"><i style="width:${clamp(pct(spent,plan),0,100)}%;background:var(--gold)"></i><i style="width:${clamp(pct(res,plan),0,100-clamp(pct(spent,plan),0,100))}%;background:var(--gold2)"></i></div>
 ${plan&&spent+res>plan*.9?`<p class="chip warn">${spent+res>plan?_('تجاوزتما الميزانية','You are over budget'):_('اقتربتما من حدّ الميزانية','You are close to the budget limit')}</p>`:''}</section>`;
}
function assistBlock(){
 return`<section class="blk rv"><h2>${_('خلّها على مراسيم','Leave it to MARASEEM')}</h2><p class="mute small">${_('اكتبا جملة وتراجعانها قبل الحفظ.','Type one sentence and review it before it is saved.')}</p>
 <form class="inline wrap" data-f="qin"><input type="text" name="q" class="grow" placeholder="${_('مثلاً: دفعت 5000 للمصور','e.g. I paid 5000 to the photographer')}" aria-label="${_('جملة','Sentence')}" maxlength="200"><button class="btn gold sm">${_('راجعا','Review')}</button></form>
 <div class="chips">${[_('حجزت القاعة بـ 30 ألف','Booked the venue for 30k'),_('وش باقي علي؟','What is left?'),_('الزواج بعد أربعة شهور','Wedding in four months')].map(q=>`<button class="chip-b" data-a="qex" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
 <a class="lnk small" href="#assistant">${_('افتحا المساعد الكامل','Open the full assistant')} ›</a></section>`;
}
function nearBlock(){
 const d=daysTo(S.core.date),t=S.tasks.filter(x=>!x.done&&dueOf(x)&&daysTo(dueOf(x))<=14).sort((a,b)=>dueOf(a).localeCompare(dueOf(b))).slice(0,8);
 const conf=S.vendors.filter(v=>!['booked','done'].includes(v.status)||(+v.quote||0)>paidOf(v));
 const un=S.guests.filter(g=>g.rsvp==='yes'&&!g.table).length,wait=S.guests.filter(g=>g.rsvp==='wait').length;
 return`<section class="near rv"><p class="eyebrow">${_('الزواج قريب','The wedding is near')}</p><h2>${d>0?_(`المتبقي للزفاف: ${nf(d)} يوم. هذه أولوياتكما`,`${nf(d)} days to go. Your priorities`):_('الليلة ليلتكما','Tonight is the night')}</h2>
 <div class="near-g"><div><h3>${_('مهام لم تُنجز','Open tasks')}</h3>${t.map(x=>taskRow(x,false)).join('')||`<p class="mute">${_('لا شيء معلّق.','Nothing pending.')}</p>`}</div>
 <div><h3>${_('تأكيدات مطلوبة','Confirmations needed')}</h3>${conf.map(v=>`<a class="rec warn" href="#vendors"><b>${esc(v.name)}</b><span>${['booked','done'].includes(v.status)?_('دفعة متبقية ','Balance due ')+sar((+v.quote||0)-paidOf(v)):_('لم يُؤكَّد بعد','Not confirmed yet')}</span></a>`).join('')||`<p class="mute">${_('كل الموردين مؤكدون.','All vendors confirmed.')}</p>`}
 ${wait?`<a class="rec warn" href="#guests"><b>${_('ردود بانتظار المتابعة','RSVPs to chase')}</b><span>${nf(wait)}</span></a>`:''}${un?`<a class="rec warn" href="#guests"><b>${_('ضيوف بلا طاولات','Guests without tables')}</b><span>${nf(un)}</span></a>`:''}
 <h3>${_('مواعيد الأسبوع','This week')}</h3>${upcoming(5,7).map(i=>`<div class="ag"><i class="k-${i.k}"></i><span class="grow">${esc(i.t)}</span><span class="chip">${fmtD(i.d,{weekday:'short',day:'numeric'})}</span></div>`).join('')||`<p class="mute small">${_('لا مواعيد هذا الأسبوع.','No dates this week.')}</p>`}</div></div></section>`;
}
V.dashboard=()=>{
 const d=daysTo(S.core.date),near=nearMode();
 return`<section class="wrap dash">${demoBanner()}
 <header class="dash-head rv"><div><h1 class="disp">${esc(greeting())}</h1><p class="mute">${S.core.date?fmtD(S.core.date,{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(S.core.dateSure===false?' · '+_('تاريخ مبدئي','tentative'):''):_('جاهزة نكمل تجهيزاتنا؟','Ready to continue our preparations?')}</p></div>
 ${d!==null?`<div class="count"><div class="num cnt" data-v="${Math.abs(d)}">${nf(Math.abs(d))}</div><p>${d>=0?_('يوماً متبقياً','days to go'):_('يوماً مضى','days ago')}</p></div>`:''}</header>
 ${near?nearBlock():''}${setupCard()}${stepCard()}
 <div class="dash-main"><div class="dm-l">${progBar()}${datesBlock()}</div><div class="dm-r">${assistBlock()}</div></div>${quickTiles()}</section>`;
};

/* ---------- quick capture: understand one sentence, show it, save only after review ---------- */
let QPEND=[],QSTATE={open:false,text:'',props:[],answer:'',note:''};
const NUMW={'واحد':1,'اثنين':2,'اثنان':2,'ثلاثة':3,'ثلاث':3,'أربعة':4,'اربعة':4,'أربع':4,'خمسة':5,'خمس':5,'ستة':6,'ست':6,'سبعة':7,'سبع':7,'ثمانية':8,'ثمان':8,'تسعة':9,'تسع':9,'عشرة':10,'عشر':10,'عشرين':20,'ثلاثين':30,'أربعين':40,'اربعين':40,'خمسين':50,'ستين':60,'سبعين':70,'ثمانين':80,'تسعين':90,'مية':100,'مئة':100,'ميه':100};
const toLat=s=>String(s).replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).replace(/٬|،(?=\d)/g,'').replace(/٫/g,'.');
function numOf(w){if(/^[\d.,]+$/.test(w))return +w.replace(/,/g,'');return NUMW[w]??null}
function amountIn(text){
 const t=toLat(text).replace(/\s+/g,' ');
 let m=t.match(/(\d[\d,]*(?:\.\d+)?)\s*(ألف|الف|الاف|آلاف|k)?/i);
 if(m){let v=+m[1].replace(/,/g,'');if(m[2])v*=1000;return Math.round(v)}
 m=t.match(new RegExp('('+Object.keys(NUMW).sort((a,b)=>b.length-a.length).join('|')+')\\s*(ألف|الف|آلاف|الاف)?'));
 if(m){let v=NUMW[m[1]];if(m[2])v*=1000;return v}
 if(/ألفين|الفين/.test(t))return 2000;
 return 0;
}
const DAYS={'الأحد':0,'الاحد':0,'الاثنين':1,'الإثنين':1,'الثلاثاء':2,'الأربعاء':3,'الاربعاء':3,'الخميس':4,'الجمعة':5,'السبت':6};
function dateIn(text){
 const t=toLat(text);let m;
 if(/بعد\s+(بكرة|بكره|غد|غدا|غداً)/.test(t))return addDays(todayS(),2);
 if(/(بكرة|بكره|غدا|غداً|غد)\b/.test(t))return addDays(todayS(),1);
 if(/اليوم/.test(t))return todayS();
 for(const k in DAYS){if(t.includes(k)){const n=new Date(),diff=(DAYS[k]-n.getDay()+7)%7||7;return addDays(todayS(),diff)}}
 if((m=t.match(/(\d{1,2})[\/-](\d{1,2})(?:[\/-](\d{2,4}))?/))){const y=m[3]?(+m[3]<100?2000+ +m[3]:+m[3]):new Date().getFullYear();const d=`${y}-${String(+m[2]).padStart(2,'0')}-${String(+m[1]).padStart(2,'0')}`;if(!isNaN(parseD(d)))return d}
 return'';
}
const CATKW=[['photo',/مصور|تصوير|فوتوغراف|فيديو/],['venue',/قاع|فندق|استراحة|مكان الحفل/],['catering',/ضيافة|بوفيه|تموين|قهوج|عشاء|أكل|طعام|حلويات/],['stage',/كوش|زهور|ورد|ديكور|تنسيق/],['beauty',/مكياج|كوافير|تسريحة|فستان|بشت|بدلة|تجميل|صالون|حذاء|مجوهرات|ذهب/],['invites',/دعوة|دعوات|بطاقات|توزيعات|هدايا/],['music',/دي جي|دجي|dj|فرقة|زفة|زفه|موسيقى|دف/i]];
const catFromText=t=>{for(const [k,re] of CATKW)if(re.test(t))return k;return''};
const VKW=[['photo',/مصور|تصوير/],['video',/فيديو/],['coordinator',/منسق/],['dj',/دي جي|دجي|dj/i],['band',/فرقة/],['flowers',/كوش|زهور|ورد/],['beauty',/مكياج|كوافير|تسريحة|تجميل/],['catering',/ضيافة|بوفيه|تموين|قهوج/]];
const vkFromText=t=>{for(const [k,re] of VKW)if(re.test(t))return k;return''};
const STOP=new Set(['من','في','على','الى','إلى','تم','خلصت','خلّصت','أنجزت','انتهيت','تجهيز','حجز','اختيار','ال']);
function words(t){return toLat(t).replace(/[^؀-ۿa-z0-9 ]/gi,' ').split(/\s+/).map(w=>w.replace(/^ال/,'')).filter(w=>w.length>=3&&!STOP.has(w))}
function parseQuick(raw){
 const out={props:[],answer:''};let id=0;const P=(o)=>out.props.push(Object.assign({id:'q'+(id++),on:true},o));
 String(raw||'').split(/[\n.؛]+/).map(x=>x.trim()).filter(Boolean).forEach(cl=>{
  const t=toLat(cl);let m;
  if(/(وش|ايش|إيش|ما)\s*(باقي|المتبقي|الباقي)|باقي\s*علي|وش علي|ايش علي/.test(t)){
   const l=nextActions(8);out.answer=(out.answer?out.answer+'\n':'')+(l.length?_('المتبقي مرتباً بالأولوية:\n','Remaining by priority:\n')+l.map((x,i)=>`${nf(i+1)}. ${taskTitle(x)}${dueOf(x)?' ('+fmtD(dueOf(x),{day:'numeric',month:'short'})+')':''}`).join('\n'):_('لا شيء متبقٍ.','Nothing left.'));return}
  if((m=t.match(/(?:الزواج|الزفاف|العرس|الفرح|زواجي)\s*بعد\s+(\S+)\s+(شهر|شهور|أشهر|اشهر|اسبوع|أسبوع|أسابيع|اسابيع|يوم|أيام|ايام)/))){
   const n=numOf(m[1]);if(n){const d=new Date();if(/شهر|شهور|اشهر|أشهر/.test(m[2]))d.setMonth(d.getMonth()+n);else if(/اسبوع|أسبوع|أسابيع|اسابيع/.test(m[2]))d.setDate(d.getDate()+n*7);else d.setDate(d.getDate()+n);
    P({k:'date',label:_('تحديد موعد الزفاف تقريباً (عدّلا اليوم الدقيق)','Set an approximate wedding date (adjust the exact day)'),date:iso(d)});return}}
  if((m=t.match(/ميزاني\w*\s*(.*)/))&&amountIn(m[1])>=20000&&!/دفعت|صرفت/.test(t)){P({k:'budget',label:_('ضبط الميزانية الإجمالية وتوزيعها على البنود','Set the total budget and split it across items'),amt:amountIn(m[1])});return}
  if((m=t.match(/(?:دفعت|دفعنا|صرفت|صرفنا|سددت|سددنا)\s+(.*)/))){
   const amt=amountIn(m[1]);if(amt){const cat=catFromText(t),vk=vkFromText(t),v=vk&&S.vendors.find(x=>x.cat===vk)||(cat&&S.vendors.find(x=>VBUD[x.cat]===cat));
    P({k:'expense',amt,cat:cat||'other',unsure:!cat,vid:v?v.id:'',title:cl.replace(/^(دفعت|دفعنا|صرفت|صرفنا|سددت|سددنا)\s*/,'').slice(0,60),label:''});return}}
  if((m=t.match(/(?:حجزت|حجزنا|اتفقت مع|اتفقنا مع|ضمنت)\s+(.*)/))){
   const amt=amountIn(m[1]);
   if(/قاع|فندق|استراحة/.test(m[1])){P({k:'venue',amt,name:'',label:''});return}
   const vk=vkFromText(m[1])||'other';P({k:'vendor',amt,vk,name:m[1].replace(/ب\S*\s*[\d٠-٩].*$/,'').replace(/ال/,'ال').slice(0,40).trim(),label:''});return}
  if((m=t.match(/(?:ذكرني|ذكّرني|أضف مهمة|اضف مهمة|ضيف مهمة|ضيفي مهمة)\s*:?\s*(.+)/))){P({k:'task',title:m[1].slice(0,100),label:''});return}
  if((m=t.match(/(?:خلصت|خلّصت|أنجزت|انتهيت من|خلصنا|خلصنا من|تم)\s+(.+)/))){
   const rest=m[1],ids=[];let groom=/عريس/.test(rest),bride=/عروس/.test(rest);
   if(groom||bride){S.tasks.forEach(x=>{if(!x.done&&(x.area==='lists')&&(groom?x.who==='b':x.who==='a'))ids.push(x.id)});P({k:'done',ids,lists:groom?'groom':'bride',label:groom?_('إنجاز كل تجهيزات العريس','Complete all groom preparation'):_('إنجاز كل تجهيزات العروس','Complete all bride preparation')});return}
   const ws=words(rest);S.tasks.filter(x=>!x.done).map(x=>({x,s:ws.filter(w=>taskTitle(x).includes(w)).length})).filter(o=>o.s>0).sort((a,b)=>b.s-a.s).slice(0,3).forEach(o=>P({k:'done',ids:[o.x.id],label:_('إنجاز مهمة: ','Mark as done: ')+taskTitle(o.x)}));
   if(!out.props.length)P({k:'task',title:rest.slice(0,100),done:true,label:''});return}
  if(/موعد|تجربة|زيارة|اجتماع|مقابلة|بروفة|ميعاد/.test(t)){P({k:'event',title:cl.replace(/\s*(يوم\s*)?(الأحد|الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت|بكرة|بكره|غدا|اليوم)\s*$/,'').slice(0,80),date:dateIn(t)||addDays(todayS(),1),unsure:!dateIn(t),label:''});return}
 });
 return out;
}
function propLabel(p){
 const c=catName;
 if(p.label)return p.label;
 switch(p.k){
  case'expense':return p.vid?_('تسجيل دفعة للمورد ','Record a payment to vendor ')+esc((S.vendors.find(v=>v.id===p.vid)||{}).name||''):_('تسجيل مصروف: ','Record expense: ')+esc(p.title);
  case'venue':return _('تسجيل حجز القاعة وسعرها (محجوز في الميزانية)','Record the venue booking and price (reserved in the budget)');
  case'vendor':return _('تسجيل مورد محجوز: ','Record a booked vendor: ')+esc(p.name||vcatName(p.vk));
  case'task':return p.done?_('تسجيل مهمة منجزة: ','Record a completed task: ')+esc(p.title):_('إضافة مهمة: ','Add task: ')+esc(p.title);
  case'budgetcat':return _('ضبط ميزانية بند ','Set budget for ')+catName(p.cat)+_(' إلى المبلغ أدناه',' to the amount below');
  case'event':return _('إضافة موعد إلى التقويم: ','Add to the calendar: ')+esc(p.title);
 }
 return'';
}
function qsHTML(){
 const q=QSTATE,rows=q.props.map(p=>{
  let f='';
  if(['expense','venue','vendor','budget','budgetcat'].includes(p.k))f+=`<label class="qf">${_('المبلغ','Amount')}<input type="number" min="0" value="${p.amt||''}" data-c="qf" data-id="${p.id}" data-k="amt" placeholder="${_('المبلغ','Amount')}"></label>`;
  if(p.k==='expense'&&!p.vid)f+=`<label class="qf">${_('البند','Category')}<select data-c="qf" data-id="${p.id}" data-k="cat">${CATS.map(c=>`<option value="${c}" ${p.cat===c?'selected':''}>${catName(c)}</option>`).join('')}</select></label>`;
  if(p.k==='vendor')f+=`<label class="qf">${_('النوع','Type')}<select data-c="qf" data-id="${p.id}" data-k="vk">${Object.keys(VCATS).map(c=>`<option value="${c}" ${p.vk===c?'selected':''}>${vcatName(c)}</option>`).join('')}</select></label>`;
  if(p.k==='event'||p.k==='date')f+=`<label class="qf">${_('التاريخ','Date')}<input type="date" value="${p.date||''}" data-c="qf" data-id="${p.id}" data-k="date"></label>`;
  const warn=(p.unsure&&p.k==='expense')?_('لم أتأكد من البند، اختاراه.','Not sure about the category, please choose.'):(p.unsure&&p.k==='event')?_('لم أجد اليوم، اختاراه.','No day found, please pick one.'):'';
  return`<div class="qp"><label class="chk"><input type="checkbox" data-c="qon" data-id="${p.id}" ${p.on?'checked':''}><span>${propLabel(p)}</span></label>${f?`<div class="qfs">${f}</div>`:''}${warn?`<p class="small bad">${warn}</p>`:''}</div>`}).join('');
 return`<div class="qs-bg" data-a="qclose"></div><div class="qs" role="dialog" aria-modal="true" aria-label="${_('خلّها على مراسيم','Leave it to MARASEEM')}"><div class="qs-h"><h2>${_('خلّها على مراسيم','Leave it to MARASEEM')}</h2><button class="ico" data-a="qclose" aria-label="${_('إغلاق','Close')}">×</button></div>
 <form class="inline" data-f="qgo"><input id="qtext" type="text" class="grow" value="${esc(q.text)}" placeholder="${_('دفعت 5000 للمصور','I paid 5000 to the photographer')}" maxlength="200" aria-label="${_('الجملة','Sentence')}"><button class="btn gold sm">${_('افهم','Understand')}</button></form>
 ${!q.props.length&&!q.answer?`<div class="chips">${[_('دفعت 5000 للمصور','Paid 5000 to the photographer'),_('حجزت القاعة بـ 30 ألف','Booked the venue for 30k'),_('موعد تجربة الفستان يوم الأحد','Dress fitting on Sunday'),_('خلصت تجهيز العريس','Groom preparation is done'),_('الزواج بعد أربعة شهور','Wedding in four months'),_('وش باقي علي؟','What is left?')].map(x=>`<button class="chip-b" data-a="qex" data-q="${esc(x)}">${esc(x)}</button>`).join('')}</div>`:''}
 ${q.note?`<p class="mute small">${esc(q.note)}</p>`:''}${q.answer?`<div class="qa">${esc(q.answer)}</div>`:''}
 ${q.props.length?`<p class="small mute">${_('راجعا ما فهمته، عدّلا أي قيمة، ثم احفظا.','Review what I understood, edit any value, then save.')}</p>${rows}<div class="cluster"><button class="btn gold" data-a="qsave">${_('حفظ المحدد','Save selected')}</button><button class="btn line" data-a="qclose">${_('إلغاء','Cancel')}</button></div>`:(q.text&&!q.answer&&!q.note?`<p class="mute">${_('لم أفهم الجملة. جرّبا مثلاً: دفعت 5000 للمصور.','I did not understand. Try: I paid 5000 to the photographer.')}</p>`:'')}</div>`;
}
function qsRender(){
 let el=$('#qsheet');if(!el){el=document.createElement('div');el.id='qsheet';document.body.appendChild(el)}
 el.hidden=!QSTATE.open;el.innerHTML=QSTATE.open?qsHTML():'';
 if(QSTATE.open&&!QSTATE.props.length&&!QSTATE.answer){const i=$('#qtext');if(i&&!i.value)i.focus()}
}
function qsRun(text){
 QSTATE.text=text;QSTATE.note='';const r=parseQuick(text);QSTATE.props=r.props;QSTATE.answer=r.answer;qsRender();
}
A.qopen=()=>{QSTATE.open=true;QSTATE.props=[];QSTATE.answer='';QSTATE.text='';QSTATE.note='';qsRender()};
A.qclose=()=>{QSTATE.open=false;qsRender()};
A.qex=b=>{QSTATE.open=true;qsRun(b.dataset.q)};
F.qin=f=>{const q=String(new FormData(f).get('q')||'').trim();if(!q)return;QSTATE.open=true;qsRun(q)};
F.qgo=f=>{const q=String(new FormData(f).get('q')||$('#qtext').value||'').trim();qsRun(q)};
const qform=()=>$('#qtext');
C.qon=b=>{const p=QSTATE.props.find(x=>x.id===b.dataset.id);if(p)p.on=b.checked};
C.qf=b=>{const p=QSTATE.props.find(x=>x.id===b.dataset.id);if(!p)return;const k=b.dataset.k;p[k]=k==='amt'?numIn(b.value):b.value;if(k==='cat')p.unsure=false;if(k==='date')p.unsure=false};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&QSTATE.open)A.qclose()});
A.qsave=()=>{
 const sel=QSTATE.props.filter(p=>p.on);let n=0;const dom=new Set();
 for(const p of sel){
  if(p.k==='expense'){if(!(p.amt>0))continue;
   if(p.vid){const v=vendor(p.vid);if(v){const pay={id:uid(),a:p.amt,d:todayS(),n:''};v.pays.push(pay);v.paid=paidOf(v);S.expenses.push({id:uid(),t:v.name,a:p.amt,c:VBUD[v.cat]||'other',d:pay.d,by:PREF.me||'a',ref:'vp'+pay.id});dom.add('vendors');dom.add('expenses');n++}}
   else{S.expenses.push({id:uid(),t:p.title||catName(p.cat),a:p.amt,c:p.cat||'other',d:todayS(),by:PREF.me||'a'});dom.add('expenses');n++}}
  else if(p.k==='venue'){if(!(p.amt>0))continue;let v=S.venues.find(x=>x.status==='booked')||S.venues[0];if(!v){v={id:uid(),name:_('القاعة','The venue'),city:'',cap:0,price:p.amt,status:'lead',visit:'',hold:'',deposit:0,phone:'',note:''};S.venues.push(v)}v.price=p.amt;setVenueStatus(v,'booked');dom.add('venues');dom.add('expenses');n++}
  else if(p.k==='vendor'){let v=S.vendors.find(x=>x.cat===p.vk&&x.name===p.name);if(!v){v={id:uid(),name:p.name||vcatName(p.vk),cat:p.vk,status:'booked',phone:'',quote:p.amt||0,paid:0,due:'',note:'',pays:[]};S.vendors.push(v)}else{v.status='booked';if(p.amt)v.quote=p.amt}dom.add('vendors');n++;
   const tk=S.tasks.find(t=>!t.done&&t.area==='vendors'&&words(vcatName(p.vk)).some(w=>taskTitle(t).includes(w)));if(tk){tk.done=true;dom.add('tasks')}}
  else if(p.k==='task'){S.tasks.push({id:uid(),g:'w',t:p.title,who:'ab',pr:'mid',area:'',done:!!p.done,due:'',off:null});dom.add('tasks');n++}
  else if(p.k==='event'){if(!p.date)continue;S.events.push({id:uid(),date:p.date,t:p.title,time:'',kind:'event'});dom.add('events');n++}
  else if(p.k==='date'){if(!p.date||daysTo(p.date)<0)continue;S.core.date=p.date;S.core.auto=false;reflowTasks();dom.add('core');dom.add('tasks');n++}
  else if(p.k==='done'){S.tasks.forEach(t=>{if(p.ids.includes(t.id))t.done=true});if(p.lists){S.lists[p.lists].forEach(x=>{x.done=true;syncL(x)});dom.add('lists')}dom.add('tasks');n++}
  else if(p.k==='budgetcat'){if(!(p.amt>=0)||!CATS.includes(p.cat))continue;S.core.plan[p.cat]=p.amt;dom.add('core');n++}
  else if(p.k==='budget'){if(!(p.amt>=20000))continue;const sp=splitFor(p.amt,S.core.guestsEst||150,[]);CATS.forEach(c=>S.core.plan[c]=Math.round(p.amt*sp[c]/100));S.core.auto=false;dom.add('core');n++}
 }
 if(dom.size)commit(...dom);
 QSTATE.open=false;qsRender();render();toast(n?_(`تم الحفظ (${nf(n)})`,`Saved (${nf(n)})`):_('لم يُحفظ شيء. أكملا المبالغ أو التواريخ.','Nothing saved. Complete the amounts or dates.'));
};
/* the assistant tools queue money changes here so the person confirms them */
function qsOpenPending(){
 if(!QPEND.length)return;
 QSTATE={open:true,text:'',props:QPEND.map((o,i)=>Object.assign({id:'a'+i,on:true},o)),answer:'',note:_('اقترح المساعد هذه التعديلات. لن يُحفظ شيء قبل موافقتكما.','The assistant proposed these changes. Nothing is saved before you agree.')};QPEND=[];qsRender();
}
