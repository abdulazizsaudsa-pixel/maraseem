'use strict';
/* ===== BUDGET ===== */
let BEXP='all';
V.budget=()=>{
 const plan=planAll(),spent=spentAll(),rem=plan-spent-reservedAll(),d=daysTo(S.core.date),mo=d!=null&&d>0?Math.max(1,d/30):0;
 const L=S.expenses.filter(e=>BEXP==='all'||e.c===BEXP).slice().sort((a,b)=>(b.d||'').localeCompare(a.d||''));
 return`<section class="wrap page"><header class="page-head"><h1 class="disp">${_('ميزانيتي','My budget')}</h1></header>${demoBanner()}
 <div class="budget-top"><div class="donut-box">${donut(CATS.map((c,i)=>({v:spentBy(c),c:CC[i]})),Math.max(spent,1),pct(spent,plan)+'%',_('مصروف','spent'))}</div>
 <div><div class="kv big"><span>${_('المخطط','Planned')}</span><b>${sar(plan)}</b><span>${_('المصروف','Spent')}</span><b>${sar(spent)}</b><span>${_('المحجوز','Reserved')}</span><b>${sar(reservedAll())}</b><span>${_('المتبقي','Remaining')}</span><b class="${rem<0?'bad':'okc'}">${sar(rem)}</b></div>
 ${mo?`<p class="mute">${_(`يتبقى ${nf1(mo)} شهر للزفاف. متوسط المتاح للإنفاق شهرياً: ${sar(Math.max(0,rem)/mo)}.`,`${nf1(mo)} months to the wedding. Available per month on average: ${sar(Math.max(0,rem)/mo)}.`)}</p>`:''}
 ${rem<0?`<p class="chip bad">${_('تجاوزتما الميزانية بـ','Over budget by')} ${sar(-rem)}</p>`:''}</div></div>
 <h2>${_('الفئات','Categories')}</h2><div class="cats">${CATS.map((c,i)=>{const p=+S.core.plan[c]||0,s=spentBy(c),o=s>p;return`<div class="cat-row"><span class="dot" style="background:${CC[i]}"></span><b class="cn">${catName(c)}</b><label class="inl small">${_('المخطط','Planned')} <input type="number" min="0" step="500" value="${p}" data-c="plan" data-k="${c}" class="sm-in"></label><span>${sar(s)}</span><span class="${o?'bad':'mute'}">${o?_('تجاوز','Over')+' '+sar(s-p):_('متبقٍ','Left')+' '+sar(p-s)}</span><div class="cat-bar">${bar(pct(s,p),o?'bad':'')}</div></div>`}).join('')}</div>
 <h2>${_('مخطط المقارنة','Planned vs spent')}</h2>${compareChart()}
 <h2>${_('المصروفات','Expenses')}</h2>
 <form class="inline wrap" data-f="exp"><input type="text" name="t" placeholder="${_('وصف المصروف','Expense description')}" aria-label="${_('الوصف','Description')}" required><input type="number" name="a" min="1" placeholder="${_('المبلغ (ر.س)','Amount (SAR)')}" aria-label="${_('المبلغ','Amount')}" class="sm-in" required><select name="c" aria-label="${_('الفئة','Category')}">${CATS.map(c=>`<option value="${c}">${catName(c)}</option>`).join('')}</select><select name="by" aria-label="${_('الدافع','Paid by')}"><option value="a" ${PREF.me==='a'?'selected':''}>${whoName('a')}</option><option value="b" ${PREF.me==='b'?'selected':''}>${whoName('b')}</option></select><input type="date" name="d" value="${iso(new Date())}" aria-label="${_('التاريخ','Date')}"><button class="btn gold">${_('إضافة','Add')}</button></form><p id="eErr" class="err" role="alert"></p>
 <div class="chips">${['all',...CATS].map(c=>`<button class="chip-b ${BEXP===c?'on':''}" data-a="bexp" data-f="${c}">${c==='all'?_('الكل','All'):catName(c)}</button>`).join('')}</div>
 <div class="list">${L.map(e=>`<div class="row"><span class="grow"><b>${esc(e.t)}</b> <span class="mute small">${fmtD(e.d,{day:'numeric',month:'short',year:'numeric'})} · ${esc(whoName(e.by))}</span></span><span class="tag">${catName(e.c)}</span><b>${sar(e.a)}</b><button class="lnk bad" data-a="edel" data-id="${e.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('')||`<div class="empty"><p>${_('لا مصروفات هنا بعد. سجّلا أول مصروف من النموذج أعلاه.','No expenses here yet. Record the first one with the form above.')}</p></div>`}</div>
 <h2>${_('تحليل وتوصيات','Analysis')}</h2><div class="analysis"><ul class="plain">${localAnalysis().map(x=>`<li>${x}</li>`).join('')}</ul>
 <button class="btn line" data-a="banalyze" ${SMP?'':'disabled'}>${_('حلّل بالذكاء الاصطناعي','Analyse with AI')}</button><button class="btn line" data-a="bstop" id="bStop" hidden>${_('إيقاف','Stop')}</button><div id="bAI" class="ai-out" role="status"></div></div></section>`;
};
function localAnalysis(){
 const out=[],plan=planAll(),spent=spentAll();
 CATS.forEach(c=>{const p=+S.core.plan[c]||0,s=spentBy(c);if(p&&s>p)out.push(_(`${catName(c)}: تجاوزتما المخطط بـ ${sar(s-p)}. أعيدا توزيع المتبقي من فئة أخرى.`,`${catName(c)}: over plan by ${sar(s-p)}. Rebalance from another category.`));else if(p&&s/p>.85)out.push(_(`${catName(c)}: استهلكتما ${pct(s,p)}% من المخصص.`,`${catName(c)}: ${pct(s,p)}% of the allocation used.`))});
 const big=[...S.expenses].sort((a,b)=>b.a-a.a)[0];if(big)out.push(_(`أكبر مصروف: ${big.t} بـ ${sar(big.a)} (${pct(big.a,spent)}% من المصروف).`,`Largest expense: ${big.t} at ${sar(big.a)} (${pct(big.a,spent)}% of spending).`));
 if(!out.length)out.push(_('لا تنبيهات. الإنفاق ضمن المخطط.','No alerts. Spending is within plan.'));return out}
C.plan=b=>{S.core.plan[b.dataset.k]=Math.max(0,+b.value||0);commit('core');render()};
A.bexp=b=>{BEXP=b.dataset.f;render()};
F.exp=f=>{const fd=Object.fromEntries(new FormData(f)),t=String(fd.t||'').trim(),a=+fd.a;if(!t){$('#eErr').textContent=_('اكتبا وصف المصروف.','Describe the expense.');return}if(!(a>0)){$('#eErr').textContent=_('أدخلا مبلغاً أكبر من صفر.','Enter an amount greater than zero.');return}
 S.expenses.push({id:uid(),t:t.slice(0,80),a:Math.round(a),c:fd.c,d:fd.d||iso(new Date()),by:fd.by});commit('expenses');render()};
A.edel=b=>{const e=S.expenses.find(x=>x.id===b.dataset.id);if(e&&e.ref){if(e.ref.startsWith('li')){const x=[...S.lists.bride,...S.lists.groom].find(i=>'li'+i.id===e.ref);if(x){x.done=false;commit('lists')}}else if(e.ref.startsWith('ven')){const v=S.venues.find(i=>'ven'+i.id===e.ref);if(v&&v.status==='booked'){v.status='visit';commit('venues')}}else if(e.ref.startsWith('vp')){S.vendors.forEach(v=>{if(v.pays.some(p=>'vp'+p.id===e.ref)){v.pays=v.pays.filter(p=>'vp'+p.id!==e.ref);v.paid=paidOf(v)}});commit('vendors')}}S.expenses=S.expenses.filter(x=>x.id!==b.dataset.id);commit('expenses');render()};
function compareChart(){
 const mx=Math.max(1,...CATS.map(c=>Math.max(+S.core.plan[c]||0,spentBy(c)))),W=560,H=150,bw=26,gap=(W-CATS.length*bw*2)/(CATS.length+1);
 let s=`<svg viewBox="0 0 ${W} ${H+34}" class="chart" role="img" aria-label="${_('الميزانية المخططة مقابل المصروفة لكل فئة','Planned versus spent budget by category')}">`;
 [0,.5,1].forEach(f=>{const y=H-H*f;s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}" class="gl"/>`});
 CATS.forEach((c,i)=>{const x=gap+i*(gap+bw*2),p=+S.core.plan[c]||0,sp=spentBy(c),hp=p/mx*H,hs=sp/mx*H;
  s+=`<rect x="${x}" y="${H-hp}" width="${bw}" height="${hp}" rx="3" class="bp"/><rect x="${x+bw+3}" y="${H-hs}" width="${bw}" height="${hs}" rx="3" style="fill:${CC[i]}"/><text x="${x+bw}" y="${H+18}" text-anchor="middle" class="ax">${esc(catName(c))}</text>`});
 return s+`</svg><p class="legend"><span><i class="sw bp"></i>${_('المخطط','Planned')}</span><span><i class="sw" style="background:var(--c1)"></i>${_('المصروف','Spent')}</span><span class="mute small">${_('أعلى قيمة','Max')}: ${sar(mx)}</span></p>`;
}
let BCTL=null;
A.banalyze=async b=>{if(!SMP)return;const out=$('#bAI');out.textContent=_('Claude يحلل ميزانيتكما…','Claude is analysing your budget…');b.disabled=true;$('#bStop').hidden=false;BCTL=new AbortController();
 try{await AI.budgetAnalysis(({text})=>{out.textContent=text},BCTL.signal)}catch(e){if(e.code!=='cancelled')out.textContent=aiErr(e)}
 b.disabled=false;const s=$('#bStop');if(s)s.hidden=true};
A.bstop=()=>{BCTL&&BCTL.abort()};

/* ===== COUPLE ===== */
let PEERS=0,CF='all';
V.couple=()=>{
 const n=S.core.names,mine=k=>S.tasks.filter(t=>t.who===k||t.who==='ab'),dn=k=>mine(k).filter(t=>t.done).length;
 const ds=S.designs,da=ds.find(x=>x.id===PREF.cmpA)||ds[0],db=ds.find(x=>x.id===PREF.cmpB)||ds[1];
 const cm=S.comments.filter(c=>CF==='all'||c.ctx===CF);
 const ctxs=[['general','عام','General'],['budget','الميزانية','Budget'],['venue','القاعة','Venue'],['catering','الضيافة','Catering'],['guests','الضيوف','Guests'],['vendors','الموردون','Vendors']];
 return`<section class="wrap page"><header class="page-head"><h1 class="disp">${_('مساحة الزوجين','Couple space')}</h1></header>
 <div class="split2"><div><h3>${_('الاسمان','Names')}</h3><div class="fld"><label for="na">${_('العروس','Bride')}</label><input id="na" type="text" data-c="name" data-k="a" value="${esc(n.a)}" maxlength="30"></div><div class="fld"><label for="nb">${_('العريس','Groom')}</label><input id="nb" type="text" data-c="name" data-k="b" value="${esc(n.b)}" maxlength="30"></div>
 <div class="fld"><label>${_('أنا','I am')}</label><div class="seg"><button class="seg-b ${PREF.me==='a'?'on':''}" data-a="me" data-v="a">${whoName('a')}</button><button class="seg-b ${PREF.me==='b'?'on':''}" data-a="me" data-v="b">${whoName('b')}</button></div><p class="mute small">${_('يُستخدم لتوقيع التعليقات والمصروفات على هذا الجهاز.','Used to sign comments and expenses on this device.')}</p></div>
 <h3>${_('دعوة الشريك','Invite your partner')}</h3><p class="mute">${_('استخدما زر المشاركة في أعلى الصفحة وأعطيا شريككما صلاحية مساهم أو محرر. عندها تظهر تغييراته عندكما مباشرة. الدخول عبر حساب Claude.','Use the Share button at the top of the page and give your partner Contributor or Editor access. Their changes then appear for you live. Sign-in is through a Claude account.')}</p>
 <p class="status-line"><span class="dot ${PEERS>1?'on':''}"></span>${PEERS>1?_('شخص آخر يفتح الصفحة الآن','Someone else has the page open now'):_('لا أحد آخر متصل الآن','No one else is here now')} · ${BADGE==='synced'?_('المزامنة تعمل','Sync is on'):_('المزامنة غير متاحة، البيانات على هذا الجهاز','Sync unavailable, data stays on this device')}</p>
 <p class="mute small">${_('عند تعديل شخصين لنفس القسم في اللحظة ذاتها يُحفظ آخر تعديل.','If two people edit the same section at the same moment, the last save wins.')}</p></div>
 <div><h3>${_('التقدم المشترك','Shared progress')}</h3>${['a','b'].map(k=>`<div class="prog"><div class="kv"><span>${whoName(k)}</span><b>${dn(k)}/${mine(k).length}</b></div>${bar(pct(dn(k),mine(k).length))}</div>`).join('')}
 <div class="kv"><span>${_('الإجمالي','Overall')}</span><b>${progress()}%</b></div>${bar(progress())}<p><a class="lnk" href="#journey">${_('توزيع المهام','Assign tasks')}</a></p></div></div>
 <h2>${_('نقاش القرارات','Decisions')}</h2>
 <form class="inline wrap" data-f="comment"><select name="ctx" aria-label="${_('الموضوع','Topic')}">${ctxs.map(c=>`<option value="${c[0]}">${_(c[1],c[2])}</option>`).join('')}</select><input type="text" name="t" placeholder="${_('اكتبا رأيكما…','Write your thought…')}" aria-label="${_('التعليق','Comment')}" required><button class="btn gold">${_('نشر','Post')}</button></form>
 <div class="chips"><button class="chip-b ${CF==='all'?'on':''}" data-a="cf" data-f="all">${_('الكل','All')}</button>${ctxs.map(c=>`<button class="chip-b ${CF===c[0]?'on':''}" data-a="cf" data-f="${c[0]}">${_(c[1],c[2])}</button>`).join('')}</div>
 <div class="list">${cm.map(c=>`<div class="row"><span class="avatar">${esc((whoName(c.who)||'?').charAt(0))}</span><span class="grow"><b>${esc(whoName(c.who))}</b> <span class="mute small">${fmtD(c.at,{day:'numeric',month:'short'})} · ${_(ctxs.find(x=>x[0]===c.ctx)[1],ctxs.find(x=>x[0]===c.ctx)[2])}</span><br>${esc(c.t)}</span><button class="lnk bad" data-a="cdel" data-id="${c.id}" aria-label="${_('حذف','Delete')}">×</button></div>`).join('')||`<div class="empty"><p>${_('لا تعليقات بعد. ابدآ نقاشاً حول قرار.','No comments yet. Start a discussion about a decision.')}</p></div>`}</div>
 <h2>${_('مقارنة التصاميم المحفوظة','Compare saved designs')}</h2>
 ${ds.length>=2?`<div class="inline wrap"><select data-c="cmpA" aria-label="A">${ds.map(x=>`<option value="${x.id}" ${da&&da.id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select><span class="mute">${_('مقابل','vs')}</span><select data-c="cmpB" aria-label="B">${ds.map(x=>`<option value="${x.id}" ${db&&db.id===x.id?'selected':''}>${esc(x.name)}</option>`).join('')}</select></div>
 <div class="cmp2">${[da,db].map(x=>x?designCard(x,true):'').join('')}</div>`:`<div class="empty"><p>${_('احفظا تصميمين على الأقل من مصمم الذكاء لمقارنتهما هنا.','Save at least two designs from the AI designer to compare them here.')}</p><a class="btn" href="#designer">${_('افتحا المصمم','Open the designer')}</a></div>`}</section>`;
};
C.name=b=>{S.core.names[b.dataset.k]=b.value.trim().slice(0,30);commit('core');render()};
A.me=b=>{PREF.me=b.dataset.v;savePref();render()};
A.cf=b=>{CF=b.dataset.f;render()};
F.comment=f=>{const fd=Object.fromEntries(new FormData(f)),t=String(fd.t||'').trim();if(!t)return;S.comments.unshift({id:uid(),who:PREF.me,t:t.slice(0,400),ctx:fd.ctx,at:iso(new Date())});S.comments=S.comments.slice(0,80);commit('comments');render()};
A.cdel=b=>{S.comments=S.comments.filter(c=>c.id!==b.dataset.id);commit('comments');render()};
C.cmpA=b=>{PREF.cmpA=b.value;savePref();render()};C.cmpB=b=>{PREF.cmpB=b.value;savePref();render()};
function designCard(x,compact){
 const r={w:x.w,d:x.d,fc:x.floorColor||'#C9A878',wc:x.wall||'#EFE4CE',n:x.name,items:x.items||[]};
 const pieces=(x.items||[]).filter(i=>!isOpen(i.t)).length;
 return`<article class="dcard"><div class="plan-box">${planSVG(r)}</div><h3>${esc(x.name)}</h3><p class="mute small">${esc(x.rtype||'')} · ${esc(x.style||'')} · ${nf1(x.w)}×${nf1(x.d)} m · ${pieces} ${_('قطعة','pieces')}</p>
 <div class="swatches">${[x.wall,x.floorColor,...(x.palette||[])].filter(Boolean).map(c=>`<i style="background:${esc(c)}" title="${esc(c)}"></i>`).join('')}</div><p>${esc(x.idea||'')}</p><p class="mute small">${_('أرضية','Floor')}: ${_(FLOORS[x.floor]?FLOORS[x.floor][0]:'',FLOORS[x.floor]?FLOORS[x.floor][1]:'')}</p>
 ${compact?'':`<div class="cluster tight"><button class="btn sm" data-a="dsreuse" data-id="${x.id}">${_('طبّق في الاستوديو','Apply in studio')}</button><button class="btn line sm bad" data-a="dsdel" data-id="${x.id}">${_('حذف','Delete')}</button></div>`}</article>`;
}

/* ===== ASSISTANT ===== */
let CHAT=[],CTL=null,BUSY=false;
V.assistant=()=>`<section class="wrap page chat-page"><header class="page-head"><h1 class="disp">${_('مساعد مراسيم','Maraseem Assistant')}</h1><p class="mute">${_('يقرأ بيانات مشروعكما الفعلية: الميزانية والمهام والضيوف والغرف وقائمة المشتريات.','Reads your real project data: budget, tasks, guests, rooms and shopping list.')}</p></header>
 ${SMP?'':`<div class="note"><span><b>${_('وضع تجريبي.','Demo mode.')}</b> ${_('Claude غير مفعّل داخل هذه الصفحة، فالردود محلية مبسطة وتحسب من بياناتكما فقط.','Claude is not enabled in this page, so replies are simple local ones computed from your data only.')}</span></div>`}
 <div class="chips">${[_('هل ميزانيتنا كافية؟','Is our budget on track?'),_('ما أولوياتنا هذا الشهر؟','What are our priorities this month?'),_('اقترح كيف نوفّر في الميزانية','How can we save money?'),_('أضف مهمة: حجز الكوافير','Add a task: book hair and makeup')].map(q=>`<button class="chip-b" data-a="ask" data-q="${esc(q)}">${esc(q)}</button>`).join('')}</div>
 <div class="chat" id="chat" aria-live="polite">${chatHTML()}</div>
 <form class="chat-form" data-f="chat"><textarea name="q" rows="1" id="chatIn" placeholder="${_('اسألي أو اطلبي تعديلاً…','Ask or request a change…')}" aria-label="${_('رسالتك','Your message')}"></textarea><button class="btn gold" id="sendBtn">${_('إرسال','Send')}</button><button type="button" class="btn line" data-a="cstop" id="stopBtn" hidden>${_('إيقاف','Stop')}</button></form></section>`;
function chatHTML(){return CHAT.length?CHAT.map(m=>`<div class="msg ${m.r}"><div class="bub">${esc(m.t)||(m.r==='a'?_('جارٍ التفكير…','Thinking…'):'')}</div>${(m.log||[]).map(l=>`<div class="acts">✓ ${esc(l)}</div>`).join('')}</div>`).join(''):`<div class="empty"><p>${_('ابدآ بسؤال. يمكنني أيضاً إضافة مهمة أو تعديل ميزانية أو تسجيل مصروف عندما تطلبان.','Start with a question. I can also add a task, change a budget or record an expense when you ask.')}</p></div>`}
function demoReply(q){
 const plan=planAll(),spent=spentAll(),od=S.tasks.filter(t=>!t.done&&dueOf(t)&&daysTo(dueOf(t))<0);
 if(/ميزاني|budget|مصروف|spend/i.test(q))return _(`المخطط ${sar(plan)}، المصروف ${sar(spent)}، المتبقي ${sar(plan-spent)}. ${plan-spent<0?'أنتما تجاوزتما الميزانية.':'أنتما ضمن الميزانية.'}`,`Planned ${sar(plan)}, spent ${sar(spent)}, remaining ${sar(plan-spent)}. ${plan-spent<0?'You are over budget.':'You are within budget.'}`);
 if(/مهام|أولوي|task|priorit|month/i.test(q)){const n=S.tasks.filter(t=>!t.done).sort((a,b)=>(dueOf(a)||'9').localeCompare(dueOf(b)||'9')).slice(0,3).map(taskTitle).join('، ');return _(`المتأخر: ${od.length}. الأقرب موعداً: ${n||'لا شيء'}.`,`Overdue: ${od.length}. Next up: ${n||'nothing'}.`)}
 if(/ضيافة|قاعة|venue|cater|توفير|save/i.test(q)){const ov=CATS.filter(c=>spentBy(c)>(+S.core.plan[c]||0)).map(catName).join('، ');return _(`البنود المتجاوزة: ${ov||'لا شيء'}. الضيافة والقاعة أكبر بندين عادةً، فراجعا تكلفة الفرد وهامش الضيوف.`,`Over-plan categories: ${ov||'none'}. Venue and catering are usually the biggest lines, so review per-head cost and guest margin.`)}
 return _('في الوضع التجريبي أجيب عن الميزانية والمهام والقاعة والضيافة فقط.','In demo mode I can only answer about budget, tasks, venue and catering.');
}
A.ask=b=>{sendChat(b.dataset.q)};
A.cstop=()=>{CTL&&CTL.abort()};
F.chat=f=>{const q=new FormData(f).get('q').trim();if(q){sendChat(q);f.reset()}};
async function sendChat(q){
 if(BUSY)return;BUSY=true;CHAT.push({r:'u',t:q});const m={r:'a',t:'',log:[]};CHAT.push(m);const box=$('#chat');box.innerHTML=chatHTML();box.scrollTop=box.scrollHeight;
 const set=()=>{box.innerHTML=chatHTML();box.scrollTop=box.scrollHeight};
 if(!SMP){const r=parseQuick(q);if(r.props.length){QSTATE={open:true,text:q,props:r.props,answer:'',note:''};qsRender();m.t=_('فهمت التالي. راجعاه ثم احفظاه.','I understood this. Review it, then save.')}else if(r.answer)m.t=r.answer;else m.t=demoReply(q);BUSY=false;set();return}
 $('#sendBtn').disabled=true;$('#stopBtn').hidden=false;CTL=new AbortController();
 try{const turns=CHAT.filter(x=>x!==m&&x.t).map(x=>({role:x.r==='u'?'user':'assistant',content:x.t}));
  const res=await AI.chat(turns,({text})=>{m.t=text;const b=box.querySelector('.msg.a:last-child .bub');if(b)b.textContent=text;box.scrollTop=box.scrollHeight},CTL.signal,m.log);m.t=res.text}
 catch(e){if(e.text)m.t=e.text;else m.t='';if(e.code!=='cancelled')m.t=(m.t?m.t+'\n':'')+aiErr(e)}
 BUSY=false;set();const sb=$('#sendBtn'),st=$('#stopBtn');if(sb)sb.disabled=false;if(st)st.hidden=true;
 if(QPEND.length)qsOpenPending();if(m.log.length)render();
}
AFTER.assistant=()=>{const t=$('#chatIn');if(t)t.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();t.form.requestSubmit()}})};

/* ===== AI DESIGNER ===== */
const RT=[['living','غرفة معيشة','Living room'],['bedroom','غرفة نوم','Bedroom'],['kitchen','مطبخ','Kitchen'],['dining','غرفة طعام','Dining room'],['guest','غرفة ضيوف','Guest room'],['bathroom','حمام','Bathroom']];
const STY=[['modern','حديث','Modern'],['contemporary','معاصر','Contemporary'],['minimalist','بسيط','Minimalist'],['luxury','فاخر','Luxury'],['scandinavian','اسكندنافي','Scandinavian'],['classic','كلاسيكي','Classic'],['modern-arabic','عربي حديث','Modern Arabic'],['saudi','سعودي الطابع','Saudi-inspired']];
const COL=[['ivory','عاجي','Ivory','#F2E8D5'],['sand','رملي','Sand','#D9C3A0'],['gold','ذهبي شامبانيا','Champagne gold','#C9A25A'],['brown','بني غامق','Deep brown','#4A3020'],['olive','زيتي','Olive','#6F7550'],['navy','أزرق ليلي','Navy','#2F3E57'],['charcoal','رمادي فحمي','Charcoal','#3B3B3E'],['terra','تيراكوتا','Terracotta','#B5705A']];
const DS={type:'living',style:'modern',w:5,d:4,budget:15000,cols:[],colText:'',notes:'',count:2,photo:null,photoUrl:'',photoId:'',plan:null,planUrl:'',res:[],cmp:[],applied:{},busy:false,msg:''};
let DTIMER=null;
V.designer=()=>{
 const sw=COL.map(c=>`<button type="button" class="sw-b ${DS.cols.includes(c[0])?'on':''}" data-a="dscol" data-k="${c[0]}" aria-pressed="${DS.cols.includes(c[0])}" title="${_(c[1],c[2])}"><i style="background:${c[3]}"></i><span>${_(c[1],c[2])}</span></button>`).join('');
 const photoSrc=DS.photoUrl||(DS.photoId?'/_blob/'+DS.photoId:'');
 return`<section class="wrap page designer"><header class="page-head"><h1 class="disp">${_('مصمم الذكاء الاصطناعي','AI interior designer')}</h1>
 <p class="mute">${_('هذه تصورات مخططات يولّدها Claude وتُعرض كنماذج ثلاثية الأبعاد مبسطة قابلة للتعديل. ليست صوراً واقعية مولّدة، وليست أبعاداً دقيقة لمنتجات تجارية.','These are layout concepts generated by Claude and shown as simplified, editable 3D models. They are not generated photorealistic images and not exact commercial product dimensions.')}</p></header>
 ${SMP?'':`<div class="note"><span><b>${_('غير متاح هنا.','Not available here.')}</b> ${_('يحتاج المصمم تشغيل Claude داخل الصفحة (يظهر طلب الإذن عند أول استخدام). النموذج يعمل لكن التوليد معطّل.','The designer needs Claude enabled in this page (a permission prompt appears on first use). The form works but generation is disabled.')}</span></div>`}
 <div class="ds-grid"><form class="ds-form" data-f="dsgen" id="dsForm">
 <div class="fld"><label for="dsph">${_('صورة الغرفة (اختياري)','Room photo (optional)')}</label><input id="dsph" type="file" accept="image/*" data-c="dsfile" data-k="photo">${photoSrc?`<img class="prev" src="${photoSrc}" alt="${_('الصورة الأصلية','Original photo')}">`:''}${DS.photo&&!ASSETS?`<p class="mute small">${_('لن تُحفظ الصورة بعد إغلاق الصفحة إلا لمن لديه صلاحية التحرير.','The photo is not kept after closing the page unless you have edit access.')}</p>`:''}</div>
 <div class="fld"><label for="dspl">${_('مخطط الشقة (اختياري)','Floor plan (optional)')}</label><input id="dspl" type="file" accept="image/*" data-c="dsfile" data-k="plan">${DS.planUrl?`<img class="prev" src="${DS.planUrl}" alt="${_('المخطط','Plan')}"><button type="button" class="btn line sm" data-a="dsplan" ${SMP?'':'disabled'}>${_('حلّل المخطط وأنشئ الغرف','Read plan and create rooms')}</button>`:''}</div>
 <div class="fld"><label for="dstype">${_('نوع الغرفة','Room type')}</label><select id="dstype" data-c="ds" data-k="type">${RT.map(r=>`<option value="${r[0]}" ${DS.type===r[0]?'selected':''}>${_(r[1],r[2])}</option>`).join('')}</select></div>
 <div class="fld"><label>${_('الأبعاد (م)','Dimensions (m)')}</label><div class="inline"><input type="number" step=".1" min="1.8" max="15" value="${DS.w}" data-c="ds" data-k="w" aria-label="${_('العرض','Width')}" class="sm-in"><span>×</span><input type="number" step=".1" min="1.8" max="15" value="${DS.d}" data-c="ds" data-k="d" aria-label="${_('العمق','Depth')}" class="sm-in"></div></div>
 <div class="fld"><label for="dsst">${_('النمط','Style')}</label><select id="dsst" data-c="ds" data-k="style">${STY.map(r=>`<option value="${r[0]}" ${DS.style===r[0]?'selected':''}>${_(r[1],r[2])}</option>`).join('')}</select></div>
 <div class="fld"><label>${_('الألوان المفضلة','Preferred colours')}</label><div class="swatch-row">${sw}</div><input type="text" data-c="ds" data-k="colText" value="${esc(DS.colText)}" placeholder="${_('ألوان أخرى (اختياري)','Other colours (optional)')}" aria-label="${_('ألوان أخرى','Other colours')}"></div>
 <div class="fld"><label for="dsb">${_('ميزانية الأثاث (ر.س)','Furniture budget (SAR)')}</label><input id="dsb" type="number" min="500" step="500" value="${DS.budget}" data-c="ds" data-k="budget"></div>
 <div class="fld"><label for="dsn">${_('ملاحظات وتغييرات (أرضية، إضاءة، ديكور…)','Notes and changes (flooring, lighting, decor…)')}</label><textarea id="dsn" rows="2" data-c="ds" data-k="notes">${esc(DS.notes)}</textarea></div>
 <div class="fld"><label for="dsc">${_('عدد البدائل','Alternatives')}</label><select id="dsc" data-c="ds" data-k="count">${[1,2,3].map(n=>`<option value="${n}" ${DS.count===n?'selected':''}>${n}</option>`).join('')}</select></div>
 <p id="dsErr" class="err" role="alert"></p><div class="cluster"><button class="btn gold" id="dsGo" ${SMP&&!DS.busy?'':'disabled'}>${_('صمّم','Design')}</button><button type="button" class="btn line" data-a="dsstop" id="dsStop" ${DS.busy?'':'hidden'}>${_('إيقاف','Stop')}</button></div></form>
 <div class="ds-out"><p id="dsMsg" class="mute" role="status">${esc(DS.msg)}</p><div id="dsOut">${dsOut()}</div></div></div></section>`;
};
function dsOut(){
 const parts=[];
 if(DS.cmp.length===2){parts.push(`<div class="cmp2 sticky-cmp"><h3 class="grow-all">${_('مقارنة','Comparison')}</h3>${DS.cmp.map(i=>DS.res[i]).filter(Boolean).map(c=>designCard(toDesign(c),true)).join('')}</div>`)}
 DS.res.forEach((c,i)=>{
  const alloc=c.items.filter(it=>it.share>0).sort((a,b)=>b.share-a.share),ap=DS.applied[i],photo=DS.photoUrl||(DS.photoId?'/_blob/'+DS.photoId:'');
  parts.push(`<article class="concept"><div class="plan-box">${planSVG({w:DS.w,d:DS.d,fc:c.floorColor||'#C9A878',wc:c.wall||'#EFE4CE',n:c.name,items:c.items})}</div><div class="concept-body"><h3>${esc(c.name)||_('تصور','Concept')+' '+(i+1)}</h3><p>${esc(c.idea)}</p>
  <div class="swatches">${[c.wall,c.floorColor,...c.palette].filter(Boolean).map(x=>`<i style="background:${esc(x)}" title="${esc(x)}"></i>`).join('')}</div>
  ${alloc.length?`<h4>${_('تخصيص من ميزانيتك','Allocation of your budget')} <span class="chip">${_('تقدير توزيع لا أسعار','a split, not prices')}</span></h4><div class="list sm">${alloc.map(it=>`<div class="row"><span class="grow">${esc(cname(it.t))} <span class="mute small">${esc(it.note)}</span></span><b>${nf(it.share)}%</b><span class="mute">≈ ${sar(DS.budget*it.share/100)}</span></div>`).join('')}</div>`:''}
  ${c.tips.length?`<ul class="plain">${c.tips.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:''}
  <div class="cluster tight"><button class="btn sm" data-a="dsapply" data-i="${i}">${_('افتحه في الاستوديو 3D','Open in 3D studio')}</button><button class="btn line sm" data-a="dssave" data-i="${i}">${_('احفظه','Save')}</button><label class="chk small"><input type="checkbox" data-c="dscmp" data-i="${i}" ${DS.cmp.includes(i)?'checked':''}><span>${_('قارن','Compare')}</span></label></div>
  ${ap&&ap.snap&&photo?`<h4>${_('قبل وبعد','Before and after')}</h4><div class="cmp" style="--p:50%"><img class="b" src="${photo}" alt="${_('الصورة الأصلية','Original photo')}"><img class="a" src="${ap.snap}" alt="${_('تصور ثلاثي الأبعاد مبسط','Simplified 3D concept')}"><input type="range" min="0" max="100" value="50" data-i="cmpr" aria-label="${_('قبل وبعد','Before and after')}"><span class="lbl l">${_('الصورة الأصلية','Original photo')}</span><span class="lbl r">${_('تصور 3D مبسط','Simplified 3D concept')}</span></div><p class="mute small">${_('الجانب الأيمن تصور ثلاثي الأبعاد مبسط من الاستوديو وليس صورة مولّدة.','The right side is a simplified 3D concept from the studio, not a generated photo.')}</p>`:ap&&ap.snap?`<p class="mute small">${_('ارفعوا صورة الغرفة لتظهر المقارنة قبل وبعد.','Upload the room photo to see a before and after.')}</p>`:''}
  </div></article>`)});
 if(!DS.res.length&&!DS.busy)parts.push(`<div class="empty"><h3>${_('ابدآ بوصف الغرفة','Start by describing the room')}</h3><p>${_('اختاروا النوع والأبعاد والنمط، وارفعوا صورة إن أردتم، ثم اضغطوا «صمّم». ستظهر هنا حتى ثلاثة بدائل بمخططات حقيقية بالأبعاد.','Pick the type, size and style, add a photo if you like, then press Design. Up to three alternatives with real-scale layouts appear here.')}</p></div>`);
 if(S.designs.length)parts.push(`<h2>${_('تصاميمي المحفوظة','My saved designs')}</h2><div class="dgrid">${S.designs.map(x=>designCard(x,false)).join('')}</div>`);
 return parts.join('');
}
function toDesign(c){return{id:'tmp',name:c.name,w:DS.w,d:DS.d,wall:c.wall,floor:c.floor,floorColor:c.floorColor,palette:c.palette,items:c.items,idea:c.idea,rtype:rtLabel(),style:styLabel()}}
const rtLabel=()=>{const r=RT.find(x=>x[0]===DS.type);return _(r[1],r[2])},styLabel=()=>{const r=STY.find(x=>x[0]===DS.style);return _(r[1],r[2])};
C.ds=b=>{const k=b.dataset.k;if(['w','d'].includes(k))DS[k]=clamp(+b.value||4,1.8,15);else if(k==='budget')DS.budget=Math.max(500,+b.value||15000);else if(k==='count')DS.count=+b.value;else DS[k]=b.value};
A.dscol=b=>{const k=b.dataset.k;DS.cols=DS.cols.includes(k)?DS.cols.filter(x=>x!==k):[...DS.cols,k];b.classList.toggle('on');b.setAttribute('aria-pressed',DS.cols.includes(k))};
C.dsfile=async b=>{
 const f=b.files&&b.files[0];if(!f)return;const k=b.dataset.k,err=$('#dsErr');
 if(!/^image\/(jpeg|png|webp|gif)$/.test(f.type)){err.textContent=_('اختاروا صورة JPG أو PNG أو WebP.','Choose a JPG, PNG or WebP image.');b.value='';return}
 if(f.size>20e6){err.textContent=_('الصورة أكبر من 20 ميغابايت.','The image is larger than 20 MB.');b.value='';return}
 err.textContent='';
 if(k==='photo'){DS.photo=f;DS.photoUrl=URL.createObjectURL(f);DS.photoId='';if(ASSETS)ASSETS.upload(f).then(r=>{DS.photoId=r.id}).catch(()=>{})}else{DS.plan=f;DS.planUrl=URL.createObjectURL(f)}
 DS.msg='';const y=scrollY;render();scrollTo(0,y);
};
F.dsgen=async f=>{
 if(!SMP||DS.busy)return;const err=$('#dsErr');err.textContent='';
 if(!(DS.w>=1.8&&DS.d>=1.8)){err.textContent=_('أدخلوا أبعاداً صحيحة (1.8 م على الأقل).','Enter valid dimensions (at least 1.8 m).');return}
 if(!(DS.budget>=500)){err.textContent=_('أدخلوا ميزانية لا تقل عن 500 ريال.','Enter a budget of at least 500 SAR.');return}
 let photo=DS.photo;if(photo){try{const lim=await SMP.limits();if(!(lim&&lim.images)){photo=null;err.textContent=_('قراءة الصور غير متاحة هنا. سيُصمَّم بدونها.','Reading images is not available here. Designing without it.')}}catch(e){photo=null}}
 DS.busy=true;DS.res=[];DS.cmp=[];DS.applied={};const t0=Date.now();DS.msg=_('Claude يصمّم…','Claude is designing…');DTIMER=setInterval(()=>{const m=$('#dsMsg');if(m)m.textContent=_('Claude يصمّم… ','Claude is designing… ')+Math.round((Date.now()-t0)/1000)+_(' ث',' s')},1000);
 const g=$('#dsGo'),st=$('#dsStop');g.disabled=true;st.hidden=false;$('#dsOut').innerHTML='';
 const cols=[...DS.cols.map(k=>COL.find(c=>c[0]===k)[2]),DS.colText].filter(Boolean).join(', ');
 try{const r=await AI.concepts({type:RT.find(x=>x[0]===DS.type)[2],style:STY.find(x=>x[0]===DS.style)[2],w:DS.w,d:DS.d,budget:DS.budget,colors:cols,notes:DS.notes,count:DS.count,photo});
  if(!r.length)throw{code:'invalid_json'};DS.res=r;DS.msg=_('جاهز. افتحوا أي تصور في الاستوديو لتعديله.','Ready. Open any concept in the studio to edit it.')}
 catch(e){DS.msg=aiErr(e)}
 clearInterval(DTIMER);DS.busy=false;const m=$('#dsMsg');if(m)m.textContent=DS.msg;const g2=$('#dsGo'),s2=$('#dsStop');if(g2)g2.disabled=!SMP;if(s2)s2.hidden=true;const o=$('#dsOut');if(o)o.innerHTML=dsOut();
};
A.dsstop=()=>{toast(_('سيتوقف العرض عند وصول الرد.','The result will be ignored when it arrives.'))};
A.dsplan=async b=>{
 if(!SMP||!DS.plan)return;b.disabled=true;const m=$('#dsErr');m.textContent=_('Claude يقرأ المخطط…','Claude is reading the plan…');
 try{const lim=await SMP.limits();if(!(lim&&lim.images))throw{code:'images_unavailable'};const r=await AI.readPlan(DS.plan);if(!r.rooms.length)throw{code:'invalid_json'};
  r.rooms.forEach(x=>S.rooms.push(newRoom(x.name,Math.round(x.w*10)/10,Math.round(x.d*10)/10)));commit('rooms');
  m.textContent=_(`أُنشئت ${r.rooms.length} غرف من المخطط. الأبعاد تقديرية فراجعوها في الاستوديو. ${r.note}`,`Created ${r.rooms.length} rooms from the plan. Sizes are estimates, so check them in the studio. ${r.note}`)}
 catch(e){m.textContent=e.code==='images_unavailable'?_('قراءة الصور غير متاحة هنا.','Reading images is not available here.'):aiErr(e)}
 b.disabled=false;
};
function applyDesign(c,w,d,idx){
 const room=newRoom(c.name||_('غرفة مصممة','Designed room'),w,d,c.items.map(i=>Object.assign({},i,{id:uid()})));
 if(c.wall)room.wc=c.wall;if(c.floorColor)room.fc=c.floorColor;if(c.floor)room.ft=c.floor;S.rooms.push(room);commit('rooms');
 if(idx!=null)DS.applied[idx]={rid:room.id,snap:snapshotRoom(room)};
 Studio.focusRoom(room.id);go('studio');setTimeout(()=>{Studio.setView3D();Studio.refresh()},60);
}
A.dsapply=b=>{const i=+b.dataset.i,c=DS.res[i];if(c)applyDesign(c,DS.w,DS.d,i)};
A.dsreuse=b=>{const x=S.designs.find(d=>d.id===b.dataset.id);if(x)applyDesign(x,x.w,x.d,null)};
A.dssave=b=>{const i=+b.dataset.i,c=DS.res[i];if(!c)return;
 S.designs.unshift({id:uid(),name:c.name||_('تصور','Concept'),rtype:rtLabel(),style:styLabel(),w:DS.w,d:DS.d,wall:c.wall,floor:c.floor,floorColor:c.floorColor,palette:c.palette,items:c.items.map(({note,...r})=>Object.assign(r,{note})),idea:c.idea,tips:c.tips,budget:DS.budget,photoId:DS.photoId||'',at:iso(new Date())});
 S.designs=S.designs.slice(0,10);commit('designs');toast(_('تم الحفظ في تصاميمك','Saved to your designs'));const o=$('#dsOut');if(o)o.innerHTML=dsOut()};
A.dsdel=b=>{S.designs=S.designs.filter(x=>x.id!==b.dataset.id);commit('designs');const o=$('#dsOut');if(o)o.innerHTML=dsOut();else render()};
C.dscmp=b=>{const i=+b.dataset.i;if(b.checked){if(DS.cmp.length>=2)DS.cmp.shift();DS.cmp.push(i)}else DS.cmp=DS.cmp.filter(x=>x!==i);$('#dsOut').innerHTML=dsOut()};
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.i==='cmpr'){const c=t.closest('.cmp');if(c)c.style.setProperty('--p',t.value+'%')}});

/* ===== PREFS ===== */
let PEND=null;
V.prefs=()=>`<section class="wrap page narrow"><header class="page-head"><h1 class="disp">${_('الإعدادات','Settings')}</h1></header>
 <div class="fld"><label>${_('اللغة','Language')}</label><div class="seg"><button class="seg-b ${AR()?'on':''}" data-a="setlang" data-v="ar">العربية</button><button class="seg-b ${!AR()?'on':''}" data-a="setlang" data-v="en">English</button></div></div>
 <div class="fld"><label>${_('المظهر','Appearance')}</label><div class="seg">${[['auto',_('تلقائي','Auto')],['light',_('فاتح','Light')],['dark',_('داكن','Dark')]].map(x=>`<button class="seg-b ${PREF.theme===x[0]?'on':''}" data-a="settheme" data-v="${x[0]}">${x[1]}</button>`).join('')}</div></div>
 <h3>${_('المشروع','Project')}</h3><div class="cluster"><button class="btn line" data-a="pend" data-v="empty">${PEND==='empty'?_('تأكيد: ابدأ مشروعاً فارغاً','Confirm: start an empty project'):_('ابدأ مشروعاً فارغاً','Start an empty project')}</button><button class="btn line" data-a="pend" data-v="demo">${PEND==='demo'?_('تأكيد: استعد البيانات التجريبية','Confirm: restore sample data'):_('استعد البيانات التجريبية','Restore sample data')}</button>${PEND?`<button class="btn line" data-a="pend" data-v="">${_('تراجع','Cancel')}</button>`:''}</div>
 <p class="mute small">${_('كلا الإجراءين يستبدل بيانات المشروع كلها، بما فيها المشتركة مع الشريك.','Either action replaces all project data, including what is shared with your partner.')}</p>
 <h3>${_('حالة المنصة','Platform status')}</h3><div class="status-tbl">
 ${[[_('استوديو 3D: الغرف والأثاث والتحريك والتدوير والحجم والألوان والأرضيات والجولة','3D studio: rooms, furniture, move, rotate, resize, colours, floors, walkthrough'),1],[_('مصمم الذكاء: قراءة الصور والمخططات وتوليد بدائل (عبر Claude داخل الصفحة)','AI designer: reads photos and plans, generates alternatives (through Claude in this page)'),SMP?1:0],[_('الزواج: الجدول والضيوف والردود والطاولات والمهام','Wedding: timeline, guests, RSVPs, tables, tasks'),1],[_('الميزانية والمصروفات والتحليل','Budget, expenses and analysis'),1],[_('القاعة والضيافة والموردون وقوائم العروسين','Venue, catering, vendors and couple lists'),1],[_('مزامنة الزوجين ومساحة مشتركة','Couple sync and shared storage'),DB?1:0],[_('رفع الصور وحفظها','Photo upload and storage'),ASSETS?1:0]].map(x=>`<div class="row"><span class="dot ${x[1]?'on':''}"></span><span class="grow">${x[0]}</span><span class="${x[1]?'okc':'mute'}">${x[1]?_('يعمل','Working'):_('غير متاح الآن','Not available now')}</span></div>`).join('')}</div>
 <h3>${_('غير مبني','Not built')}</h3><ul class="plain"><li>${_('توليد صور واقعية للغرف (لا يوجد مولّد صور هنا)','Photorealistic room image generation (no image generator here)')}</li><li>${_('حجز القاعات والموردين عبر المنصة (تسجّلان ما أتممتماه بنفسيكما)','Booking venues and vendors through the platform (you record what you booked yourselves)')}</li><li>${_('الدفع والاشتراكات','Payments and subscriptions')}</li><li>${_('نظام حسابات خاص بمراسيم وقاعدة Supabase (الحسابات هنا عبر Claude)','A MARASEEM account system and Supabase (accounts here are through Claude)')}</li></ul></section>`;
A.setlang=b=>{PREF.lang=b.dataset.v;savePref();render()};
A.settheme=b=>{PREF.theme=b.dataset.v;savePref();render()};
A.pend=b=>{const v=b.dataset.v;
 if(v&&PEND!==v){PEND=v;render();return}
 if(v&&PEND===v){const d=DEF();
  if(v==='empty'){S.core=Object.assign(d.core,{demo:false,date:'',names:{a:'',b:''}});S.guests=[];S.expenses=[];S.tasks=[];S.vendors=[];S.venues=[];S.events=[];S.cater=d.cater;S.lists=d.lists;S.rooms=[newRoom(_('الغرفة الأولى','First room'),5,4)];S.versions=[];S.designs=[];S.comments=[];S.recs=null}
  else{DOM.forEach(k=>S[k]=d[k])}
  commit(...DOM);PEND=null;toast(_('تم','Done'));render();return}
 PEND=null;render()};
A.gear=()=>go('prefs');
