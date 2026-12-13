'use strict';
/* ===== HOME: the arch hero, the journey, the plan at a glance ===== */
let HSTAGE=null;
const CAPS=[
 ['journey','رحلة الزواج','The wedding journey','من الخطوبة حتى ليلة الزفاف في ست مراحل واضحة.','Six clear stages from the engagement to the wedding night.'],
 ['journey','المهام والأولويات','Tasks and priorities','مهام مرتبة بالتاريخ والأولوية، ونسبة إنجاز لكل مرحلة.','Tasks ordered by date and priority, with progress per stage.'],
 ['budget','الميزانية','Budget','وزّعا ميزانيتكما على البنود وتابعا المصروف والمتبقي.','Split your budget across items and watch spent and remaining.'],
 ['venue','القاعة','Venue','قارنا القاعات بالسعة والسعر والمواعيد، وسجّلا الحجز والعربون.','Compare venues by capacity, price and dates; record booking and deposit.'],
 ['catering','الضيافة والتموين','Hospitality and catering','عدد الضيوف وتكلفة الفرد والبوفيه مقابل ميزانية الضيافة.','Guests, per-head cost and buffet against the catering budget.'],
 ['lists','العروس والعريس','Bride and groom','قائمة تجهيزات منفصلة لكل منكما مع التكلفة.','A separate preparation list for each of you, with costs.'],
 ['guests','المدعوون','Guests','قائمة المدعوين والردود وتوزيع الطاولات.','Guest list, RSVPs and table seating.'],
 ['vendors','الموردون والخدمات','Vendors and services','المصور والمنسق والـDJ والفرق: الاتفاق والدفعات.','Photographer, coordinator, DJ and bands: agreements and payments.'],
 ['timeline','الجدول الزمني','Timeline','تقويم واحد للمهام والزيارات والدفعات والمناسبات.','One calendar for tasks, visits, payments and occasions.'],
 ['couple','المساحة المشتركة','Shared space','حساب يجمع العروسين لتنظيم المهام والميزانية والقرارات معاً.','One space for both of you to organise tasks, budget and decisions.']
];
const archFallback=`<svg class="arch-fb" viewBox="0 0 200 240" aria-hidden="true"><defs><linearGradient id="gg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#E7CB8C"/><stop offset="1" stop-color="#96702F"/></linearGradient></defs><g fill="none" stroke="url(#gg)" stroke-width="9"><circle cx="82" cy="130" r="46"/><circle cx="120" cy="130" r="46"/></g><g fill="#F2CFC4"><circle cx="30" cy="150" r="9"/><circle cx="22" cy="118" r="7"/><circle cx="170" cy="150" r="9"/><circle cx="178" cy="118" r="7"/><circle cx="40" cy="80" r="8"/><circle cx="160" cy="80" r="8"/><circle cx="100" cy="30" r="9"/></g></svg>`;
V.home=()=>{
 if(!HSTAGE)HSTAGE=stageOfNow();
 const d=daysTo(S.core.date),rd=readiness(),plan=planAll(),spent=spentAll(),demo=S.core.auto,real=!demo;
 const inv=S.guests.reduce((a,x)=>a+x.n,0),conf=S.guests.filter(g=>g.rsvp==='yes').reduce((a,x)=>a+x.n,0);
 const cdTxt=d===null?'':d>=0?_('يوماً على الزفاف','days to the wedding'):_('يوماً منذ الزفاف','days since the wedding');
 return`<div class="home">
 <section class="hm-hero wrap"><div class="hm-in">
  <div class="hm-t"><p class="eyebrow">${_('من فرحة العمر إلى تفاصيل الدار','From your wedding day to your dream home')}</p>
  <h1 class="disp xl">${_('حياة جديدة تبدأ <em>بخطة هادئة</em>','A new life begins with <em>a calm plan</em>')}</h1>
  <p class="lead2">${_('مراسيم ترافقكما من الخطوبة إلى ليلة الزفاف: تدخلان التاريخ والميزانية وعدد الضيوف، فتبني لكما المنصة خطة بمهامها ومواعيدها وتقول لكما ما تفعلانه الآن.','MARASEEM walks with you from the engagement to the wedding night. Enter the date, budget and guests and it builds a plan with tasks and dates, and tells you what to do now.')}</p>
  <div class="cluster"><a class="btn gold big-btn" href="#start">${_('ابدأ تنظيم زواجك','Start planning your wedding')}</a>${real?`<a class="btn line big-btn" href="#dashboard">${_('لوحتي','My dashboard')}</a>`:`<button class="btn line big-btn" data-a="hscroll" data-t="hmJourney">${_('شاهدا رحلة الزواج','See the journey')}</button>`}</div>
  <ul class="hm-facts"><li>${_('خطة تُبنى من بياناتكما، بلا ذكاء اصطناعي إن شئتما','A plan built from your own numbers, no AI needed')}</li><li>${_('عربي كامل ومحفوظ على جهازكما','Full Arabic, saved on your device')}</li><li>${_('مشاركة مع الشريك','Shared with your partner')}</li></ul></div>
  <div class="arch-wrap"><div class="arch" id="arch"><div class="arch-in">${archFallback}<canvas id="heroCv" aria-label="${_('مجسم ثلاثي الأبعاد: خاتمان ذهبيان وقوس زهور','3D scene: two gold rings and a floral arch')}" role="img"></canvas></div>
  ${d!==null?`<div class="arch-count"><b class="num cnt" data-v="${Math.abs(d)}">${nf(Math.abs(d))}</b><span>${cdTxt}${demo?' · '+_('تقدير','estimate'):''}</span></div>`:''}</div>
  <p class="arch-cap">${_('حرّكا المؤشر فوق المشهد ليميل معه','Move the pointer over the scene to tilt it')}</p></div></div></section>

 <section class="band sand" id="hmJourney"><div class="wrap"><p class="eyebrow rv">${_('رحلة الزواج','The journey')}</p><h2 class="disp rv">${_('ست مراحل من الخطوبة إلى ليلة الزفاف','Six stages from the engagement to the wedding night')}</h2>
  <div class="rv">${stageTrack(HSTAGE,'hstage')}</div><div id="hjPanel" class="hj-panel rv">${hjPanel()}</div></div></section>

 <section class="band"><div class="wrap hm-glance"><div class="glance-t rv"><p class="eyebrow">${_('نظرة سريعة','At a glance')}</p><h2 class="disp">${_('تقدّمكما، بالأرقام وحدها','Your progress, in plain numbers')}</h2>
  <p class="lead2">${demo?_('هذه أرقام مثال تتغير بمجرد أن تبدآ بخطتكما الفعلية.','These are sample figures. They change as soon as you start your real plan.'):_('أرقام حيّة من خطتكما.','Live figures from your plan.')}</p><a class="btn gold" href="${real?'#dashboard':'#start'}">${real?_('افتحا لوحتكما','Open your dashboard'):_('ابدآ خطتكما','Start your plan')}</a></div>
  <div class="glance rv"><div class="g-ring">${ring(rd.score,170,_('الجاهزية','Readiness'),_('جاهزية','ready'))}</div>
  <dl class="g-list"><div><dt>${_('إنجاز المهام','Tasks done')}</dt><dd><b class="cnt" data-v="${progress('w')}">${nf(progress('w'))}</b>%${bar(progress('w'))}</dd></div>
  <div><dt>${_('الميزانية المصروفة','Budget spent')}</dt><dd><b class="cnt" data-v="${pct(spent,plan)}">${nf(pct(spent,plan))}</b>%<small>${sar(spent)} / ${sar(plan)}</small>${bar(pct(spent,plan),spent>plan?'bad':'')}</dd></div>
  <div><dt>${_('ردود الضيوف','Guest replies')}</dt><dd><b class="cnt" data-v="${conf}">${nf(conf)}</b><small>${_('من','of')} ${nf(inv)} ${_('مدعواً','invited')}</small>${bar(pct(conf,inv))}</dd></div></dl></div></div></section>

 <section class="band deep"><div class="wrap"><p class="eyebrow gold-on rv">${_('كل ما يحتاجه تنظيم الزواج','Everything a wedding needs')}</p><h2 class="disp rv">${_('عشرة أقسام تعمل معاً','Ten parts that work together')}</h2>
  <div class="caps">${CAPS.map(c=>`<a class="cap rv" href="#${c[0]}"><span class="cap-d"></span><span class="cap-b"><b>${_(c[1],c[2])}</b><small>${_(c[3],c[4])}</small></span><span class="cap-a" aria-hidden="true">${AR()?'←':'→'}</span></a>`).join('')}</div></div></section>

 <section class="band"><div class="wrap hm-plan-wrap"><div class="rv"><p class="eyebrow">${_('الخطة الذكية','The smart plan')}</p><h2 class="disp">${_('ثلاث معلومات، وخطة كاملة','Three facts, one full plan')}</h2>
  <p class="lead2">${_('نوزّع ميزانيتكما على البنود، ونولّد المهام بمواعيدها، وننبّهكما إلى ما يلزم الآن. ويمكنكما طلب مراجعة Claude للخطة عند تفعيله.','We split your budget across items, generate dated tasks and flag what is needed now. You can also ask Claude to review the plan when it is enabled.')}</p></div>
  <form class="hm-plan rv" data-f="hplan"><div class="fld"><label for="hpd">${_('تاريخ الزفاف','Wedding date')}</label><input id="hpd" type="date" name="date" min="${addDays(todayS(),7)}" value="${SP.date}" data-i="sp" data-k="date" required></div>
  <div class="fld"><label for="hpb">${_('الميزانية (ر.س)','Budget (SAR)')}</label><input id="hpb" type="number" name="budget" min="20000" step="5000" value="${SP.budget}" data-i="sp" data-k="budget" required></div>
  <div class="fld"><label for="hpg">${_('عدد الضيوف','Guests')}</label><input id="hpg" type="number" name="guests" min="10" max="2000" value="${SP.guests}" data-i="sp" data-k="guests" required></div>
  <p class="mute small" id="hmPrev">${hmPrev()}</p><button class="btn gold big-btn">${_('ابنِ خطتي','Build my plan')}</button></form></div></section>

 <section class="cta"><div class="wrap"><h2 class="disp rv">${_('فرحتكما تستحق تنظيماً يليق بها','Your celebration deserves planning to match')}</h2><a class="btn gold big-btn rv" href="#start">${_('ابدأ تنظيم زواجك','Start planning your wedding')}</a></div></section>
 </div>`;
};
function hmPrev(){
 if(!(SP.budget>0&&SP.guests>0))return'';
 const d=SP.date?daysTo(SP.date):null;
 return _(`المتاح لكل ضيف ${sar(SP.budget/SP.guests)}${d>0?'، وأمامكما '+nf1(d/30)+' شهراً':''}.`,`${sar(SP.budget/SP.guests)} per guest${d>0?', and '+nf1(d/30)+' months ahead':''}.`);
}
function hjPanel(){
 const s=STAGES.find(x=>x.k===HSTAGE)||STAGES[0],ts=S.tasks.filter(t=>stageOf(t)===s.k).sort((a,b)=>(dueOf(a)||'9').localeCompare(dueOf(b)||'9')),done=ts.filter(t=>t.done).length;
 return`<div class="hj-h"><h3>${stageName(s)}</h3><p class="mute">${_(s.da,s.de)}</p><div class="kv"><span>${_('المنجز','Done')}</span><b>${nf(done)} / ${nf(ts.length)}</b></div>${bar(pct(done,ts.length))}<a class="lnk" href="#journey" data-a="jgo" data-k="${s.k}">${_('افتحا هذه المرحلة','Open this stage')} ›</a></div>
 <div class="hj-t">${ts.slice(0,5).map(t=>taskRow(t,false)).join('')||`<p class="mute">${_('لا مهام في هذه المرحلة بعد.','No tasks in this stage yet.')}</p>`}</div>`;
}
A.hstage=b=>{HSTAGE=b.dataset.k;const p=$('#hjPanel');if(p){p.innerHTML=hjPanel();$$('.track li').forEach(li=>{const bt=li.querySelector('[data-k]');li.classList.toggle('sel',!!bt&&bt.dataset.k===HSTAGE);if(bt)bt.setAttribute('aria-pressed',bt.dataset.k===HSTAGE)})}else render()};
A.jgo=b=>{PREF.jstage=b.dataset.k;savePref()};
A.hscroll=b=>{const e=document.getElementById(b.dataset.t);if(e)e.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth',block:'start'})};
F.hplan=f=>{
 const e=$('#hpd');
 if(!SP.date||daysTo(SP.date)===null||daysTo(SP.date)<7){e.setCustomValidity(_('اختارا تاريخاً بعد أسبوع من اليوم على الأقل.','Pick a date at least a week from today.'));e.reportValidity();setTimeout(()=>e.setCustomValidity(''),2500);return}
 go('start');
};
document.addEventListener('input',e=>{const t=e.target;if(t.closest&&t.closest('.hm-plan')){const p=$('#hmPrev');if(p)p.textContent=hmPrev()}});
AFTER.home=()=>{
 if(HERO){try{HERO.dispose()}catch(e){}HERO=null}
 const cv=$('#heroCv');if(cv&&typeof Wed3D!=='undefined'){try{HERO=Wed3D.create(cv)}catch(e){HERO=null}}
};

/* ===== reveal on scroll + counters + rings (content is always visible at rest) ===== */
let RIO=null;
function revealInit(){
 const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
 const rvs=$$('#view .rv'),cnts=$$('#view .cnt'),rings=$$('#view .ring-v');
 const countUp=el=>{const v=+el.dataset.v||0;if(reduce||v===0){el.textContent=nf(v);return}const t0=performance.now();(function s(n){const k=Math.min(1,(n-t0)/900),e=1-Math.pow(1-k,3);el.textContent=nf(Math.round(v*e));if(k<1)requestAnimationFrame(s)})(t0)};
 if(reduce||typeof IntersectionObserver==='undefined'){cnts.forEach(c=>c.textContent=nf(+c.dataset.v||0));return}
 if(RIO)RIO.disconnect();
 const vh=innerHeight;
 RIO=new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;RIO.unobserve(el);el.classList.remove('rv-p');if(el.classList.contains('cnt'))countUp(el);if(el.classList.contains('ring-v')&&el.dataset.da)el.style.strokeDasharray=el.dataset.da}),{threshold:.12,rootMargin:'0px 0px -6% 0px'});
 rvs.forEach(el=>{if(el.getBoundingClientRect().top>vh*.92){el.classList.add('rv-p');RIO.observe(el)}});
 cnts.forEach(el=>{if(el.getBoundingClientRect().top>vh*.95){el.textContent=nf(0);RIO.observe(el)}else countUp(el)});
 rings.forEach(el=>{const da=el.getAttribute('stroke-dasharray');if(!da)return;el.dataset.da=da;if(el.getBoundingClientRect().top<vh)return;el.style.strokeDasharray='0 999';RIO.observe(el)});
 setTimeout(()=>{$$('#view .rv-p').forEach(el=>el.classList.remove('rv-p'));$$('#view .cnt').forEach(c=>c.textContent=nf(+c.dataset.v||0));$$('#view .ring-v').forEach(r=>{if(r.dataset.da)r.style.strokeDasharray=r.dataset.da})},2600);
}
