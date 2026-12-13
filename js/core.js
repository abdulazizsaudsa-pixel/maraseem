'use strict';
/* ===== helpers ===== */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const CID=uid();
let PREF={lang:'ar',theme:'auto',me:'a',wtab:'plan',mtab:'shop'};
try{Object.assign(PREF,JSON.parse(localStorage.getItem('mr-pref')||'{}'))}catch(e){}
const savePref=()=>{try{localStorage.setItem('mr-pref',JSON.stringify(PREF))}catch(e){}};
const AR=()=>PREF.lang==='ar';
const _=(a,e)=>AR()?a:e;

/* ===== dates & numbers ===== */
const DAY=864e5;
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const iso=d=>{const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4);return z.toISOString().slice(0,10)};
const parseD=s=>s?new Date(s+'T00:00:00'):null;
const addDays=(s,n)=>{const d=parseD(s);d.setDate(d.getDate()+n);return iso(d)};
const daysTo=s=>s?Math.round((parseD(s)-today())/DAY):null;
const loc=()=>AR()?'ar-SA-u-ca-gregory-nu-latn':'en-GB';
const fmtD=(s,o)=>s?new Intl.DateTimeFormat(loc(),o||{day:'numeric',month:'long',year:'numeric'}).format(parseD(s)):'';
const nf=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:0}).format(Math.round(+n||0));
const nf1=n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(+n||0);
const sar=n=>nf(n)+' '+_('ر.س','SAR');
const pct=(a,b)=>b>0?Math.round(a/b*100):0;

const TX={"مقبلات باردة وساخنة": "Hot and cold starters", "أطباق رئيسية": "Main dishes", "بوفيه الأرز واللحم": "Rice and meat buffet", "حلويات وكيك": "Sweets and cake", "عصائر ومشروبات": "Juices and drinks", "قهوة وشاي وتمور": "Coffee, tea and dates", "أواني وتقديم": "Serving ware", "طاقم خدمة وضيافة": "Service and hospitality staff", "ركن قهوة وشاي": "Coffee and tea corner", "ترتيب البوفيه": "Buffet setup", "فستان الزفاف وتعديلاته": "Wedding dress and alterations", "حذاء الزفاف": "Wedding shoes", "الإكسسوارات والمجوهرات": "Accessories and jewellery", "تجربة المكياج والتسريحة": "Makeup and hair trial", "العطور والبخور": "Perfume and incense", "فستان السهرة الثاني": "Second evening dress", "حقيبة الزفاف الصغيرة": "Small wedding bag", "ملابس شهر العسل": "Honeymoon clothes", "البشت أو البدلة": "Bisht or suit", "الشماغ والغترة": "Shemagh and ghutra", "حذاء رسمي": "Formal shoes", "العطر": "Perfume", "الساعة": "Watch", "حلاقة وتجهيز يوم الزفاف": "Haircut and grooming for the day"};
const tx=s=>AR()?s:(TX[s]||s);
/* ===== domain constants ===== */
const CATS=['venue','catering','photo','stage','beauty','invites','music','other'];
const CATN={venue:['القاعة','Venue'],catering:['الضيافة والتموين','Catering'],photo:['التصوير والتوثيق','Photography'],stage:['الكوشة والزهور','Stage and flowers'],beauty:['التجميل والملابس','Beauty and outfits'],invites:['الدعوات والهدايا','Invitations and gifts'],music:['الموسيقى والزفة','Music and entrance'],other:['أخرى وطوارئ','Other and reserve']};
const catName=k=>(CATN[k]||CATN.other)[AR()?0:1];
const SPLIT={venue:25,catering:25,photo:8,stage:10,beauty:12,invites:5,music:5,other:10};
const VCATS={venue:['القاعة','Venue'],photo:['التصوير','Photography'],video:['التصوير المرئي','Video'],catering:['الضيافة والتموين','Catering'],flowers:['الزهور والكوشة','Flowers and stage'],coordinator:['منسق الحفل','Coordinator'],beauty:['التجميل','Beauty'],dj:['دي جي','DJ'],band:['فرقة وزفة','Band and entrance'],invites:['الدعوات','Invitations'],decor:['الديكور والإضاءة','Decor and lighting'],other:['أخرى','Other']};
const VBUD={venue:'venue',photo:'photo',video:'photo',catering:'catering',flowers:'stage',coordinator:'stage',decor:'stage',beauty:'beauty',dj:'music',band:'music',invites:'invites',other:'other'};
const vcatName=k=>(VCATS[k]||VCATS.other)[AR()?0:1];
const VSTAT={lead:['مهتم','Lead'],contacted:['تم التواصل','Contacted'],agreed:['تم الاتفاق','Agreed'],booked:['محجوز','Booked'],done:['مكتمل','Completed']};
const GROUPS_G=['عائلة العروس|Bride family','عائلة العريس|Groom family','أصدقاء|Friends','زملاء|Colleagues','أخرى|Other'];
const gname=g=>{const p=String(g).split('|');return p.length>1?p[AR()?0:1]:g};
/* the journey: six stages measured in days before the wedding */
const STAGES=[
 {k:'start',ar:'الملكة والبداية',en:'The start',from:-99999,to:-241,da:'الميزانية والتاريخ والقائمة المبدئية',de:'Budget, date and first guest list'},
 {k:'book',ar:'القاعة والخدمات الأساسية',en:'Big bookings',from:-240,to:-151,da:'القاعة والمصور والضيافة والمنسق',de:'Venue, photographer, catering, coordinator'},
 {k:'detail',ar:'الفستان والتفاصيل',en:'The details',from:-150,to:-61,da:'الدعوات والكوشة وتجهيزات العروسين',de:'Invitations, stage and the couple lists'},
 {k:'final',ar:'الدعوات واللمسات الأخيرة',en:'Final touches',from:-60,to:-8,da:'الدعوات والردود والطاولات والدفعات',de:'Invites, RSVPs, seating and payments'},
 {k:'week',ar:'الأسبوع الأخير',en:'The last week',from:-7,to:-1,da:'تسليم القوائم وتأكيد كل مورد',de:'Hand over lists and confirm every vendor'},
 {k:'night',ar:'يوم الفرح',en:'The wedding night',from:0,to:99999,da:'الحفل كما خططتما له',de:'The celebration you planned'}];
const stageName=s=>AR()?s.ar:s.en;
const TASK_SEED=[
 [-300,'high','budget','ab','تحديد الميزانية الإجمالية وتوزيعها','Set the total budget and split it'],
 [-290,'high','guests','ab','تحديد تاريخ الزفاف وعدد الضيوف التقريبي','Fix the date and an approximate guest count'],
 [-280,'high','venue','ab','زيارة القاعات ومقارنة العروض','Visit venues and compare offers'],
 [-262,'mid','guests','ab','وضع قائمة الضيوف المبدئية','Draft the first guest list'],
 [-250,'mid','','ab','الاتفاق على أسلوب الحفل مع الأهل','Agree the style of the event with both families'],
 [-230,'high','venue','ab','حجز القاعة ودفع العربون','Book the venue and pay the deposit'],
 [-220,'high','vendors','b','اختيار المصور وحجزه','Choose and book the photographer'],
 [-200,'high','catering','ab','اختيار الضيافة والتموين','Choose the catering'],
 [-190,'mid','vendors','ab','اختيار منسق الحفل','Choose the event coordinator'],
 [-180,'mid','lists','a','اختيار فستان الزفاف','Choose the wedding dress'],
 [-178,'mid','lists','b','اختيار البشت أو البدلة','Choose the bisht or suit'],
 [-170,'mid','vendors','a','حجز التجميل والتسريحة','Book hair and makeup'],
 [-160,'mid','vendors','ab','حجز الزفة والفرقة أو الدي جي','Book the entrance, band or DJ'],
 [-140,'mid','','ab','تصميم بطاقات الدعوة','Design the invitation cards'],
 [-120,'mid','vendors','a','اختيار الكوشة والزهور','Choose the stage and flowers'],
 [-110,'low','','ab','اختيار هدايا وتوزيعات الضيوف','Choose guest gifts and favours'],
 [-100,'mid','vendors','a','تجربة المكياج والتسريحة','Makeup and hair trial'],
 [-90,'high','lists','a','تجهيز مستلزمات العروس','Prepare the bride list'],
 [-85,'mid','lists','b','تجهيز مستلزمات العريس','Prepare the groom list'],
 [-75,'mid','guests','ab','تصميم القاعة وقائمة المقاعد','Plan the hall layout and seating'],
 [-70,'mid','catering','ab','اعتماد قائمة الطعام النهائية','Approve the final menu'],
 [-60,'high','guests','ab','إرسال الدعوات','Send the invitations'],
 [-50,'mid','guests','ab','متابعة الردود وتأكيد الحضور','Follow up on RSVPs'],
 [-40,'high','guests','ab','توزيع الضيوف على الطاولات','Seat guests at tables'],
 [-30,'high','lists','ab','البروفة النهائية للفستان والبدلة','Final outfit fittings'],
 [-28,'mid','vendors','ab','تأكيد الموردين وإرسال برنامج الحفل','Confirm vendors and share the programme'],
 [-21,'high','vendors','ab','دفع الدفعات المتبقية للموردين','Pay remaining vendor balances'],
 [-14,'mid','venue','ab','تأكيد العدد النهائي مع القاعة والضيافة','Give the venue and caterer the final count'],
 [-10,'mid','','ab','ترتيب النقل والمواقف وأدوار الأهل','Arrange transport, parking and family roles'],
 [-7,'high','guests','ab','تسليم قائمة الطاولات وبرنامج الحفل للقاعة','Hand the seating list and programme to the venue'],
 [-5,'mid','lists','ab','تجهيز حقيبة شهر العسل','Pack the honeymoon bag'],
 [-3,'high','vendors','ab','تأكيد المواعيد النهائية مع كل مورد','Reconfirm times with every vendor'],
 [-1,'high','','ab','راحة العروس وتجهيز كل شيء ليوم الزفاف','Rest, and have everything ready for the day'],
 [0,'high','','ab','ليلة الزفاف: وصول المصور والمنسق وبدء الحفل','Wedding night: photographer and coordinator arrive, the celebration begins'],
 [2,'low','vendors','ab','شكر الضيوف والموردين','Thank guests and vendors']
];
function demoTasks(){return TASK_SEED.map((s,i)=>({id:'t'+i,g:'w',off:s[0],pr:s[1],area:s[2],who:s[3],t:{ar:s[4],en:s[5]},done:false,due:''}))}
function demoGuests(){const n=[['أم عبدالله','عائلة العروس|Bride family',4,'yes'],['خالد وأسرته','عائلة العريس|Groom family',5,'yes'],['فهد','أصدقاء|Friends',2,'wait'],['سارة','أصدقاء|Friends',2,'wait'],['عمي ناصر','عائلة العريس|Groom family',6,'yes'],['زملاء العمل','زملاء|Colleagues',8,'wait'],['جدتي','عائلة العروس|Bride family',3,'yes'],['ريم وأسرتها','أصدقاء|Friends',4,'no']];return n.map((g,i)=>({id:'g'+i,name:g[0],grp:g[1],n:g[2],rsvp:g[3],table:g[3]==='yes'?(i%3)+1:0}))}
function demoExpenses(){return[{id:'e1',t:'عربون القاعة',a:12000,c:'venue',d:'2026-10-20',by:'a'},{id:'e2',t:'حجز المصور',a:3500,c:'photo',d:'2026-11-02',by:'b'},{id:'e3',t:'عربون الضيافة',a:8000,c:'catering',d:'2026-11-18',by:'a'},{id:'e4',t:'دفعة الكوشة',a:4000,c:'stage',d:'2026-12-01',by:'b'}]}
function demoVenues(){return[{id:'v1',name:'قاعة المثال الأولى',city:'',cap:400,price:36000,status:'booked',visit:'2026-10-12',hold:'',deposit:12000,phone:'',note:'مثال توضيحي. استبدلاه بقاعتكما.'},{id:'v2',name:'قاعة المثال الثانية',city:'',cap:250,price:28000,status:'visit',visit:'2026-12-20',hold:'2026-12-27',deposit:0,phone:'',note:''},{id:'v3',name:'قاعة المثال الثالثة',city:'',cap:600,price:52000,status:'lead',visit:'',hold:'',deposit:0,phone:'',note:''}]}
function demoCater(){return{basis:'est',manual:120,pp:0,buffer:10,notes:'',items:[['starter','مقبلات باردة وساخنة',0],['main','أطباق رئيسية',0],['main','بوفيه الأرز واللحم',0],['dessert','حلويات وكيك',0],['drinks','عصائر ومشروبات',0],['coffee','قهوة وشاي وتمور',0]].map((x,i)=>({id:'c'+i,k:x[0],n:x[1],pp:x[2],done:false})),services:[['أواني وتقديم',0],['طاقم خدمة وضيافة',0],['ركن قهوة وشاي',0],['ترتيب البوفيه',0]].map((x,i)=>({id:'s'+i,n:x[0],cost:x[1],done:false}))}}
function demoLists(){const mk=(a,p)=>a.map((t,i)=>({id:p+i,t,done:false,cost:0,note:''}));return{bride:mk(['فستان الزفاف وتعديلاته','حذاء الزفاف','الإكسسوارات والمجوهرات','تجربة المكياج والتسريحة','العطور والبخور','فستان السهرة الثاني','حقيبة الزفاف الصغيرة','ملابس شهر العسل'],'b'),groom:mk(['البشت أو البدلة','الشماغ والغترة','حذاء رسمي','العطر','الساعة','حلاقة وتجهيز يوم الزفاف','ملابس شهر العسل'],'g')}}
function demoRooms(){
 const it=(t,x,z,r,o={})=>Object.assign({id:uid(),t,x,z,r,l:CAT[t].l,e:CAT[t].e,h:CAT[t].h,c:CAT[t].c},o);
 return[
 {id:'r1',n:'غرفة المعيشة',w:5.6,d:4.4,h:2.8,ox:0,oz:0,wc:'#EFE4CE',fc:'#C9A878',ft:'wood',items:[
  it('rug',2.9,2.5,0,{l:3,e:2.1,c:'#B9A07A'}),it('sofa',2.9,3.75,Math.PI,{l:2.6,c:'#8F7A5C'}),it('coffee',2.9,2.5,0,{c:'#5A3D2A'}),it('tvunit',2.9,.35,0,{l:2.2}),
  it('armchair',1,2.2,-Math.PI/2,{c:'#B79A72'}),it('lamp',.5,3.9,0),it('plant',5.1,.6,0),it('painting',5.55,2.2,-Math.PI/2*-1,{l:1.2,h:.8,c:'#B08D57'}),
  it('door',.05,3.2,-Math.PI/2),it('window',5.55,2.2,Math.PI/2,{l:1.8,h:1.4,y:.9}),it('window',2.8,.05,0,{y:.9,l:1.6}),it('curtain',2.8,.14,0,{l:2.2,h:2.5,c:'#E3D6BD'})]},
 {id:'r2',n:'غرفة النوم',w:4.2,d:3.8,h:2.8,ox:5.6,oz:0,wc:'#E8DCC6',fc:'#BFA27A',ft:'wood',items:[
  it('rug',2.1,2.2,0,{l:2.6,e:2,c:'#CDB894'}),it('bed',2.1,1.2,0,{l:1.8,e:2.1,c:'#EADFCB'}),it('wardrobe',3.4,3.5,Math.PI,{l:1.7}),it('lamp',.45,.5,0),it('lamp',3.75,.5,0),
  it('door',.05,3.1,-Math.PI/2),it('window',4.15,1.2,Math.PI/2,{l:1.4,y:.9})]}];
}
function DEF(){return{core:{names:{a:'',b:''},date:'',guestsEst:150,plan:{venue:37500,catering:37500,photo:12000,stage:15000,beauty:18000,invites:7500,music:7500,other:15000},tables:15,seat:10,demo:false,auto:true,skip:false},
 guests:[],expenses:[],tasks:demoTasks(),vendors:[],rooms:demoRooms(),versions:[],designs:[],comments:[],recs:null,venues:[],cater:demoCater(),lists:demoLists(),events:[]}}
const DOM=['core','guests','expenses','tasks','vendors','rooms','versions','designs','comments','recs','venues','cater','lists','events'];
let S=null;
function normalize(){
 const d=DEF();
 if(S.core&&S.core.demo){const keepRooms=S.rooms;S=d;S.rooms=keepRooms&&keepRooms.length?keepRooms:S.rooms}
 DOM.forEach(k=>{if(S[k]===undefined)S[k]=d[k]});
 const old=S.core&&S.core.plan&&('furniture' in S.core.plan||'wedding' in S.core.plan);
 S.core=Object.assign({},d.core,S.core||{});S.core.names=Object.assign({a:'',b:''},S.core.names);S.core.plan=old?Object.assign({},d.core.plan):Object.assign({},d.core.plan,S.core.plan);delete S.core.venue;
 ['list','fav','prep'].forEach(k=>{delete S[k]});
 S.expenses.forEach(e=>{if(!CATS.includes(e.c))e.c='other'});
 S.tasks=S.tasks.filter(t=>t.g!=='m');S.tasks.forEach(t=>{if(!t.pr)t.pr='mid';if(t.area===undefined)t.area='';if(!t.g)t.g='w'});
 S.vendors.forEach(v=>{if(!v.pays)v.pays=[];if(!VCATS[v.cat])v.cat='other'});
 S.cater=Object.assign({},d.cater,S.cater);S.lists=Object.assign({},d.lists,S.lists);
 S.rooms.forEach(r=>{r.items=r.items||[];r.h=r.h||2.8;r.ft=r.ft||'wood';r.ox=r.ox||0;r.oz=r.oz||0;r.items.forEach(i=>{if(!i.id)i.id=uid()})});
}
try{S=JSON.parse(localStorage.getItem('mr-state')||'null')}catch(e){S=null}
/* CAT is declared in models.js, which loads before first use of DEF */

/* ===== sync: shared db when available, localStorage always ===== */
const CL=typeof claude!=='undefined'?claude:null;
const useCap=async n=>{try{return CL?await CL.use(n):null}catch(e){return null}};
let DB=null,SMP=null,ASSETS=null,ROOM=null,BADGE='local',dirty=new Set(),lastJson={},saveTimer=null,chain=Promise.resolve(),firstSnap=false;
function setBadge(s){BADGE=s;const b=$('#sync');if(!b)return;const m={local:[_('محفوظ على هذا الجهاز','Saved on this device'),'warn'],saving:[_('جارٍ الحفظ…','Saving…'),'busy'],synced:[_('محفوظ ومشترك','Saved and shared'),'ok'],error:[_('تعذّرت المزامنة. بياناتك محفوظة هنا.','Sync failed. Your data is saved here.'),'bad'],wait:[_('جارٍ الاتصال بالمزامنة…','Connecting to sync…'),'busy']}[s];b.textContent=m[0];b.dataset.s=m[1]}
function snapLocal(){try{localStorage.setItem('mr-state',JSON.stringify(S))}catch(e){}}
function commit(...ds){ds.forEach(d=>dirty.add(d));snapLocal();setBadge(DB?'saving':'local');clearTimeout(saveTimer);saveTimer=setTimeout(flush,600)}
function flush(){
 if(!DB){dirty.clear();return}
 const ds=[...dirty];dirty.clear();
 chain=chain.then(async()=>{let bad=false;
  for(const d of ds){const j=JSON.stringify(S[d]??null);if(j===lastJson[d])continue;
   try{await DB.doc('p/'+d).set({d:S[d]??null,cid:CID,at:Date.now()});lastJson[d]=j}catch(e){bad=true;if(e&&e.code==='quota_exceeded')toast(_('امتلأت مساحة التخزين المشتركة.','Shared storage is full.'));else if(e&&e.code==='invalid_argument')toast(_('ليست لديك صلاحية التعديل. اطلب صلاحية مساهم.','You cannot edit. Ask for Contributor access.'))}}
  setBadge(bad?'error':'synced')});
}
function subscribe(){
 setBadge('wait');
 const t=setTimeout(()=>{if(!firstSnap)setBadge('error')},10000);
 DB.collection('p').onSnapshot(snap=>{
  let changed=false;
  snap.docChanges().forEach(ch=>{
   if(ch.type==='removed')return;const id=ch.doc.id;if(!DOM.includes(id)||ch.doc.metadata.hasPendingWrites)return;
   const v=ch.doc.data();if(!v)return;const j=JSON.stringify(v.d??null);if(j===lastJson[id]){return}
   if(dirty.has(id))return;
   S[id]=v.d;lastJson[id]=j;changed=true});
  if(!snap.metadata.fromCache&&!firstSnap){firstSnap=true;clearTimeout(t);if(!dirty.size)setBadge('synced')}
  if(changed){normalize();snapLocal();softRender()}
 },e=>{clearTimeout(t);setBadge('error')});
}
function softRender(){
 const a=document.activeElement;
 if(a&&/INPUT|TEXTAREA|SELECT/.test(a.tagName)&&a.closest('#view,#studioRoot')){setTimeout(softRender,900);return}
 render();
}

/* ===== toast / errors ===== */
let toastT;
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>t.hidden=true,2600)}
function aiErr(e){
 const c=e&&e.code;
 const m={not_granted:_('لم تسمح بتشغيل Claude لهذه الصفحة. يمكنك تغيير ذلك من أذونات الصفحة.','You have not allowed this page to use Claude. You can change this in the page permissions.'),
  sampling_disabled:_('Claude غير متاح لهذا الحساب.','Claude is not available for this account.'),
  rate_limited:_('طلبات كثيرة أو وصلت إلى حد استخدامك. انتظر قليلاً ثم حاول.','Too many requests or you reached your usage limit. Wait a moment and try again.'),
  session_expired:_('انتهت الجلسة. أعد تحميل الصفحة وسجّل الدخول.','Session expired. Reload and sign in.'),
  invalid_json:_('لم يصل ردّ منظّم. اضغط مرة أخرى.','The reply was not structured. Try again.'),
  image_rejected:_('الصورة غير مقبولة. جرّب صورة JPG أو PNG أصغر.','Image rejected. Try a smaller JPG or PNG.'),
  prompt_too_large:_('الطلب كبير جداً.','The request is too large.'),
  refused:_('تعذّر على Claude تنفيذ هذا الطلب. غيّر الصياغة.','Claude could not do this request. Rephrase it.'),
  cancelled:''}[c];
 return m===undefined?_('تعذّر إكمال الطلب. حاول مرة أخرى.','The request failed. Try again.'):m;
}
const lastOf=a=>a[a.length-1];
function dueOf(t){return t.due||(S.core.date&&t.off!=null?addDays(S.core.date,t.off):'')}
function taskTitle(t){return typeof t.t==='string'?t.t:(t.t&&t.t[AR()?'ar':'en'])||''}
function spentBy(c){return S.expenses.filter(e=>e.c===c).reduce((a,e)=>a+(+e.a||0),0)}
const spentAll=()=>S.expenses.reduce((a,e)=>a+(+e.a||0),0);
const planAll=()=>CATS.reduce((a,c)=>a+(+S.core.plan[c]||0),0);
function whoName(k){const n=S.core.names;return k==='a'?(n.a||_('العروس','Bride')):k==='b'?(n.b||_('العريس','Groom')):_('كلاكما','Both')}
function progress(g){const a=S.tasks.filter(t=>!g||t.g===g);return a.length?Math.round(a.filter(t=>t.done).length/a.length*100):0}
