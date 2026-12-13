'use strict';
/* ===== catalog of editable furniture (dimensions in metres) ===== */
const CAT={
 sofa:{ar:'كنب',en:'Sofa',l:2.2,e:.95,h:.85,c:'#B79A72',g:'seat'},
 armchair:{ar:'كرسي استرخاء',en:'Armchair',l:.9,e:.9,h:.85,c:'#A58B66',g:'seat'},
 chair:{ar:'كرسي',en:'Chair',l:.45,e:.48,h:.9,c:'#7A5233',g:'seat'},
 bed:{ar:'سرير',en:'Bed',l:1.8,e:2.1,h:.55,c:'#EADFCB',g:'bed'},
 table:{ar:'طاولة طعام',en:'Dining table',l:1.8,e:.9,h:.75,c:'#7A5233',g:'table'},
 coffee:{ar:'طاولة قهوة',en:'Coffee table',l:1.1,e:.6,h:.42,c:'#6B4A32',g:'table'},
 desk:{ar:'مكتب',en:'Desk',l:1.4,e:.65,h:.75,c:'#8A6A48',g:'table'},
 wardrobe:{ar:'خزانة ملابس',en:'Wardrobe',l:1.6,e:.6,h:2.2,c:'#6B4A32',g:'store'},
 storage:{ar:'رف تخزين',en:'Shelving',l:1.2,e:.4,h:1.8,c:'#8A6A48',g:'store'},
 tvunit:{ar:'وحدة تلفاز',en:'TV unit',l:1.8,e:.45,h:.5,c:'#3B2A1E',g:'store'},
 kitchen:{ar:'كاونتر مطبخ',en:'Kitchen counter',l:2.4,e:.65,h:.9,c:'#CFC3AE',g:'kitchen'},
 fridge:{ar:'ثلاجة',en:'Refrigerator',l:.75,e:.7,h:1.8,c:'#C9CCCF',g:'kitchen'},
 lamp:{ar:'إضاءة أرضية',en:'Floor lamp',l:.45,e:.45,h:1.6,c:'#D4B26E',g:'decor'},
 rug:{ar:'سجادة',en:'Rug',l:2.4,e:1.7,h:.02,c:'#C9B08A',g:'decor'},
 plant:{ar:'نبتة',en:'Plant',l:.5,e:.5,h:1.1,c:'#5F7D4E',g:'decor'},
 curtain:{ar:'ستارة',en:'Curtain',l:2,e:.12,h:2.5,c:'#E3D6BD',g:'decor',y:.1},
 painting:{ar:'لوحة',en:'Painting',l:.9,e:.05,h:.65,c:'#B08D57',g:'decor',y:1.3},
 door:{ar:'باب',en:'Door',l:.95,e:.16,h:2.1,c:'#5A3D2A',g:'open',y:0},
 window:{ar:'نافذة',en:'Window',l:1.4,e:.16,h:1.3,c:'#9FC4D6',g:'open',y:.9}
};
const CATG=[['seat','الجلوس','Seating'],['bed','النوم','Bedroom'],['table','الطاولات','Tables'],['store','التخزين','Storage'],['kitchen','المطبخ والأجهزة','Kitchen & appliances'],['decor','الإضاءة والديكور','Light & decor'],['open','أبواب ونوافذ','Doors & windows']];
const FLOORS={wood:['خشب','Wood'],marble:['رخام','Marble'],tile:['بلاط','Tile'],concrete:['خرسانة مصقولة','Polished concrete'],carpet:['موكيت','Carpet']};
const cname=t=>CAT[t]?CAT[t][AR()?'ar':'en']:t;
const isOpen=t=>CAT[t]&&CAT[t].g==='open';
const elev=it=>it.y??CAT[it.t].y??0;
const shade=(c,f)=>{const o=new THREE.Color(c);o.offsetHSL(0,0,f);return '#'+o.getHexString()};

/* ===== procedural models ===== */
const MT=(c,r=.75,m=0,x)=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},x||{}));
function bx(g,w,h,d,c,x,y,z,o={}){const m=new THREE.Mesh(new THREE.BoxGeometry(Math.max(w,.002),Math.max(h,.002),Math.max(d,.002)),MT(c,o.r??.75,o.m??0,o.x));m.position.set(x,y+h/2,z);m.castShadow=o.s!==false;m.receiveShadow=true;g.add(m);return m}
function cy(g,rt,rb,h,c,x,y,z,o={}){const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,Math.max(h,.002),o.seg||28),MT(c,o.r??.7,o.m??0,o.x));m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function sp(g,r,c,x,y,z,sy=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),MT(c,.9));m.scale.y=sy;m.position.set(x,y,z);m.castShadow=true;g.add(m);return m}
const GOLD='#C9A25A';
const BUILD={
 seat(g,t,l,e,h,c){
  if(t==='chair'){const s=h*.5;bx(g,l,.05,e,c,0,s,0);bx(g,l,h-s-.05,.05,c,0,s+.05,-e/2+.03);for(const a of[-1,1])for(const b of[-1,1])bx(g,.04,s,.04,shade(c,-.1),a*(l/2-.04),0,b*(e/2-.04));return}
  const arm=Math.min(.2,l*.13),back=Math.min(.3,.12+e*.14),leg=.1,body=shade(c,-.05),cu=shade(c,.04);
  bx(g,l,h*.4,e,body,0,leg,0,{r:.92});
  bx(g,l,h-leg,back,body,0,leg,-e/2+back/2,{r:.92});
  for(const s of[-1,1])bx(g,arm,h*.62,e,shade(c,-.09),s*(l/2-arm/2),leg,0,{r:.92});
  const n=l>1.7?3:l>1.15?2:1,cw=(l-2*arm)/n;
  for(let i=0;i<n;i++)bx(g,cw-.02,.14,e-back-.03,cu,-(l-2*arm)/2+cw*(i+.5),leg+h*.4,back/2+.01,{r:.95});
  if(l>1.15)for(const s of[-1,1])bx(g,.38,.36,.12,shade(c,.12),s*(l/2-arm-.28),leg+h*.4+.13,-e/2+back+.06,{r:.95}).rotation.x=-.25;
  for(const a of[-1,1])for(const b of[-1,1])cy(g,.03,.02,leg,GOLD,a*(l/2-.09),0,b*(e/2-.09),{m:.8,r:.3});
 },
 bed(g,t,l,e,h,c){
  const wood='#5E4230',mt=Math.max(.16,h-.33);
  bx(g,l,.26,e,wood,0,.08,0,{r:.6});
  bx(g,l-.06,mt,e-.08,c,0,.34,.02,{r:.95});
  bx(g,l+.12,1,.1,shade(wood,.04),0,0,-e/2-.02,{r:.6});
  bx(g,l+.1,.5,.06,shade(c,-.06),0,.5,-e/2+.05,{r:.95});
  for(const s of[-1,1])bx(g,l*.4,.13,.4,'#F4EEE2',s*l*.23,.34+mt,-e/2+.35,{r:.95});
  bx(g,l-.04,.05,e*.46,shade(c,-.2),0,.34+mt,e*.2,{r:1});
  for(const s of[-1,1])bx(g,.4,.45,.4,wood,s*(l/2+.35),0,-e/2+.2,{r:.6});
 },
 table(g,t,l,e,h,c){
  const top=t==='coffee'?.04:.05,lw=.05;
  if(t==='coffee'){const r=Math.min(l,e)/2;cy(g,l/2,l/2,top,c,0,h-top,0,{r:.4}).scale.z=e/l;cy(g,l*.28,l*.34,h-top,shade(c,-.14),0,0,0,{r:.6}).scale.z=e/l;return}
  bx(g,l,top,e,c,0,h-top,0,{r:.45});
  for(const a of[-1,1])for(const b of[-1,1])bx(g,lw,h-top,lw,shade(c,-.12),a*(l/2-.08),0,b*(e/2-.08),{r:.6});
  if(t==='desk')bx(g,.42,.2,e-.12,shade(c,-.06),l/2-.3,h-top-.2,0);
  if(t==='table')cy(g,.05,.04,.2,GOLD,0,h,0,{m:.8,r:.3});
 },
 store(g,t,l,e,h,c){
  if(t==='storage'){bx(g,.03,h,e,c,-l/2+.015,0,0);bx(g,.03,h,e,c,l/2-.015,0,0);bx(g,l,h,.02,shade(c,-.1),0,0,-e/2+.01);
   const n=4;for(let k=0;k<=n;k++)bx(g,l-.06,.025,e-.02,shade(c,.06),0,(h-.025)*k/n,0);
   const cols=['#B79A72','#5F7D4E','#8A4B3C','#D9CDB4','#3F4E63'];for(let k=0;k<n;k++)for(let j=0;j<4;j++)bx(g,.05+((j*7+k)%3)*.015,.22,.18,cols[(j+k*2)%5],-l/2+.14+j*.1+(k%2)*.12,(h-.025)*k/n+.03,0,{s:false});return}
  bx(g,l,h,e,c,0,0,0,{r:.6});
  const n=t==='wardrobe'?Math.max(2,Math.round(l/.55)):3;
  for(let i=1;i<n;i++)bx(g,.008,h*.96,.012,'#1d130c',-l/2+l*i/n,h*.02,e/2+.003,{s:false});
  for(let i=0;i<n;i++){const cx=-l/2+l*(i+.5)/n,s=i%2?-1:1;bx(g,.018,t==='wardrobe'?.22:.1,.025,GOLD,cx+s*.06,t==='wardrobe'?h*.5:h*.55,e/2+.014,{m:.8,r:.3,s:false})}
  if(t==='tvunit'){bx(g,l*.74,.52,.035,'#0e0e11',0,h+.12,0,{r:.2,m:.3});bx(g,.2,.12,.1,'#1a1a1c',0,h,0)}
 },
 kitchen(g,t,l,e,h,c){
  if(t==='fridge'){bx(g,l,h,e,c,0,0,0,{r:.3,m:.55});bx(g,l*.96,.008,.012,'#555',0,h*.64,e/2+.003,{s:false});bx(g,.025,.55,.03,'#8c8c8c',l*.36,h*.7,e/2+.015,{m:.8,r:.3,s:false});bx(g,.025,.3,.03,'#8c8c8c',l*.36,h*.28,e/2+.015,{m:.8,r:.3,s:false});return}
  bx(g,l,h-.04,e,c,0,0,0,{r:.7});bx(g,l+.02,.04,e+.025,'#E9E2D4',0,h-.04,0,{r:.25});
  const n=Math.max(2,Math.round(l/.6));for(let i=1;i<n;i++)bx(g,.008,h*.7,.012,'#3b2a1e',-l/2+l*i/n,.08,e/2+.003,{s:false});
  bx(g,.5,.012,.36,'#9aa3a8',-l*.25,h,0,{m:.85,r:.2,s:false});cy(g,.012,.012,.22,'#9aa3a8',-l*.25,h,-e*.3,{m:.9,r:.2});
  bx(g,.56,.01,.46,'#17171a',l*.25,h,0,{r:.3,s:false});
 },
 decor(g,t,l,e,h,c){
  if(t==='lamp'){cy(g,l*.4,l*.45,.03,'#8a6a2b',0,0,0,{m:.8,r:.3});cy(g,.015,.015,h*.8,GOLD,0,.03,0,{m:.9,r:.25});
   cy(g,l*.33,l*.5,h*.2,c,0,h*.78,0,{r:.9,x:{emissive:new THREE.Color('#ffcf8a'),emissiveIntensity:.35,side:THREE.DoubleSide}});g.userData.lamp=h*.88;return}
  if(t==='rug'){bx(g,l,.02,e,c,0,0,0,{r:1,s:false});bx(g,l-.2,.022,e-.2,shade(c,.07),0,0,0,{r:1,s:false});bx(g,l-.55,.024,e-.55,shade(c,-.06),0,0,0,{r:1,s:false});return}
  if(t==='plant'){cy(g,l*.3,l*.22,h*.26,'#A68A63',0,0,0,{r:.8});sp(g,l*.4,c,0,h*.5,0,1.35);sp(g,l*.28,shade(c,.07),l*.16,h*.74,.05);sp(g,l*.26,shade(c,-.07),-l*.14,h*.66,-.07);return}
  if(t==='curtain'){const n=Math.max(4,Math.round(l/.11));for(let i=0;i<n;i++)bx(g,l/n*.92,h,e*(i%2?.6:1),shade(c,i%2?-.05:.02),-l/2+l/n*(i+.5),0,i%2?.02:0,{r:1});bx(g,l+.12,.03,.04,GOLD,0,h,-0.02,{m:.8,r:.3});return}
  if(t==='painting'){bx(g,l,h,e,'#5A3D2A',0,0,0);bx(g,l-.08,h-.08,e+.004,shade(c,.12),0,.04,0,{s:false});bx(g,l*.55,h*.18,e+.008,shade(c,-.2),-l*.08,h*.5,0,{s:false});bx(g,l*.28,h*.3,e+.01,'#2B1B11',l*.18,h*.2,0,{s:false});return}
 },
 open(g,t,l,e,h,c){
  if(t==='door'){bx(g,l+.1,h+.04,e,'#3a281c',0,0,0);bx(g,l-.04,h-.02,e+.03,c,0,0,0,{r:.6});sp(g,.03,GOLD,l*.36,1,e/2+.03);return}
  bx(g,l+.08,h+.08,e,'#f0e9da',0,-.04,0);bx(g,l,h,e*.5,c,0,0,0,{r:.1,m:.1,x:{transparent:true,opacity:.5}});bx(g,.03,h,e*.62,'#f0e9da',0,0,0);bx(g,l,.03,e*.62,'#f0e9da',0,h*.5,0);
 }
};
function buildItem(it){const g=new THREE.Group(),c=CAT[it.t];if(!c)return g;BUILD[c.g](g,it.t,it.l,it.e,it.h,it.c);return g}

/* ===== floor textures ===== */
const TEXC={};
function floorTex(type,color,w,d){
 const key=type+color;let t=TEXC[key];
 if(!t){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  g.fillStyle=color;g.fillRect(0,0,256,256);
  if(type==='wood'){for(let i=0;i<8;i++){g.fillStyle=`rgba(${i%2?'0,0,0':'255,255,255'},${.03+rnd()*.07})`;g.fillRect(0,i*32,256,32);g.fillStyle='rgba(0,0,0,.28)';g.fillRect(0,i*32,256,1.5);for(let k=0;k<2;k++)g.fillRect(rnd()*256,i*32,1.5,32);g.strokeStyle='rgba(0,0,0,.06)';for(let k=0;k<6;k++){g.beginPath();const y=i*32+rnd()*30;g.moveTo(0,y);g.lineTo(256,y+rnd()*4-2);g.stroke()}}}
  else if(type==='tile'){g.strokeStyle='rgba(60,45,30,.35)';g.lineWidth=3;g.strokeRect(1,1,126,126);g.strokeRect(129,1,126,126);g.strokeRect(1,129,126,126);g.strokeRect(129,129,126,126);g.fillStyle='rgba(255,255,255,.07)';g.fillRect(4,4,120,60)}
  else if(type==='marble'){g.fillStyle='rgba(255,255,255,.18)';g.fillRect(0,0,256,256);for(let k=0;k<7;k++){g.strokeStyle=`rgba(90,70,50,${.08+rnd()*.12})`;g.lineWidth=.8+rnd()*1.4;g.beginPath();let x=rnd()*256,y=0;g.moveTo(x,y);for(let s=0;s<10;s++){x+=rnd()*60-30;y+=26;g.lineTo(x,y)}g.stroke()}}
  else{for(let k=0;k<2600;k++){g.fillStyle=`rgba(${rnd()>.5?'255,255,255':'0,0,0'},${rnd()*(type==='carpet'?.12:.08)})`;g.fillRect(rnd()*256,rnd()*256,type==='carpet'?2:1.5,type==='carpet'?2:1.5)}}
  t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;TEXC[key]=t}
 const tt=t.clone();tt.needsUpdate=true;const s={wood:2,tile:1.2,marble:2.4,concrete:3,carpet:1.5}[type]||2;tt.repeat.set(w/s,d/s);return tt;
}

/* ===== apartment scene ===== */
function buildApartment(rooms){
 const root=new THREE.Group(),items=new Map(),walls=[],lamps=[],itemGroups=[],floors=[];
 let x0=1e9,z0=1e9,x1=-1e9,z1=-1e9;
 rooms.forEach(r=>{
  const rg=new THREE.Group();rg.position.set(r.ox,0,r.oz);root.add(rg);
  x0=Math.min(x0,r.ox);z0=Math.min(z0,r.oz);x1=Math.max(x1,r.ox+r.w);z1=Math.max(z1,r.oz+r.d);
  const fl=new THREE.Mesh(new THREE.BoxGeometry(r.w,.06,r.d),new THREE.MeshStandardMaterial({map:floorTex(r.ft,r.fc,r.w,r.d),roughness:r.ft==='marble'?.28:.8}));
  fl.position.set(r.w/2,-.03,r.d/2);fl.receiveShadow=true;fl.userData.room=r.id;rg.add(fl);floors.push(fl);
  const t=.1,h=r.h||2.8;
  [[r.w,t,r.w/2,t/2,0,-1],[r.w,t,r.w/2,r.d-t/2,0,1],[t,r.d-2*t,t/2,r.d/2,-1,0],[t,r.d-2*t,r.w-t/2,r.d/2,1,0]].forEach(([a,b,cx,cz,nx,nz])=>{
   const m=new THREE.Mesh(new THREE.BoxGeometry(a,h,b),new THREE.MeshStandardMaterial({color:r.wc,roughness:.95,transparent:true}));
   m.position.set(cx,h/2,cz);m.receiveShadow=true;rg.add(m);walls.push({m,nx,nz,cx:r.ox+cx,cz:r.oz+cz})});
  r.items.forEach(it=>{
   if(!CAT[it.t])return;const g=buildItem(it);g.position.set(it.x,elev(it),it.z);g.rotation.y=-it.r;g.userData.item=it.id;rg.add(g);
   items.set(it.id,{g,it,room:r});itemGroups.push(g);if(g.userData.lamp)lamps.push({g,h:g.userData.lamp})});
 });
 if(!rooms.length){x0=0;z0=0;x1=4;z1=4}
 return{root,items,walls,lamps,itemGroups,floors,b:{x0,z0,x1,z1,cx:(x0+x1)/2,cz:(z0+z1)/2,w:x1-x0,d:z1-z0}};
}
function wallFade(ap,cam,walk){
 ap.walls.forEach(w=>{const out=(cam.position.x-w.cx)*w.nx+(cam.position.z-w.cz)*w.nz>0;const op=walk?1:(out&&cam.position.y>.3?.07:1);
  if(w.m.material.opacity!==op){w.m.material.opacity=op;w.m.material.depthWrite=op>.5}});
}
function composeScene(scene,ap,mood){
 if(scene.userData.ap)scene.remove(scene.userData.ap.root);
 if(scene.userData.rig)scene.remove(scene.userData.rig);
 const day=mood!=='eve',b=ap.b,rig=new THREE.Group();
 scene.background=new THREE.Color(day?'#E8DCC4':'#1B110A');
 rig.add(new THREE.HemisphereLight(day?0xfff4e0:0x7378a8,day?0xcdb99a:0x2a1c12,day?.8:.38));
 const d=new THREE.DirectionalLight(day?0xfff1d6:0xffd9a0,day?.85:.22);d.position.set(b.cx+b.w*.7+3,11,b.cz+b.d*.5+4);d.target.position.set(b.cx,0,b.cz);d.castShadow=true;d.shadow.mapSize.set(2048,2048);
 const sz=Math.max(b.w,b.d)*.85+4;Object.assign(d.shadow.camera,{left:-sz,right:sz,top:sz,bottom:-sz,near:1,far:40});d.shadow.bias=-.0006;rig.add(d);rig.add(d.target);
 if(!day){ap.lamps.slice(0,8).forEach(l=>{const p=new THREE.PointLight(0xffc27a,1.25,6.5,2);const v=new THREE.Vector3();l.g.getWorldPosition(v);p.position.set(v.x,l.h,v.z);rig.add(p)})}
 const ground=new THREE.Mesh(new THREE.CircleGeometry(40,48),new THREE.MeshStandardMaterial({color:day?'#D9CAAA':'#231710',roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.set(b.cx,-.07,b.cz);ground.receiveShadow=true;rig.add(ground);
 scene.add(rig);scene.add(ap.root);scene.userData.ap=ap;scene.userData.rig=rig;
}

/* ===== reusable orbit view ===== */
class View3D{
 constructor(canvas,opt={}){
  this.r=new THREE.WebGLRenderer(Object.assign({canvas,antialias:true},opt));this.r.shadowMap.enabled=true;this.r.shadowMap.type=THREE.PCFSoftShadowMap;
  this.s=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(45,1,.1,200);
  this.th=.7;this.ph=1;this.rad=12;this.tg=new THREE.Vector3(3,.6,2);this.walk=false;this.fp={x:0,z:0,yaw:0,pitch:0};this.need=false;this.before=null;this.sel=null;
 }
 size(){const c=this.r.domElement,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return false;this.r.setPixelRatio(Math.min(devicePixelRatio||1,2));this.r.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();return true}
 place(){
  const c=this.cam;
  if(this.walk){c.position.set(this.fp.x,1.6,this.fp.z);const p=this.fp.pitch,y=this.fp.yaw;c.lookAt(this.fp.x+Math.sin(y)*Math.cos(p),1.6+Math.sin(p),this.fp.z-Math.cos(y)*Math.cos(p))}
  else{c.position.set(this.tg.x+this.rad*Math.sin(this.ph)*Math.sin(this.th),this.tg.y+this.rad*Math.cos(this.ph),this.tg.z+this.rad*Math.sin(this.ph)*Math.cos(this.th));c.lookAt(this.tg)}
 }
 draw(){if(!this.size())return;this.place();if(this.before)this.before(this.cam);if(this.sel)this.sel.update();this.r.render(this.s,this.cam)}
 request(){if(this.need)return;this.need=true;requestAnimationFrame(()=>{this.need=false;this.draw()})}
 frame(ap){this.tg.set(ap.b.cx,.5,ap.b.cz);this.rad=Math.max(ap.b.w,ap.b.d)*1.15+4.5}
}

/* ===== thumbnails and snapshots from an offscreen renderer ===== */
let TR=null;const THUMB={};
function offR(){if(!TR){const cv=document.createElement('canvas');TR=new THREE.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true});TR.shadowMap.enabled=true;TR.shadowMap.type=THREE.PCFSoftShadowMap}return TR}
function thumb(t,c,l,e,h){
 const key=[t,c,l,e,h].join('|');if(THUMB[key])return THUMB[key];
 try{
  const R=offR();R.setSize(220,165,false);R.setPixelRatio(1);R.setClearColor(0x000000,0);
  const sc=new THREE.Scene();sc.add(new THREE.HemisphereLight(0xfff4e0,0xcdb99a,.9));
  const d=new THREE.DirectionalLight(0xffffff,.9);d.position.set(3,5,4);d.castShadow=true;d.shadow.mapSize.set(512,512);Object.assign(d.shadow.camera,{left:-3,right:3,top:3,bottom:-3});sc.add(d);
  const g=buildItem({t,l,e,h,c});if(isOpen(t)||t==='painting'||t==='curtain'){g.position.y=0}sc.add(g);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(10,10),new THREE.ShadowMaterial({opacity:.22}));gr.rotation.x=-Math.PI/2;gr.receiveShadow=true;sc.add(gr);
  const m=Math.max(l,e*.9,h*.9),cam=new THREE.PerspectiveCamera(32,220/165,.1,50);const dist=m*2.7+.4;cam.position.set(dist*.62,dist*.5+h*.3,dist*.75);cam.lookAt(0,h*.42,0);
  R.render(sc,cam);THUMB[key]=R.domElement.toDataURL('image/png');
 }catch(err){THUMB[key]=''}
 return THUMB[key];
}
function snapshotRoom(room){
 try{
  const R=offR();R.setSize(960,600,false);R.setPixelRatio(1);R.setClearColor(0xe8dcc4,1);
  const r=Object.assign({},room,{ox:0,oz:0}),ap=buildApartment([r]),sc=new THREE.Scene();composeScene(sc,ap,'day');
  const cam=new THREE.PerspectiveCamera(64,960/600,.1,60);cam.position.set(r.w-.45,1.55,r.d-.45);cam.lookAt(r.w*.42,.85,r.d*.38);
  cam.updateMatrixWorld();wallFade(ap,cam,true);R.render(sc,cam);return R.domElement.toDataURL('image/jpeg',.88);
 }catch(e){return''}
}

/* ===== 2D plan as SVG (for saved designs, versions, comparisons) ===== */
function planSVG(r,opt={}){
 const p=.3,W=r.w+p*2,D=r.d+p*2;
 let s=`<svg viewBox="${-p} ${-p} ${W} ${D}" role="img" aria-label="${esc(r.n||'')}" class="plan-svg"><rect x="0" y="0" width="${r.w}" height="${r.d}" fill="${esc(r.fc)}"/>`;
 const order=[...r.items].sort((a,b)=>(a.t==='rug'?-1:0)-(b.t==='rug'?-1:0));
 order.forEach(it=>{if(!CAT[it.t])return;
  const deg=(it.r||0)*180/Math.PI,x=it.x,z=it.z,l=it.l,e=Math.max(it.e,.05);
  if(it.t==='door')s+=`<g transform="translate(${x} ${z}) rotate(${deg})"><rect x="${-l/2}" y="${-.06}" width="${l}" height=".12" fill="${esc(r.fc)}"/><path d="M${l/2} 0 A${l} ${l} 0 0 1 ${-l/2} ${l}" fill="none" stroke="currentColor" stroke-width=".02" opacity=".6"/><line x1="${-l/2}" y1="0" x2="${-l/2}" y2="${l}" stroke="currentColor" stroke-width=".035"/></g>`;
  else if(it.t==='window')s+=`<g transform="translate(${x} ${z}) rotate(${deg})"><rect x="${-l/2}" y="-.07" width="${l}" height=".14" fill="#BFD9E4" stroke="currentColor" stroke-width=".02"/></g>`;
  else s+=`<g transform="translate(${x} ${z}) rotate(${deg})"><rect x="${-l/2}" y="${-e/2}" width="${l}" height="${e}" rx=".05" fill="${esc(it.c)}" stroke="currentColor" stroke-opacity=".45" stroke-width=".022"/></g>`});
 s+=`<rect x="0" y="0" width="${r.w}" height="${r.d}" fill="none" stroke="currentColor" stroke-width=".11"/></svg>`;
 return s;
}

/* ===== layout normalisation (used for AI results) ===== */
const hex=s=>{s=String(s||'').trim();if(/^#[0-9a-f]{6}$/i.test(s))return s;if(/^#[0-9a-f]{3}$/i.test(s))return '#'+[...s.slice(1)].map(c=>c+c).join('');return null};
function snapOpening(it,r){
 const d=[it.z,r.d-it.z,it.x,r.w-it.x],m=d.indexOf(Math.min(...d));
 if(m<2){it.z=m?r.d-.05:.05;it.r=m?Math.PI:0;it.x=clamp(it.x,it.l/2+.15,r.w-it.l/2-.15)}
 else{it.x=m===2?.05:r.w-.05;it.r=m===2?-Math.PI/2:Math.PI/2;it.z=clamp(it.z,it.l/2+.15,r.d-it.l/2-.15)}
}
function normItems(list,r){
 const out=[];let doors=0,wins=0;
 (list||[]).forEach(o=>{
  const c=CAT[o&&o.type];if(!c)return;
  if(c.g==='open'){if(o.type==='door'&&++doors>3)return;if(o.type==='window'&&++wins>4)return}
  const l=clamp(+o.l||c.l,c.l*.4,c.l*2.2),e=clamp(+o.e||c.e,Math.min(c.e*.5,.4),c.e*2.2),h=clamp(+o.h||c.h,c.h*.5,c.h*1.8);
  const rot=((+o.rot||0)%360)*Math.PI/180,it={id:uid(),t:o.type,x:+o.x||r.w/2,z:+o.z||r.d/2,r:rot,l,e:c.g==='open'?c.e:e,h:o.type==='rug'?.02:h,c:hex(o.color)||c.c,note:String(o.note||'').slice(0,60),share:clamp(+o.share||0,0,100)};
  if(c.g==='open')snapOpening(it,r);
  else{const hx=Math.abs(Math.cos(rot))*l/2+Math.abs(Math.sin(rot))*e/2,hz=Math.abs(Math.sin(rot))*l/2+Math.abs(Math.cos(rot))*e/2;it.x=clamp(it.x,Math.min(hx,r.w/2),Math.max(r.w-hx,r.w/2));it.z=clamp(it.z,Math.min(hz,r.d/2),Math.max(r.d-hz,r.d/2))}
  out.push(it)});
 return out;
}
function newRoom(n,w,d,items){
 const ox=S.rooms.length?Math.max(...S.rooms.map(r=>r.ox+r.w)):0;
 const r={id:uid(),n,w,d,h:2.8,ox,oz:0,wc:'#EFE4CE',fc:'#C9A878',ft:'wood',items:[]};
 if(items)r.items=items;else{r.items=normItems([{type:'door',x:.05,z:d-.9,rot:-90},{type:'window',x:w/2,z:.05,rot:0,l:1.6}],r)}
 return r;
}
