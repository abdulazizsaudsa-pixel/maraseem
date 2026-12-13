'use strict';
/* ===== Wedding 3D scene (three.js r128): gold rings, floral arch, petals, candles, string lights ===== */
const Wed3D=(()=>{
 const rnd=(a,b)=>a+Math.random()*(b-a);
 function glow(c0,c1){
  const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);
  gr.addColorStop(0,c0);gr.addColorStop(1,c1);g.fillStyle=gr;g.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv);
 }
 function petalTex(){
  const cv=document.createElement('canvas');cv.width=cv.height=64;const g=cv.getContext('2d');
  g.translate(32,32);g.rotate(-.6);g.fillStyle='#fff';g.beginPath();g.ellipse(0,0,13,24,0,0,Math.PI*2);g.fill();return new THREE.CanvasTexture(cv);
 }
 function create(canvas){
  if(typeof THREE==='undefined'||!canvas)return null;
  let renderer;
  try{renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})}catch(e){return null}
  const host=canvas.parentElement,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(36,1,.1,60);
  /* image-based light for the metal: a warm sky with two bright softboxes */
  try{
   const envS=new THREE.Scene(),sky=new THREE.Mesh(new THREE.SphereGeometry(10,24,16),new THREE.MeshBasicMaterial({side:THREE.BackSide,vertexColors:true}));
   const pos=sky.geometry.attributes.position,cols=[],c=new THREE.Color();
   for(let i=0;i<pos.count;i++){const y=pos.getY(i)/10;c.setHSL(.09,.35,.3+.35*(y*.5+.5));cols.push(c.r,c.g,c.b)}
   sky.geometry.setAttribute('color',new THREE.Float32BufferAttribute(cols,3));envS.add(sky);
   [[-4,4,4],[5,3,-3],[0,6,2]].forEach(p=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(4,2.4),new THREE.MeshBasicMaterial({color:new THREE.Color(3,2.7,2.2),side:THREE.DoubleSide}));m.position.set(p[0],p[1],p[2]);m.lookAt(0,0,0);envS.add(m)});
   const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromScene(envS,.02).texture;pm.dispose();
  }catch(e){}
  scene.add(new THREE.HemisphereLight(0xfff1dc,0xb89a6a,.55));
  const key=new THREE.DirectionalLight(0xfff0d8,1.4);key.position.set(-3.5,6,5);key.castShadow=true;key.shadow.mapSize.set(1024,1024);
  Object.assign(key.shadow.camera,{left:-4,right:4,top:4,bottom:-4,near:1,far:18});key.shadow.radius=5;key.shadow.bias=-.0006;scene.add(key);
  const warm1=new THREE.PointLight(0xffc27a,.9,7),warm2=new THREE.PointLight(0xffc27a,.7,7);warm1.position.set(-1.5,.2,1.6);warm2.position.set(1.5,.2,1.6);scene.add(warm1,warm2);
  const world=new THREE.Group();scene.add(world);
  /* platform */
  const plat=new THREE.Mesh(new THREE.CylinderGeometry(2.3,2.4,.12,72),new THREE.MeshStandardMaterial({color:0xf4eadb,roughness:.55,metalness:.05}));
  plat.position.y=-.56;plat.receiveShadow=true;world.add(plat);
  const gold=new THREE.MeshStandardMaterial({color:0xd9b35f,metalness:1,roughness:.2,envMapIntensity:1.3});
  const edge=new THREE.Mesh(new THREE.TorusGeometry(2.36,.028,12,120),gold);edge.rotation.x=Math.PI/2;edge.position.y=-.5;world.add(edge);
  const catcher=new THREE.Mesh(new THREE.PlaneGeometry(14,14),new THREE.ShadowMaterial({opacity:.16}));catcher.rotation.x=-Math.PI/2;catcher.position.y=-.64;catcher.receiveShadow=true;world.add(catcher);
  /* interlocked rings with a diamond */
  const rg=new THREE.Group(),geo=new THREE.TorusGeometry(.78,.085,40,128);
  const r1=new THREE.Mesh(geo,gold),r2=new THREE.Mesh(geo,gold);r1.position.x=-.4;r2.position.x=.4;r1.rotation.y=.95;r2.rotation.y=-.95;
  r1.castShadow=r2.castShadow=true;
  const dia=new THREE.Mesh(new THREE.IcosahedronGeometry(.13,0),new THREE.MeshStandardMaterial({color:0xffffff,metalness:.15,roughness:.02,envMapIntensity:2.4,flatShading:true}));
  dia.scale.set(1,1.35,1);dia.position.set(0,.88,0);dia.castShadow=true;r1.add(dia);
  rg.add(r1,r2);rg.position.y=.95;world.add(rg);
  /* floral arch */
  const flowerCols=[0xfbf1e2,0xf2cfc4,0xd9b35f,0xe9b9a5,0xffffff,0xf6e0c8].map(x=>new THREE.Color(x));
  const NF=110,fl=new THREE.InstancedMesh(new THREE.SphereGeometry(1,14,10),new THREE.MeshStandardMaterial({roughness:.55,metalness:0}),NF),d=new THREE.Object3D();
  for(let i=0;i<NF;i++){
   const t=Math.pow(Math.random(),.9)*Math.PI,R=2.55+rnd(-.26,.26),s=.09+Math.random()*.13+(Math.sin(t)>.7?.03:0);
   d.position.set(Math.cos(t)*R,-.5+Math.sin(t)*R*.98,-1.3+rnd(-.35,.35));d.scale.set(s,s,s*.8);d.rotation.set(rnd(0,3),rnd(0,3),0);d.updateMatrix();
   fl.setMatrixAt(i,d.matrix);fl.setColorAt(i,flowerCols[(Math.random()*flowerCols.length)|0]);
  }
  fl.castShadow=true;world.add(fl);
  const NL=80,lf=new THREE.InstancedMesh(new THREE.SphereGeometry(1,8,6),new THREE.MeshStandardMaterial({roughness:.7}),NL),sage=[0x8c9a6b,0x6f7f55,0xa3b083].map(x=>new THREE.Color(x));
  for(let i=0;i<NL;i++){
   const t=Math.random()*Math.PI,R=2.5+rnd(-.35,.35);
   d.position.set(Math.cos(t)*R,-.5+Math.sin(t)*R*.98,-1.3+rnd(-.45,.3));d.scale.set(.05+Math.random()*.05,.025,.16+Math.random()*.08);d.rotation.set(0,rnd(0,3.14),t+rnd(-.6,.6));d.updateMatrix();
   lf.setMatrixAt(i,d.matrix);lf.setColorAt(i,sage[(Math.random()*3)|0]);
  }
  world.add(lf);
  /* hanging lights */
  const bulbs=[],gt=glow('rgba(255,224,160,.95)','rgba(255,200,120,0)'),bm=new THREE.MeshBasicMaterial({color:0xffe2a6});
  [[2.15,.5],[2.4,.42],[1.9,.36]].forEach((st,si)=>{
   for(let i=0;i<=13;i++){
    const u=i/13,x=-2.45+u*4.9,y=st[0]-Math.sin(u*Math.PI)*st[1]-Math.abs(u-.5)*.0;
    const b=new THREE.Mesh(new THREE.SphereGeometry(.035,8,8),bm);b.position.set(x,y,-.7-si*.25);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:gt,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:.8}));sp.scale.setScalar(.3);sp.position.copy(b.position);
    world.add(b,sp);bulbs.push({sp,ph:Math.random()*6.28});
   }
  });
  /* candles */
  const cm=new THREE.MeshStandardMaterial({color:0xfaf0dc,roughness:.6}),flames=[],ft=glow('rgba(255,235,170,1)','rgba(255,160,60,0)');
  [[-1.55,-.5,1.25,.6],[-1.2,-.5,1.55,.38],[1.45,-.5,1.3,.5],[1.1,-.5,1.6,.3]].forEach(c=>{
   const m=new THREE.Mesh(new THREE.CylinderGeometry(.075,.08,c[3],18),cm);m.position.set(c[0],c[1]+c[3]/2,c[2]);m.castShadow=true;world.add(m);
   const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:ft,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));sp.scale.set(.32,.4,1);sp.position.set(c[0],c[1]+c[3]+.12,c[2]);world.add(sp);flames.push({sp,y:sp.position.y,ph:Math.random()*6});
  });
  /* falling petals */
  const mk=(n,size,col,add)=>{
   const g=new THREE.BufferGeometry(),arr=new Float32Array(n*3),ph=[];
   for(let i=0;i<n;i++){arr[i*3]=rnd(-3.2,3.2);arr[i*3+1]=rnd(-.5,4.2);arr[i*3+2]=rnd(-1,2.8);ph.push({s:rnd(.12,.34),p:rnd(0,6.28),a:rnd(.1,.35)})}
   const at=new THREE.BufferAttribute(arr,3);at.setUsage(THREE.DynamicDrawUsage);g.setAttribute('position',at);
   const p=new THREE.Points(g,new THREE.PointsMaterial({size,map:add?gt:petalTex(),transparent:true,depthWrite:false,color:col,opacity:add?.85:.92,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}));
   world.add(p);return{p,at,arr,ph,n};
  };
  const petals=[mk(150,.11,0xfff0e2,false),mk(40,.13,0xf0c9bd,false),mk(60,.12,0xffd98a,true)];
  /* interaction */
  let tx=0,ty=0,cx=0,cy=0,run=true,vis=true,raf=0,t0=performance.now(),last=0;
  const onMove=e=>{const r=host.getBoundingClientRect();tx=((e.clientX-r.left)/r.width-.5)*2;ty=((e.clientY-r.top)/r.height-.5)*2};
  const onLeave=()=>{tx=0;ty=0};
  host.addEventListener('pointermove',onMove);host.addEventListener('pointerleave',onLeave);
  const resize=()=>{
   const w=host.clientWidth,h=host.clientHeight;if(!w||!h)return;renderer.setSize(w,h,false);cam.aspect=w/h;
   cam.position.set(0,1,Math.max(8.9,9.8/cam.aspect));cam.lookAt(0,.75,0);cam.updateProjectionMatrix();frame(performance.now());
  };
  const ro=typeof ResizeObserver!=='undefined'?new ResizeObserver(resize):null;if(ro)ro.observe(host);
  const io=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(es=>{vis=es[0].isIntersecting;loop()}):null;if(io)io.observe(host);
  const onVis=()=>{loop()};document.addEventListener('visibilitychange',onVis);
  const lost=e=>{e.preventDefault();host.classList.remove('on3d')};canvas.addEventListener('webglcontextlost',lost);
  function frame(now){
   const t=reduce?2.2:(now-t0)/1000,dt=Math.min(.05,(now-last)/1000||.016);last=now;
   cx+=(tx-cx)*.06;cy+=(ty-cy)*.06;
   const sc=Math.min(1,(window.scrollY||0)/650);
   world.rotation.y=cx*.32+sc*.35;world.rotation.x=cy*.07;world.position.y=-sc*.55;
   rg.rotation.y=reduce?.7:t*.5;r1.rotation.x=Math.sin(t*.7)*.16;r2.rotation.x=-Math.sin(t*.6)*.14;rg.position.y=.95+Math.sin(t*1.15)*.07;
   bulbs.forEach(b=>{b.sp.material.opacity=.55+.35*Math.sin(t*2.2+b.ph)});
   flames.forEach(f=>{const k=Math.sin(t*9+f.ph)*.5+Math.sin(t*13.7+f.ph*2)*.5;f.sp.scale.set(.3+k*.025,.4+k*.05,1);f.sp.position.y=f.y+k*.008});
   warm1.intensity=.85+Math.sin(t*8)*.12;warm2.intensity=.7+Math.sin(t*7+1)*.1;
   if(!reduce)petals.forEach(P=>{
    for(let i=0;i<P.n;i++){const q=P.ph[i];let y=P.arr[i*3+1]-q.s*dt;if(y<-.5)y=4.2;P.arr[i*3+1]=y;P.arr[i*3]+=Math.sin(t*.9+q.p)*q.a*dt;}
    P.at.needsUpdate=true;
   });
   renderer.render(scene,cam);
  }
  function loop(){
   cancelAnimationFrame(raf);
   if(!run||!vis||document.hidden)return;
   if(reduce){frame(performance.now());return}
   raf=requestAnimationFrame(function tick(n){frame(n);if(run&&vis&&!document.hidden)raf=requestAnimationFrame(tick)});
  }
  host.classList.add('on3d');resize();loop();
  return{dispose(){
   run=false;cancelAnimationFrame(raf);if(ro)ro.disconnect();if(io)io.disconnect();document.removeEventListener('visibilitychange',onVis);
   host.removeEventListener('pointermove',onMove);host.removeEventListener('pointerleave',onLeave);canvas.removeEventListener('webglcontextlost',lost);
   try{scene.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})}});renderer.dispose()}catch(e){}
  },stop(){this.dispose()}};
 }
 return{create};
})();
