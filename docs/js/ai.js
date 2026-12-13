'use strict';
/* Every call here runs through the page's `sample` capability: it uses the viewer's own Claude, with their consent.
   Claude returns structured layouts and text. It does not generate photorealistic images. */
const AI=(()=>{
 const CATLIST=Object.keys(CAT).map(t=>`${t}(${CAT[t].l}x${CAT[t].e}x${CAT[t].h}m)`).join(', ');
 const langNote=()=>AR()?'Write all human-readable text fields in Arabic.':'Write all human-readable text fields in English.';
 const SCHEMA=`{"name":"short concept name","idea":"1-2 sentences on why this works for the room","wall":"#hex","floor":"wood|marble|tile|concrete|carpet","floorColor":"#hex","palette":["#hex","#hex","#hex","#hex"],"items":[{"type":"<catalog type>","x":meters from room left edge,"z":meters from room top edge,"rot":0|90|180|270,"l":width m,"e":depth m,"h":height m,"color":"#hex","share":percent of furniture budget (0 for door/window/curtain),"note":"max 6 words"}],"tips":["short tip","short tip"]}`;
 const RULES=`Rules: x and z are the item centre in a top-down plan, x to the right, z downwards, inside the room. Item "l" runs along x and "e" along z when rot is 0 or 180; they swap places when rot is 90 or 270. The rotation sets which wall the item's back is against: rot 0 = back against the top wall (z=0), rot 180 = back against the bottom wall, rot 270 = back against the left wall (x=0), rot 90 = back against the right wall. Choose rot so every item faces into the room. Keep 0.8 m walkways, no overlaps, nothing outside the room. Include exactly one door and at least one window, each placed on a wall edge (x or z equal to the wall position, same rot rule). Sum of "share" must be at most 100. Use only these types with realistic sizes: ${CATLIST}.`;
 function call(prompt,opt){if(!SMP)return Promise.reject({code:'not_granted'});return SMP.json(prompt,Object.assign({modelTier:'default'},opt||{}))}
 const rotOf=it=>Math.round((it.r||0)*180/Math.PI/90)*90%360;
 function roomBrief(r){return JSON.stringify({width:r.w,depth:r.d,wall:r.wc,floor:r.ft,floorColor:r.fc,items:r.items.map(i=>({type:i.t,x:+i.x.toFixed(2),z:+i.z.toFixed(2),rot:(rotOf(i)+360)%360,l:+i.l.toFixed(2),e:+i.e.toFixed(2),h:+i.h.toFixed(2),color:i.c}))})}
 function finish(L,r){
  const floor=FLOORS[L.floor]?L.floor:r.ft||'wood';
  return{name:String(L.name||'').slice(0,50),idea:String(L.idea||'').slice(0,400),wall:hex(L.wall),floor,floorColor:hex(L.floorColor),palette:(L.palette||[]).map(hex).filter(Boolean).slice(0,5),tips:(L.tips||[]).map(s=>String(s).slice(0,160)).slice(0,3),summary:String(L.summary||'').slice(0,240),items:normItems(L.items,r)};
 }
 /* concepts from a brief, optionally reading a photo of the room */
 async function concepts(b){
  const r={w:b.w,d:b.d,items:[]};
  const photo=b.photo?`The first attached image is a photo of the real room. Before designing, look at it: existing wall colour, floor, windows, light and furniture, and respect real constraints. Mention what you saw in each "idea".`:'No photo was provided.';
  const p=`You are an interior designer for homes in Saudi Arabia. ${photo}
Room type: ${b.type}. Size: ${b.w} m wide by ${b.d} m deep. Style: ${b.style}. Preferred colours: ${b.colors||'open'}. Furniture budget: ${b.budget} SAR. Notes: ${b.notes||'none'}.
Create ${b.count} clearly different layout concepts. Reply with only a JSON array of ${b.count} objects of this shape:
${SCHEMA}
${RULES}
${langNote()} Do not invent prices; use "share" only.`;
  const arr=await call(p,{images:b.photo?[b.photo]:undefined});
  const list=Array.isArray(arr)?arr:(arr&&arr.concepts)||[];
  return list.slice(0,b.count).map(L=>finish(L,r)).filter(c=>c.items.length);
 }
 async function refineRoom(r,instruction){
  const p=`You edit a room layout for a home design tool. Current room (plan coordinates in metres, rotation in degrees): ${roomBrief(r)}
Instruction from the user: "${instruction}"
Apply the instruction: you may change wall colour, floor type, floor colour, furniture, lighting (lamps), rugs, curtains, paintings and plants. Keep everything the user did not mention. Reply with only a JSON object: {"summary":"one sentence of what you changed","wall":"#hex","floor":"wood|marble|tile|concrete|carpet","floorColor":"#hex","items":[{"type":"","x":0,"z":0,"rot":0,"l":0,"e":0,"h":0,"color":"#hex"}]} listing ALL items of the final room.
${RULES} ${langNote()}`;
  const L=await call(p,{modelTier:'default'});
  const f=finish(L,r);return{summary:f.summary,wall:f.wall,floor:f.floor,floorColor:f.floorColor,items:f.items};
 }
 async function readPlan(img){
  const p=`The attached image is an apartment floor plan. List the rooms you can identify with their approximate size in metres. If dimensions are written on the plan, use them; otherwise estimate from proportions and a typical door width of 0.9 m. Reply with only a JSON object: {"rooms":[{"name":"","type":"living|bedroom|kitchen|dining|guest|bathroom|other","width":0,"depth":0}],"note":"one sentence about confidence"}. At most 10 rooms. ${langNote()}`;
  const o=await call(p,{images:[img]});
  return{note:String(o.note||''),rooms:(o.rooms||[]).slice(0,10).map(x=>({name:String(x.name||'').slice(0,40)||_('غرفة','Room'),w:clamp(+x.width||4,1.8,15),d:clamp(+x.depth||3.5,1.8,15)}))};
 }
 async function weddingPlan(b){
  const p=`You are a wedding planner for couples in Saudi Arabia. Inputs: total wedding budget ${b.budget} SAR; about ${b.guests} guests; city ${b.city||'not given'}; months until the wedding ${b.months}; style and priorities: ${b.style||'not given'}.
Reply with only a JSON object: {"summary":"2 sentences","split":{"venue":percent,"catering":percent,"photo":percent,"stage":percent,"beauty":percent,"invites":percent,"music":percent,"other":percent},"tasks":[{"title":"","monthsBefore":number,"who":"a|b|ab","priority":"high|mid|low"}],"tips":[{"area":"","tip":""}]}. The categories are: venue, catering, photography and video, stage and flowers, beauty and outfits, invitations and gifts, music and entrance, other and reserve. The split must sum to 100. Give 8 to 12 tasks that fit the time left (monthsBefore can be 0 to ${Math.max(1,b.months)}). Give 4 tips. Do not invent vendor names or prices. ${langNote()}`;
  const o=await call(p);const s=o.split||{};let tot=0;CATS.forEach(c=>tot+=+s[c]||0);
  if(!(tot>50&&tot<150))throw{code:'invalid_json'};
  return{summary:String(o.summary||''),split:Object.fromEntries(CATS.map(c=>[c,(+s[c]||0)/tot*100])),tasks:(o.tasks||[]).slice(0,14).map(t=>({title:String(t.title||'').slice(0,90),m:clamp(+t.monthsBefore||0,0,24),who:['a','b','ab'].includes(t.who)?t.who:'ab',pr:['high','mid','low'].includes(t.priority)?t.priority:'mid'})).filter(t=>t.title),tips:(o.tips||[]).slice(0,5).map(t=>({area:String(t.area||'').slice(0,40),tip:String(t.tip||'').slice(0,200)}))};
 }
 function projectBrief(){
  const spent={},plan=S.core.plan;CATS.forEach(c=>spent[c]=spentBy(c));
  const open=S.tasks.filter(t=>!t.done).map(t=>({title:taskTitle(t),due:dueOf(t),priority:t.pr,area:t.area})).sort((a,b)=>(a.due||'9').localeCompare(b.due||'9')).slice(0,20);
  const g=S.guests;
  return{today:iso(new Date()),weddingDate:S.core.date,daysLeft:daysTo(S.core.date),budgetPlanSAR:plan,spentSAR:spent,totalPlanned:planAll(),totalSpent:spentAll(),openTasks:open,tasksDone:S.tasks.filter(t=>t.done).length,tasksTotal:S.tasks.length,
   guests:{invitedPeople:g.reduce((a,x)=>a+x.n,0),confirmed:g.filter(x=>x.rsvp==='yes').reduce((a,x)=>a+x.n,0),declined:g.filter(x=>x.rsvp==='no').reduce((a,x)=>a+x.n,0),waiting:g.filter(x=>x.rsvp==='wait').reduce((a,x)=>a+x.n,0),unseated:g.filter(x=>x.rsvp==='yes'&&!x.table).length},
   expectedGuests:S.core.guestsEst,venues:S.venues.map(v=>({name:v.name,capacity:v.cap,priceSAR:v.price,status:v.status,visit:v.visit,depositSAR:v.deposit})),catering:{perHeadSAR:S.cater.pp,bufferPercent:S.cater.buffer,menuItems:S.cater.items.length},coupleLists:{bride:S.lists.bride.filter(x=>x.done).length+'/'+S.lists.bride.length,groom:S.lists.groom.filter(x=>x.done).length+'/'+S.lists.groom.length},stage:(typeof stageOfNow==='function'?stageOfNow():''),vendors:S.vendors.map(v=>({name:v.name,cat:v.cat,status:v.status,quote:v.quote,paid:v.paid})),designs:S.designs.length};
 }
 async function recommendations(){
  const p=`You advise a couple planning their wedding in Saudi Arabia. Here is their real project data: ${JSON.stringify(projectBrief())}
Reply with only a JSON array of 4 objects: {"title":"short action","why":"one sentence grounded in their numbers","to":"journey|timeline|budget|venue|catering|lists|guests|vendors|couple"}. Be specific: refer to their actual overdue tasks, budget gaps, unseated guests or empty rooms. ${langNote()}`;
  const a=await call(p,{modelTier:'quick'});
  return(Array.isArray(a)?a:[]).slice(0,4).map(x=>({title:String(x.title||'').slice(0,90),why:String(x.why||'').slice(0,220),to:['journey','timeline','budget','venue','catering','lists','guests','vendors','couple'].includes(x.to)?x.to:'dashboard'})).filter(x=>x.title);
 }
 function budgetAnalysis(onText,signal){
  const p=`Analyse this couple's budget and give practical advice to stay within it. Data: ${JSON.stringify(projectBrief())}
Write 5 to 7 short bullet lines (start each with "- "). Mention which categories are over or under, what to prioritise first, and one saving idea per weak category. Use their numbers. Do not invent prices. ${langNote()}`;
  return SMP(p,{onText,signal,cache:false});
 }
 /* assistant with tools that read and update the project */
 const ASSISTANT_RULES=()=>`You are "${AR()?'مساعد مراسيم':'Maraseem Assistant'}", the planning assistant inside MARASEEM, a Saudi wedding planning app. Use the tools to read the couple's real project data before answering anything about their budget, tasks, venue, catering, guests or vendors. Be concise and practical. Never invent prices, vendors or availability. Only call add_task, set_budget or add_expense when the user asks for that change. set_budget and add_expense never save by themselves: the person reviews and confirms them, so say you proposed them. Understand Saudi dialect, for example "حجزت القاعة بـ 30 ألف" means a venue booked at 30000 SAR. ${AR()?'Reply in Arabic.':'Reply in English.'}`;
 function tools(log){
  return[
   {name:'get_project',description:'Returns the couple\'s current project as JSON: wedding date, budget plan and spending by category, open tasks with due dates, guest RSVP counts, venues, catering, bride and groom lists, vendors.',execute:()=>projectBrief()},
   {name:'add_task',description:'Adds a task to the couple\'s task list.',inputSchema:{type:'object',properties:{title:{type:'string'},due:{type:'string',description:'YYYY-MM-DD, optional'},priority:{type:'string',enum:['high','mid','low']},who:{type:'string',enum:['a','b','ab']}},required:['title']},
    execute:i=>{const t={id:uid(),g:'w',pr:['high','mid','low'].includes(i.priority)?i.priority:'mid',area:'',t:String(i.title).slice(0,100),who:['a','b','ab'].includes(i.who)?i.who:'ab',done:false,due:/^\d{4}-\d{2}-\d{2}$/.test(i.due||'')?i.due:''};S.tasks.push(t);commit('tasks');log.push(_('أضفت مهمة: ','Added task: ')+t.t);return'ok'}},
   {name:'set_budget',description:'Sets the planned budget in SAR for one category.',inputSchema:{type:'object',properties:{category:{type:'string',enum:CATS},amountSAR:{type:'number'}},required:['category','amountSAR']},
    execute:i=>{if(!CATS.includes(i.category)||!(+i.amountSAR>=0))throw new Error('invalid');QPEND.push({k:'budgetcat',cat:i.category,amt:Math.round(+i.amountSAR),label:''});log.push(_('اقترحت تعديل ميزانية ','Proposed a budget change for ')+catName(i.category));return'queued: the person must confirm this in the review sheet; tell them to review and save it'}},
   {name:'add_expense',description:'Records an expense in SAR under a budget category.',inputSchema:{type:'object',properties:{title:{type:'string'},amountSAR:{type:'number'},category:{type:'string',enum:CATS}},required:['title','amountSAR','category']},
    execute:i=>{if(!CATS.includes(i.category)||!(+i.amountSAR>0))throw new Error('invalid');QPEND.push({k:'expense',amt:Math.round(+i.amountSAR),cat:i.category,title:String(i.title).slice(0,60),vid:'',label:''});log.push(_('اقترحت تسجيل مصروف: ','Proposed an expense: ')+String(i.title).slice(0,40)+' '+sar(i.amountSAR));return'queued: the person must confirm this in the review sheet; tell them to review and save it'}}
  ];
 }
 async function chat(turns,onText,signal,log){
  let lim=null;try{lim=await SMP.limits()}catch(e){}
  const input=[{role:'user',content:ASSISTANT_RULES()},{role:'assistant',content:AR()?'مفهوم.':'Understood.'},...turns.slice(-12)];
  if(lim&&lim.tools)return SMP(input,{tools:tools(log),onText,signal,cache:false});
  input[0].content+=`\nProject data (read-only in this session): ${JSON.stringify(projectBrief())}`;
  return SMP(input,{onText,signal,cache:false});
 }
 return{concepts,refineRoom,readPlan,weddingPlan,recommendations,budgetAnalysis,chat,projectBrief};
})();
