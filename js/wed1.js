'use strict';
/* ===== smart planning engine (works without any AI) ===== */
const taskOff=t=>{if(t.off!=null&&t.off!=='')return +t.off;const d=dueOf(t);return d&&S.core.date?Math.round((parseD(d)-parseD(S.core.date))/DAY):null};
const stageIn=o=>STAGES.find(s=>o>=s.from&&o<=s.to)||STAGES[2];
const stageOf=t=>{const o=taskOff(t);return o===null?'detail':stageIn(o).k};
function stageOfNow(){const d=daysTo(S.core.date);return d===null?'start':stageIn(-d).k}
const prName=p=>({high:_('عاجلة','High'),mid:_('متوسطة','Medium'),low:_('مرنة','Low')})[p]||_('متوسطة','Medium');
const AREA={budget:'budget',guests:'guests',venue:'venue',catering:'catering',vendors:'vendors',lists:'lists'};
const PRIO=[['venue',_=>_('القاعة','Venue')],['catering',_=>_('الضيافة','Catering')],['photo',_=>_('التصوير','Photography')],['stage',_=>_('الكوشة والزهور','Stage and flowers')],['beauty',_=>_('التجميل والملابس','Beauty and outfits')],['music',_=>_('الموسيقى والزفة','Music')]];

function splitFor(budget,guests,prio){
 const s=Object.assign({},SPLIT),pg=budget/Math.max(1,guests);
 if(pg<600){s.catering+=3;s.stage-=1;s.music-=1;s.beauty-=1}else if(pg>1500){s.catering-=3;s.stage+=2;s.photo+=1}
 (prio||[]).forEach(k=>{if(s[k]!==undefined&&k!=='other'){s[k]+=3;s.other-=2;s.venue-=1}});
 CATS.forEach(c=>{s[c]=Math.max(2,s[c])});
 const tot=CATS.reduce((a,c)=>a+s[c],0);let acc=0;
 CATS.forEach(c=>{if(c!=='other'){s[c]=Math.round(s[c]*100/tot);acc+=s[c]}});s.other=100-acc;return s;
}
function buildTasks(dateStr,guests){
 const avail=daysTo(dateStr),scale=avail>=300?1:Math.max(.12,avail/300),tomorrow=addDays(iso(new Date()),1);
 const rows=TASK_SEED.map(s=>({off:s[0],pr:s[1],area:s[2],who:s[3],ar:s[4],en:s[5]}));
 if(guests>=300)rows.push({off:-35,pr:'high',area:'venue',who:'ab',ar:'تأكيد المواقف ومداخل الضيوف وإجراءات الأمن مع القاعة',en:'Confirm parking, guest entrances and security with the venue'});
 if(guests>=500)rows.push({off:-100,pr:'mid',area:'venue',who:'ab',ar:'التأكد من قدرة الضيافة على خدمة العدد الكبير',en:'Check the caterer can serve a large crowd'});
 return rows.map((r,i)=>{const off=r.off<0?Math.round(r.off*scale):r.off,dd=addDays(dateStr,off);
  return{id:'t'+i+uid().slice(0,3),g:'w',seed:true,off,off0:r.off,pr:r.pr,area:r.area,who:r.who,t:{ar:r.ar,en:r.en},done:false,due:dd<tomorrow&&off<0?tomorrow:''}});
}
function applyPlan(inp){
 const fresh=DEF(),wasDemo=S.core.auto,sp=splitFor(inp.budget,inp.guests,inp.prio);
 S.core=Object.assign(fresh.core,{demo:false,auto:false,skip:true,names:Object.assign({},S.core.names,inp.names.a||inp.names.b?inp.names:{}),date:inp.date,guestsEst:inp.guests,city:inp.city||'',plan:{},tables:Math.max(1,Math.ceil(inp.guests/10)),seat:10});
 CATS.forEach(c=>S.core.plan[c]=Math.round(inp.budget*sp[c]/100));
 const keep=S.tasks.filter(t=>!t.seed&&!(/^t\d+$/.test(t.id)));
 const doneT=new Set(S.tasks.filter(t=>t.done&&t.t&&t.t.ar).map(t=>t.t.ar));
 S.tasks=[...buildTasks(inp.date,inp.guests).map(t=>Object.assign(t,{done:doneT.has(t.t.ar)})),...keep];
 S.recs=null;
 commit(...DOM);
}
function nextActions(n){
 const sc=t=>{const d=dueOf(t),dd=d?daysTo(d):999;return(dd<0?-1000+dd:dd)+({high:0,mid:1,low:2}[t.pr]??1)*6};
 return S.tasks.filter(t=>!t.done).sort((a,b)=>sc(a)-sc(b)).slice(0,n||3);
}
function insights(){
 const r=[],d=daysTo(S.core.date),od=S.tasks.filter(t=>!t.done&&dueOf(t)&&daysTo(dueOf(t))<0);
 if(d===null)r.push({tone:'warn',title:_('حدّدا تاريخ الزفاف','Set the wedding date'),why:_('بدونه لا تُحسب مواعيد المهام.','Without it task dates cannot be worked out.'),to:'start'});
 if(od.length)r.push({tone:'bad',title:_(`مهام متأخرة: ${nf(od.length)}`,`Overdue tasks: ${nf(od.length)}`),why:_('أولها: ','First: ')+taskTitle(od[0]),to:'journey'});
 const bk=S.venues.find(v=>v.status==='booked'),est=+S.core.guestsEst||0;
 if(!bk&&d!==null&&d<240)r.push({tone:'warn',title:_('لم تحجزا القاعة بعد','The venue is not booked yet'),why:_('بقي '+nf(d)+' يوماً. القاعات الجيدة تُحجز مبكراً.',nf(d)+' days left. Good venues book early.'),to:'venue'});
 if(bk&&est&&bk.cap&&bk.cap<est)r.push({tone:'bad',title:_('سعة القاعة أقل من عدد الضيوف','Venue capacity is below your guest count'),why:_(`${nf(bk.cap)} مقعداً مقابل ${nf(est)} ضيفاً متوقعاً.`,`${nf(bk.cap)} seats for ${nf(est)} expected guests.`),to:'venue'});
 CATS.forEach(c=>{const p=+S.core.plan[c]||0,s=spentBy(c);if(p>0&&s>p)r.push({tone:'bad',title:_(`ميزانية ${catName(c)} تجاوزت المخطط`,`${catName(c)} is over plan`),why:_(`صرفتما ${sar(s)} من ${sar(p)}.`,`You spent ${sar(s)} of ${sar(p)}.`),to:'budget'})});
 if(planAll()>0&&spentAll()>planAll())r.push({tone:'bad',title:_('تجاوزتما الميزانية الإجمالية','You are over the total budget'),why:sar(spentAll()-planAll()),to:'budget'});
 const wait=S.guests.filter(g=>g.rsvp==='wait').reduce((a,g)=>a+g.n,0);
 if(wait&&d!==null&&d<75)r.push({tone:'warn',title:_('ردود بانتظار المتابعة','RSVPs to chase'),why:_(`لم يردّ بعد: ${nf(wait)}.`,`Not replied yet: ${nf(wait)}.`),to:'guests'});
 const un=S.guests.filter(g=>g.rsvp==='yes'&&!g.table).length;if(un&&d!==null&&d<60)r.push({tone:'warn',title:_('ضيوف بلا طاولات','Guests without tables'),why:_(`مجموعات مؤكدة بلا طاولة: ${nf(un)}.`,`Confirmed parties with no table: ${nf(un)}.`),to:'guests'});
 S.vendors.forEach(v=>{if(v.due){const n=daysTo(v.due);if(n!==null&&n<=14&&(+v.quote||0)>(+v.paid||0))r.push({tone:n<0?'bad':'warn',title:_('دفعة مستحقة: ','Payment due: ')+v.name,why:n<0?_('تأخرت ','Late by ')+nf(-n)+_(' يوماً',' days'):_('بعد ','In ')+nf(n)+_(' يوماً',' days'),to:'vendors'})}});
 if(!(caterPP()>0))r.push({tone:'info',title:_('حدّدا تكلفة الفرد في الضيافة','Set the catering cost per head'),why:_('لنحسب لكما إجمالي التموين مقابل الميزانية.','So we can total catering against your budget.'),to:'catering'});
 const st=stageOfNow();if(['detail','final','week'].includes(st)){const b=S.lists.bride,pb=pct(b.filter(x=>x.done).length,b.length);if(pb<50)r.push({tone:'info',title:_('قائمة العروس متأخرة','The bride list is behind'),why:_(`أُنجز ${nf(pb)}% فقط.`,`Only ${nf(pb)}% done.`),to:'lists'})}
 return r;
}
function readiness(){
 const g=S.guests,inv=g.reduce((a,x)=>a+x.n,0),conf=g.filter(x=>x.rsvp==='yes').reduce((a,x)=>a+x.n,0);
 const vb=S.vendors.length?pct(S.vendors.filter(v=>['booked','done'].includes(v.status)).length,S.vendors.length):0;
 const parts=[[_('المهام','Tasks'),progress('w'),.45],[_('القاعة','Venue'),S.venues.some(v=>v.status==='booked')?100:0,.15],[_('الحضور','RSVPs'),pct(conf,inv),.15],[_('الموردون','Vendors'),vb,.15],[_('الميزانية','Budget'),planAll()>0?(spentAll()<=planAll()?100:55):0,.10]];
 return{score:Math.round(parts.reduce((a,p)=>a+p[1]*p[2],0)),parts};
}
function ring(p,size,label,sub){
 const R=52,Cc=2*Math.PI*R,v=clamp(p,0,100);
 return`<svg viewBox="0 0 140 140" width="${size}" height="${size}" class="ring" role="img" aria-label="${esc(label+' '+nf(p)+'%')}"><circle cx="70" cy="70" r="${R}" fill="none" stroke="var(--line)" stroke-width="10"/><circle class="ring-v" cx="70" cy="70" r="${R}" fill="none" stroke="var(--gold)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${Cc*v/100} ${Cc}" transform="rotate(-90 70 70)"/><text x="70" y="72" text-anchor="middle" class="rn">${nf(p)}%</text><text x="70" y="94" text-anchor="middle" class="rl">${esc(sub||'')}</text></svg>`;
}
function stageStats(){return STAGES.map(s=>{const ts=S.tasks.filter(t=>stageOf(t)===s.k);return Object.assign({},s,{n:ts.length,done:ts.filter(t=>t.done).length})})}
function stageTrack(sel,act){
 const cur=stageOfNow();
 return`<ol class="track">${stageStats().map(s=>{const p=pct(s.done,s.n),st=s.n&&s.done===s.n?'done':s.k===cur?'now':'next';
  return`<li class="${st} ${sel===s.k?'sel':''}"><${act?`button data-a="${act}" data-k="${s.k}"`:'div'} class="tk" ${act?`aria-pressed="${sel===s.k}"`:''}><span class="tk-dot">${st==='done'?'✓':nf(p)+'%'}</span><b>${stageName(s)}</b><small>${nf(s.done)}/${nf(s.n)}</small></${act?'button':'div'}></li>`}).join('')}</ol>`;
}
const taskRow=(t,full)=>`<div class="trow ${t.done?'done':''}"><label class="chk grow"><input type="checkbox" data-c="tdone" data-id="${t.id}" ${t.done?'checked':''}><span class="t">${esc(taskTitle(t))}</span></label>${dueChip(t)}${full?`<span class="chip pr-${t.pr}">${prName(t.pr)}</span><span class="tag">${esc(whoName(t.who))}</span>${AREA[t.area]?`<a class="lnk small" href="#${AREA[t.area]}">${_('افتح','Open')} ›</a>`:''}<button class="lnk bad" data-a="tdel" data-id="${t.id}" aria-label="${_('حذف','Delete')}">×</button>`:''}</div>`;
C.tdone=b=>{const t=S.tasks.find(x=>x.id===b.dataset.id);if(t){t.done=b.checked;commit('tasks');render();if(b.checked)toast(_('أحسنتما، مهمة أُنجزت','Well done, task complete'))}};
A.tdel=b=>{S.tasks=S.tasks.filter(x=>x.id!==b.dataset.id);commit('tasks');render()};
function reflowTasks(){
 const date=S.core.date;if(!date)return;const avail=daysTo(date),scale=avail>=300?1:Math.max(.12,avail/300),tomorrow=addDays(iso(new Date()),1);
 S.tasks.forEach(t=>{if(t.g==='w'&&(t.seed||/^t\d+/.test(t.id))&&t.off!=null&&!t.ai){if(t.off0==null)t.off0=t.off;t.off=t.off0<0?Math.round(t.off0*scale):t.off0;t.due=(t.off<0&&addDays(date,t.off)<tomorrow)?tomorrow:''}});
}
C.wdate=b=>{S.core.date=b.value;if(b.value){S.core.auto=false;reflowTasks()}commit('core','tasks');render()};

/* ===== START: warm greeting, then one question at a time ===== */
let SP={role:'',step:0,me:'',partner:'',date:'',sure:true,budget:150000,guests:250,city:'',prio:[]};
const SSTEPS=['name','date','budget','city'];
function startDone(){
 const me=SP.me.trim(),names=SP.role==='b'?{a:SP.partner.trim(),b:me}:{a:me,b:SP.partner.trim()};
 const budget=Math.round(SP.budget>=20000?SP.budget:150000),guests=Math.round(SP.guests||250);
 if(SP.date&&daysTo(SP.date)>=7)applyPlan({names,date:SP.date,budget,guests,city:SP.city.trim(),prio:SP.prio});
 else{S.core.names=names;const sp=splitFor(budget,guests,SP.prio);CATS.forEach(c=>S.core.plan[c]=Math.round(budget*sp[c]/100));S.core.guestsEst=guests;S.core.tables=Math.max(1,Math.ceil(guests/10));S.core.city=SP.city.trim();S.core.skip=true}
 S.core.dateSure=!!(SP.date&&SP.sure);S.core.skip=true;S.core.auto=false;commit('core');
 PREF.began=true;PREF.me=SP.role||'a';savePref();
 toast(_('بدأت رحلتك. خطوة خطوة.','Your journey has begun, one step at a time.'));go('dashboard');
}
const SQ=()=>{const b=SP.role!=='b';return{
 name:{h:_('وش نناديك؟','What should we call you?'),why:_('عشان نرحّب فيك باسمك. نستخدمه داخل الصفحة فقط.','So we can greet you by name. It stays inside this page.'),req:true},
 date:{h:b?_('متى زواجك تقريباً؟','When is your wedding, roughly?'):_('متى زواجكم تقريباً؟','When is your wedding, roughly?'),why:_('عشان نرتب المهام على الوقت المتاح ونعرض لك العدّ التنازلي. لو ما تحدد، عادي، الخطة تشتغل بدونه.','So tasks fit the time you have and you see a countdown. No date yet? That is fine, the plan works without it.')},
 budget:{h:_('كم ميزانيتك التقريبية؟','What is your approximate budget?'),why:_('نوزعها مبدئياً على القاعة والضيافة والتصوير وغيرها. هذا تقدير منك، وتقدر تعدّله بأي وقت.','We split it roughly across venue, catering, photography and more. It is your own estimate and you can change it any time.')},
 city:{h:_('في أي مدينة الزواج؟','Which city is the wedding in?'),why:_('اختياري. يساعدنا نرتب لك الزيارات والمواعيد.','Optional. It helps organise visits and appointments.')}}};
function sInput(k){
 if(k==='name')return`<div class="fld"><label class="sr" for="sme">${_('الاسم','Name')}</label><input id="sme" class="big-in" type="text" maxlength="30" value="${esc(SP.me)}" data-i="sp" data-k="me" autocomplete="given-name" placeholder="${_('اسمك','Your name')}"></div>`;
 if(k==='date')return`<div class="fld"><label class="sr" for="sd">${_('تاريخ الزفاف','Wedding date')}</label><input id="sd" class="big-in" type="date" min="${addDays(iso(new Date()),7)}" value="${SP.date}" data-i="sp" data-k="date"></div>
 <label class="chk"><input type="checkbox" id="ssure" ${SP.sure?'checked':''} data-c="ssure"><span>${_('التاريخ مؤكد','The date is confirmed')}</span></label>`;
 if(k==='budget')return`<div class="fld"><label class="sr" for="sbud">${_('الميزانية','Budget')}</label><input id="sbud" class="big-in" type="number" inputmode="numeric" min="20000" step="5000" value="${SP.budget}" data-i="sp" data-k="budget"><span class="mute small">${_('ريال سعودي','SAR')}</span></div>
 <div class="chips">${[80000,150000,250000,400000].map(v=>`<button type="button" class="chip-b" data-a="sbud" data-v="${v}">${nf(v)}</button>`).join('')}</div>`;
 return`<div class="fld"><label class="sr" for="scity">${_('المدينة','City')}</label><input id="scity" class="big-in" type="text" maxlength="30" value="${esc(SP.city)}" data-i="sp" data-k="city" placeholder="${_('مثلاً: الرياض','e.g. Riyadh')}"></div>`;
}
V.start=()=>{
 if(!SP.role&&PREF.began&&!S.core.auto){SP.role=PREF.me||'a';const n=S.core.names;SP.me=(SP.role==='b'?n.b:n.a)||'';SP.partner=(SP.role==='b'?n.a:n.b)||'';if(S.core.date)SP.date=S.core.date;SP.budget=planAll()||SP.budget;SP.guests=S.core.guestsEst||SP.guests;SP.city=S.core.city||'';SP.step=1}
 if(!SP.role)return`<section class="wrap page start-page role-page"><header class="page-head center"><p class="eyebrow">MARASEEM · مراسيم</p><h1 class="disp">${_('يا هلا فيك 🤍','Welcome 🤍')}</h1>
 <p class="lead2">${_('ألف مبروك الملكة! نعرف أن بداية التجهيزات ممكن تكون محيّرة، لكن لا تشيل هم. بنرتّب لك رحلتك خطوة بخطوة، وما يحتاج تسوي كل شيء اليوم.','Congratulations! We know the start can feel confusing, but do not worry. We will arrange your journey step by step. You do not need to do everything today.')}</p><p class="lead2"><b>${_('خلنا نبدأ بشيء بسيط: من أنت؟','Let us start simply: who are you?')}</b></p></header>
 <div class="roles"><button class="role" data-a="srole" data-k="a"><b>${_('أنا العروس','I am the bride')}</b><small>${_('أرتّب رحلتي بهدوء','Planning calmly')}</small></button><button class="role" data-a="srole" data-k="b"><b>${_('أنا العريس','I am the groom')}</b><small>${_('أرتّب رحلتنا بهدوء','Planning calmly')}</small></button></div>
 <p class="center"><button class="lnk" data-a="sskip">${_('تخطي الآن وعرض الخطة الجاهزة','Skip and see the ready-made plan')}</button></p></section>`;
 const k=SSTEPS[SP.step],q=SQ()[k],n=SSTEPS.length;
 return`<section class="wrap page start-page role-page"><div class="steps" aria-label="${_('التقدم','Progress')}">${SSTEPS.map((x,i)=>`<i class="${i<SP.step?'done':i===SP.step?'cur':''}"></i>`).join('')}</div>
 <form id="startForm" data-f="start" class="start-form q-card"><p class="eyebrow">${nf(SP.step+1)} / ${nf(n)}</p><h1 class="disp">${q.h}</h1><p class="mute why">${q.why}</p>${sInput(k)}<p id="sErr" class="err" role="alert"></p>
 <div class="cluster"><button class="btn gold big-btn">${SP.step===n-1?_('ابدأ رحلتي','Start my journey'):_('التالي','Next')}</button>${q.req?'':`<button type="button" class="btn line big-btn" data-a="snext">${_('تخطي هذا السؤال','Skip this question')}</button>`}${SP.step>0?`<button type="button" class="lnk" data-a="sback">${_('رجوع','Back')}</button>`:''}</div></form>
 <p class="center"><button class="lnk" data-a="sskip">${_('أكمل لاحقاً وأعرض الخطة الجاهزة','Finish later and show the ready-made plan')}</button></p></section>`;
};
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.i==='sp'){const k=t.dataset.k;SP[k]=(k==='budget'||k==='guests')?(+t.value||0):t.value}});
C.ssure=b=>{SP.sure=b.checked};
A.sbud=b=>{SP.budget=+b.dataset.v;render()};
A.srole=b=>{SP.role=b.dataset.k;if(SP.role){PREF.me=SP.role;savePref()}SP.step=0;render();const i=$('#sme');if(i)i.focus()};
A.sskip=()=>{PREF.began=true;savePref();go('dashboard')};
A.sback=()=>{SP.step=Math.max(0,SP.step-1);render()};
function sAdvance(){if(SP.step>=SSTEPS.length-1){startDone();return}SP.step++;render();const i=$('.big-in');if(i)i.focus()}
A.snext=()=>{const k=SSTEPS[SP.step];if(k==='date')SP.date='';if(k==='city')SP.city='';sAdvance()};
F.start=f=>{
 const e=$('#sErr');e.textContent='';const k=SSTEPS[SP.step];
 if(k==='name'&&!SP.me.trim()){e.textContent=_('اكتب اسمك لو سمحت.','Please enter your name.');return}
 if(k==='date'&&SP.date&&daysTo(SP.date)<7){e.textContent=_('اختر تاريخاً بعد أسبوع من اليوم على الأقل.','Pick a date at least a week from today.');return}
 if(k==='budget'&&!(SP.budget>=20000)){e.textContent=_('الميزانية لا تقل عن 20000 ريال.','The budget must be at least 20000 SAR.');return}
 sAdvance();
};
C.sprio=b=>{const k=b.dataset.k;SP.prio=b.checked?[...SP.prio,k]:SP.prio.filter(x=>x!==k)};

/* ===== JOURNEY ===== */
let WP=null;
V.journey=()=>{
 const sel=PREF.jstage||'all',who=PREF.jwho||'all',showDone=PREF.jdone!==false;
 let L=S.tasks.filter(t=>sel==='all'||stageOf(t)===sel).filter(t=>who==='all'||t.who===who||t.who==='ab').filter(t=>showDone||!t.done);
 L.sort((a,b)=>(dueOf(a)||'9999').localeCompare(dueOf(b)||'9999')||({high:0,mid:1,low:2}[a.pr]-{high:0,mid:1,low:2}[b.pr]));
 const d=daysTo(S.core.date),s=STAGES.find(x=>x.k===sel),next=nextActions(3);
 return`<section class="wrap page"><header class="page-head"><h1 class="disp">${_('رحلة الزواج','The wedding journey')}</h1><p class="lead2">${_('من الانطلاقة حتى ليلة الزفاف، ست مراحل ومهام مرتبة بالتاريخ والأولوية.','From the start to the wedding night: six stages, with tasks ordered by date and priority.')}</p></header>${demoBanner()}
 <div class="jhead"><div class="fld"><label for="jd">${_('تاريخ الزفاف','Wedding date')}</label><input id="jd" type="date" data-c="wdate" value="${S.core.date||''}"></div>
 <div class="jnum"><div class="num xl">${d===null?'—':nf(Math.abs(d))}</div><span class="mute">${d===null?'':d>=0?_('يوماً متبقياً','days to go'):_('يوماً مضى','days ago')}</span></div>
 <div class="jprog"><div class="kv"><span>${_('الإنجاز الكلي','Overall progress')}</span><b>${progress('w')}%</b></div>${bar(progress('w'))}</div></div>
 <div class="rv">${stageTrack(sel,'jstage')}</div>
 ${s?`<p class="stage-d"><b>${stageName(s)}:</b> ${_(s.da,s.de)} <button class="lnk" data-a="jstage" data-k="all">${_('عرض كل المراحل','Show all stages')}</button></p>`:''}
 ${next.length&&sel==='all'?`<div class="nextbox"><b>${_('ابدآ من هنا','Start here')}</b>${next.map(t=>taskRow(t,false)).join('')}</div>`:''}
 <div class="jfilters"><div class="chips"><button class="chip-b ${who==='all'?'on':''}" data-a="jwho" data-k="all">${_('الكل','All')}</button><button class="chip-b ${who==='a'?'on':''}" data-a="jwho" data-k="a">${esc(whoName('a'))}</button><button class="chip-b ${who==='b'?'on':''}" data-a="jwho" data-k="b">${esc(whoName('b'))}</button></div>
 <label class="chk small"><input type="checkbox" data-c="jdone" ${showDone?'checked':''}><span>${_('إظهار المنجز','Show completed')}</span></label></div>
 <div class="list tlist">${L.map(t=>taskRow(t,true)).join('')||`<div class="empty"><p>${_('لا مهام في هذه المرحلة بهذا الفلتر.','No tasks here with this filter.')}</p></div>`}</div>
 <h3>${_('مهمة جديدة','New task')}</h3><form class="inline wrap" data-f="task"><input type="text" name="t" placeholder="${_('عنوان المهمة','Task title')}" aria-label="${_('المهمة','Task')}" required><input type="date" name="due" aria-label="${_('الموعد','Due date')}"><select name="pr" aria-label="${_('الأولوية','Priority')}"><option value="high">${_('عاجلة','High')}</option><option value="mid" selected>${_('متوسطة','Medium')}</option><option value="low">${_('مرنة','Low')}</option></select><select name="who" aria-label="${_('المسؤول','Owner')}"><option value="ab">${_('كلاكما','Both')}</option><option value="a">${esc(whoName('a'))}</option><option value="b">${esc(whoName('b'))}</option></select><button class="btn gold">${_('إضافة','Add')}</button></form>
 <h3>${_('مراجعة الخطة بالذكاء الاصطناعي','Review the plan with AI')}</h3><p class="mute small">${_('يقرأ Claude تاريخكما وميزانيتكما وعدد الضيوف ويقترح مهاماً ونصائح إضافية. أنتما من يقرر ما يُطبَّق.','Claude reads your date, budget and guest count and suggests extra tasks and tips. You decide what gets applied.')}</p>
 <button class="btn line" data-a="aireview" ${SMP?'':'disabled'}>${_('اطلب مراجعة Claude','Ask Claude to review')}</button>${SMP?'':` <span class="mute small">${_('يحتاج تشغيل Claude داخل الصفحة.','Needs Claude enabled in this page.')}</span>`}<p id="wMsg" class="mute small" role="status"></p><div id="wOut">${WP?wpHTML():''}</div></section>`;
};
A.jstage=b=>{PREF.jstage=PREF.jstage===b.dataset.k?'all':b.dataset.k;savePref();render()};
A.jwho=b=>{PREF.jwho=b.dataset.k;savePref();render()};
C.jdone=b=>{PREF.jdone=b.checked;savePref();render()};
F.task=f=>{const fd=Object.fromEntries(new FormData(f)),t=String(fd.t||'').trim();if(!t)return;S.tasks.push({id:uid(),g:'w',t:t.slice(0,100),who:fd.who,pr:fd.pr,area:'',done:false,due:fd.due||'',off:null});commit('tasks');render()};
function wpHTML(){
 const p=WP;
 return`<div class="result"><p>${esc(p.summary)}</p><h4>${_('توزيع الميزانية المقترح','Suggested budget split')}</h4><div class="list sm">${CATS.map((c,i)=>`<div class="row"><span class="dot" style="background:${CC[i]}"></span><span class="grow">${catName(c)}</span><span class="mute small">${_('الآن','now')} ${nf(pct(S.core.plan[c],planAll()))}%</span><b>${nf(p.split[c])}%</b></div>`).join('')}</div>
 <h4>${_('مهام مقترحة','Suggested tasks')}</h4><div class="list sm">${p.tasks.map(t=>`<div class="row"><span class="grow">${esc(t.title)}</span><span class="chip pr-${t.pr}">${prName(t.pr)}</span><span class="chip">${_('قبل','before')} ${nf1(t.m)} ${_('شهر','mo')}</span></div>`).join('')}</div>
 ${p.tips.length?`<h4>${_('نصائح','Tips')}</h4><ul class="plain">${p.tips.map(t=>`<li><b>${esc(t.area)}:</b> ${esc(t.tip)}</li>`).join('')}</ul>`:''}
 <div class="cluster"><button class="btn gold" data-a="wapply" data-m="tasks">${_('أضف المهام المقترحة','Add the suggested tasks')}</button><button class="btn line" data-a="wapply" data-m="split">${_('طبّق توزيع الميزانية','Apply the budget split')}</button><button class="btn line" data-a="wdismiss">${_('تجاهل','Dismiss')}</button></div></div>`;
}
A.aireview=async b=>{
 if(!SMP)return;const m=$('#wMsg'),dd=daysTo(S.core.date);
 if(dd===null){m.textContent=_('حدّدا تاريخ الزفاف أولاً.','Set the wedding date first.');return}
 b.disabled=true;m.textContent=_('Claude يراجع خطتكما…','Claude is reviewing your plan…');
 try{const total=planAll()||150000,p=await AI.weddingPlan({budget:total,guests:S.core.guestsEst||150,city:S.core.city||'',style:'',months:Math.max(1,Math.round(dd/30))});p.total=total;WP=p;m.textContent='';$('#wOut').innerHTML=wpHTML()}catch(e){m.textContent=aiErr(e)}
 b.disabled=false;
};
A.wapply=b=>{
 if(!WP)return;
 if(b.dataset.m==='split'){CATS.forEach(c=>S.core.plan[c]=Math.round(WP.total*WP.split[c]/100));S.core.demo=false;commit('core');toast(_('طُبّق توزيع الميزانية','Budget split applied'))}
 else{WP.tasks.forEach(t=>S.tasks.push({id:uid(),g:'w',ai:true,t:t.title,who:t.who,pr:t.pr,area:'',done:false,due:S.core.date?addDays(S.core.date,-Math.round(t.m*30)):'',off:null}));commit('tasks');toast(_('أُضيفت المهام','Tasks added'))}
 WP=null;render();
};
A.wdismiss=()=>{WP=null;const o=$('#wOut');if(o)o.innerHTML=''};
