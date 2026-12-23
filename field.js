import * as T from './v3/vendor/three.module.min.js';
async function setup(){
 const canvas=$('#scene'),screen=$('.screen'),home=$('#home');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 const world=new T.Scene(),cam=new T.Camera();
 const images=await Promise.all(['assets/travel-01.webp',...covers,'assets/travel-02.webp','assets/travel-03.webp'].map(async url=>{
  const image=new Image();image.src=window.localMedia?.[url]||url;await image.decode();return image
 }));
 await document.fonts.load('140px A');
 function texture(image){
  const t=new T.Texture(image);t.needsUpdate=true;t.minFilter=T.LinearFilter;t.generateMipmaps=false;return t
 }
 const photos=images.map(texture);
 const params={expand:0,chosen:-1,time:0,travel:0,ratio:1,mouse:new T.Vector2(.9,.9),power:0,speed:0};
 const u=Object.fromEntries(Object.entries(params).map(([k,v])=>[k,{value:v}]));
 const grid=new T.PlaneGeometry(1,1,84,22);
 const vertexShader=`
 uniform float ratio,travel,idx,speed,time,expand,chosen;
 uniform vec2 mouse;
 varying vec2 st; varying float curve;varying float blend;varying vec2 screenUV;
 void main(){
  float finish=smoothstep(3.5,4.46,travel);
  float zoom=smoothstep(0.,.96,travel)*(1.-finish);
  float small=1.-smoothstep(.75,1.15,ratio);
  float stepW=mix(.432,.758,small);
  float center=clamp(travel-.50,0.,3.0)+finish;
  float width=mix(1.,stepW-.016,zoom);
  float height=mix(1.,mix(.585,.46,small),zoom);
  vec2 p=position.xy*vec2(width,height);
  p.x+=(idx-center)*mix(1.02,stepW,zoom);
  if(travel>3.5)p.x=position.x*width+(idx-4.)*(width+.016)+(1.-finish)*stepW;
  float bow=p.x*p.x*zoom;
  p.y*=1.+bow*1.14;
  p.y+=zoom*(.024+mouse.y*.027)+speed*(1.-finish)*(.17-p.x*p.x)*.23;
  p.x-=min(.2,bow*.2)*p.x;
  p.y+=zoom*.018*sin(p.x*4.+time*.62);
  float lift=idx==chosen?expand:0.;
  p=mix(p,position.xy,lift);
  st=uv;screenUV=p;blend=zoom*(1.-lift);curve=bow*(1.-lift);
  gl_Position=vec4(p*2.,0.,1.);
 }`;
 const fragmentShader=`
 uniform sampler2D img,clip;uniform float dissolve,clipRatio;
 uniform float idx,ratio,aspect,time,power,travel;
 uniform vec2 mouse;
 varying vec2 st;varying float curve;varying float blend;varying vec2 screenUV;
 void main(){
  float small=1.-smoothstep(.75,1.15,ratio);
  float panelRatio=ratio*mix(1.,mix(.416,.742,small),blend)/mix(1.,mix(.585,.46,small),blend);
  vec2 uv=st-.5;
  float m=panelRatio/aspect;
  uv*=vec2(min(m,1.),min(1./m,1.));
  float y=idx==0.?mix(.646,.52,small):(idx==2.||idx==3.?1.:.55);
  uv+=vec2(.5,clamp(y,.5*min(1.,1./m),1.-.5*min(1.,1./m)));
  vec2 delta=screenUV-mouse;delta.x*=ratio;
  float d=length(delta);
  float rad=1.-smoothstep(0.,.27,d);
  float hoop=1.-smoothstep(.001,.023,abs(d-.147));
  float lens=power*(1.-blend)*hoop*.19;
  uv+=delta*lens*.23;
  uv+=delta*rad*.065*power;
  uv=(uv-.5)*.969+.5+mouse*.014;
  if(idx==0.)uv=mix(vec2(.5,.66),uv,1.-(.033+.013*sin(time*.65))*(1.-blend));
  if(idx==4.){
   vec2 scale=vec2(min(1.,m),min(1.,1./m));
   uv=(st-.5)*scale+vec2(.5,.5+.07*(1.-scale.y));
  }
  vec4 pic=texture2D(img,uv);
  vec3 col=mix(vec3(.19,.2,.195),pic.rgb,pic.a);
  if(idx==0.){
    col=pow(col,vec3(.96,.985,1.02));
    col+=vec3(.12,.07,.035)*rad*power;
    col.r=mix(col.r,texture2D(img,uv+delta*.048).r,lens);
  }
  if(idx==1.){
   vec2 q=(st-.5)*vec2(panelRatio,1.);
   float t=time*.52+mouse.x*.76; q.y-=mouse.y*.18*power;
   col=vec3(.045,.043,.038);
   for(int j=0;j<3;j++){
    float z=float(j)*.38;
    float h=q.y+.18*sin(q.x*4.+t+z)+.09*cos(q.x*6.-t*1.5+z*3.);
    float thickness=.016+.17*pow(.5+.5*sin(q.x*6.-t+z),2.);
    float v=h/thickness;
    float thread=pow(.5+.5*cos(v*55.+z*12.+q.x*4.),6.);
    float light=exp(-abs(v)*1.6);
    vec3 ink=mix(vec3(.19,.54,1.),vec3(.94,.78,.7),.5+.5*sin(q.x*5.+t+z));
    float glint=pow(.5+.5*cos(q.x*9.+z*12.-t*3.+v*.7),10.);
    col+=ink*light*(.32+thread*(1.4+glint*1.6));
   }
  }
  if(dissolve>.001){
   float cr=panelRatio/clipRatio;
   vec2 vuv=(st-.5)*vec2(min(cr,1.),min(1./cr,1.))+.5;
   if(idx==3.)vuv.y+=.09*(1.-min(1./cr,1.));
   col=mix(col,texture2D(clip,vuv).rgb,dissolve);
  }
  float vign=1.-smoothstep(.32,.84,length(st-.5))*.31;
  col*=vign*(1.-curve*.76);
  float grit=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
  gl_FragColor=vec4(col+(grit-.5)*.033,1.);
 }`;
 const films=['aipo','noodles','bin'].map(name=>{
  const video=document.createElement('video'),url='reels/'+name+'.mp4';
  video.muted=true;video.loop=true;video.playsInline=true;video.preload='metadata';
  video.src=window.localMedia?.[url]||url;
  return video
 });
 const movieTextures=films.map(video=>new T.VideoTexture(video));
 let playing=-1,settled=0,lastAim=-1;
 function selectFilm(index){
  if(index===playing)return;
  films.forEach((v,i)=>{if(i===index)v.play().catch(()=>{});else v.pause()});
  playing=index
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)selectFilm(-1)});
 new MutationObserver(()=>{if(dialog.open)selectFilm(-1)}).observe(dialog,{attributes:true,attributeFilter:['open']});
 const planes=[];
 for(let i=-1;i<=4;i++){
  const k=i<0?5:i;
  const mat=new T.ShaderMaterial({uniforms:{...u,dissolve:{value:0},clipRatio:{value:i===3?290/512:16/9},clip:{value:movieTextures[i-1]||photos[k]},img:{value:photos[k]},idx:{value:i},aspect:{value:images[k].width/images[k].height}},vertexShader,fragmentShader,depthTest:false,depthWrite:false});
  const mesh=new T.Mesh(grid,mat);mesh.frustumCulled=false;world.add(mesh);planes.push(mesh)
 }
 // Each spark starts at a pixel of the portrait, then curls outwards into the gallery.
 const geo=new T.BufferGeometry(),count=36000,data=new Float32Array(count*3);
 for(let i=0;i<data.length;i++)data[i]=Math.random();
 geo.setAttribute('position',new T.BufferAttribute(data,3));
 const dust=new T.Points(geo,new T.ShaderMaterial({uniforms:{...u,photo:{value:photos[0]}},depthWrite:false,depthTest:false,transparent:true,blending:T.AdditiveBlending,
 vertexShader:`
 uniform sampler2D photo;uniform float time,travel,ratio,power;uniform vec2 mouse;varying vec4 color;
 void main(){
 vec2 p=position.xy-.5;
 float r=position.z;
 vec2 d=p-mouse;d.x*=ratio;
 float near=(1.-smoothstep(.02,.225,length(d)))*power;
 float burst=smoothstep(.02,.58,travel)*(1.-smoothstep(.58,1.28,travel));
 float dust=step(.998,r);
 float alpha=(near*.36+burst*.67+dust*.45)*(1.-smoothstep(.92,1.26,travel));
 float a=r*43.+time*.77;
 vec2 dir=vec2(cos(a)/ratio,sin(a));
 float lum=texture2D(photo,vec2(p.x+.5,.58+p.y*min(1.,.75/ratio))).r;
 p+=dir*(near*.13+burst*r*.49+dust*.022);
 p.x+=burst*.21*sin(p.y*9.+time);
 gl_Position=vec4(p*2.,0.,1.);
 gl_PointSize=(1.2+2.7*r)*(dust+.6)*(1.+burst);
 color=vec4(mix(vec3(1.,.18,.02),vec3(1.,.89,.66),lum*lum),alpha*(.38+lum)*(.3+.7*max(near,burst)));
 }`,fragmentShader:`varying vec4 color;void main(){gl_FragColor=vec4(color.rgb,color.a*(1.-smoothstep(.08,.5,length(gl_PointCoord-.5))));}`}));
 dust.frustumCulled=false;dust.renderOrder=9;world.add(dust);
 let stopped=motion.matches,active=true,frame=0,last=0,t=0,progress=0,down=null,hover=false,current=-1;
 const target=new T.Vector2(),pause=$('#pause'),info=$('.info'),focus=$('#focusProject');
 u.mouse.value.set(0,0);
 const lead=gsap.timeline({paused:true}).to('.signature,.byline,.downCue',{autoAlpha:0,y:-32,duration:.48,ease:'power1.out'},0).to('.info,.openList,.dragCue',{autoAlpha:1,duration:.3},.7);
 function stride(){
  const f=Math.min(1,Math.max(0,(u.ratio.value-.75)/.4));
  return .758-.326*f*f*(3-2*f)
 }
 const desktop=matchMedia('(min-width:801px) and (prefers-reduced-motion:no-preference)');
 let scrollRange=1,longTake=false,screenHeight=1;
 const exitTrack=gsap.timeline({paused:true}).to('.info,.openList,.dragCue',{autoAlpha:0,y:-18,duration:1,ease:'power1.out'});
 function endingAt(value){
  const alpha=Math.max(0,Math.min(1,(value-4.08)/.4));
  document.body.style.setProperty('--arrival',alpha);
  document.body.classList.toggle('arrived',alpha>.02)
 }
 function desired(){
  if(longTake&&scrollY>scrollRange)return 3.5+Math.min(1,(scrollY-scrollRange)/screenHeight);
  return Math.max(0,Math.min(3.5,scrollY/scrollRange*3.5))
 }
 function render(now){
  frame=0;
  if(!active||document.hidden||dialog.open)return;
  const dt=Math.min(.056,(now-last)/1000||.016);last=now;
  const k=stopped?1:1-Math.exp(-dt*(down?48:17));
  const want=desired(),diff=want-progress;
  progress+=diff*k;
  if(Math.abs(diff)<.001)progress=want;
  if(want>3.5&&Math.abs(diff)<.04)progress=want;
  if(progress>3.5||exitTrack.progress()>0){
   exitTrack.progress(Math.max(0,Math.min(1,(progress-3.5)*3.5)));
   endingAt(progress);
   if(progress<=3.5)gsap.set('.info,.openList,.dragCue',{autoAlpha:1,y:0})
  }
  if(!stopped)t+=dt;
  u.time.value=t;u.travel.value=progress;
  u.mouse.value.lerp(target,k);u.power.value+=((hover&&!stopped?1:0)-u.power.value)*k;
  u.speed.value=stopped?0:Math.max(-.9,Math.min(.9,diff*2));
  if(!document.body.classList.contains('boot'))lead.progress(Math.min(1,progress/1.13));

  let ix=Math.max(0,Math.min(2,Math.round(progress-1.5)));
  if(ix!==current){
   current=ix;const key=keys[ix],p=projects[key];
   settled=0;focus.textContent=p.name+' ↗';info.querySelector('small').textContent=p.role;
   if(progress>1&&!stopped){window.chime?.([294,370,440][ix]);gsap.fromTo(focus,{opacity:.6,y:6},{opacity:1,y:0,duration:.26,overwrite:true})}
  }
  const locked=Math.abs(diff)<.055&&progress>1.14&&!down&&!stopped&&scrollY<scrollRange+40;
  const hovered=Math.round(progress-.5+target.x*(1+.23*target.x*target.x)/stride())-1;
  const over=hover&&hovered>=0&&hovered<=2&&Math.abs(target.y)<.26;
  const cursor=progress<=1?'crosshair':progress>=3.55?'auto':down?.moved?'grabbing':over?'pointer':'grab';
  if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor;
  const aim=locked&&over?hovered:-1;
  if(aim!==lastAim){lastAim=aim;settled=0}
  settled=aim>=0?settled+dt:0;
  selectFilm(settled>.36?aim:-1);
  for(let j=0;j<3;j++){
   const fade=planes[j+2].material.uniforms.dissolve;
   const show=playing===j&&films[j].readyState>=2;
   fade.value+=((show?1:0)-fade.value)*(stopped?1:1-Math.exp(-dt*(show?6:11)))
  }
  dust.visible=progress<1.28;
  planes.forEach((p,i)=>p.visible=Math.abs(i-1-Math.max(0,progress-.5))<2.25);
  renderer.render(world,cam);
  if(!stopped&&(progress<4.5||want<4.5))start()
 }
 function start(){if(!frame&&active&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(render)}
 function resize(){
  const w=screen.clientWidth,h=screen.clientHeight,dpr=Math.min(devicePixelRatio,1.65,Math.sqrt(3300000/(w*h)));
  longTake=desktop.matches&&!stopped;
  document.body.classList.toggle('longTake',longTake);
  screenHeight=h;scrollRange=Math.max(1,home.offsetHeight-h*(longTake?2:1));
  renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);u.ratio.value=w/h;progress=desired();start()
 }
 new ResizeObserver(resize).observe(screen);
 new IntersectionObserver(([e])=>{active=e.isIntersecting;if(!active)selectFilm(-1);start()}).observe(screen);
 addEventListener('scroll',start,{passive:true});document.addEventListener('visibilitychange',start);dialog.addEventListener('close',start);
 function setStop(v){stopped=v;document.body.classList.toggle("paused",v);if(v)skip();pause.textContent=v?'播放动画':'暂停动画';pause.setAttribute('aria-label',v?'播放动画':'暂停动画');resize()}
 pause.onclick=()=>setStop(!stopped);motion.onchange=e=>setStop(e.matches);
 // The rendered mesh itself expands, so the origin stays exact on the curved edges.
 const controls=document.querySelectorAll('.info,.openList,.dragCue,body>header');
 window.zoomArtwork=(key,enter)=>{
  if(enter){
   if(!desktop.matches||stopped||progress<1||progress>3.55)return false;
   const index=keys.indexOf(key)+1;
   if(index<1||Math.abs(index-(progress-.5))*stride()>.73)return false;
   u.chosen.value=index;
   planes[index+1].renderOrder=5
  }else if(u.chosen.value<1)return false;
  gsap.to(controls,{opacity:enter?0:1,duration:.21,delay:enter?0:.18,overwrite:'auto'});
  gsap.to(u.expand,{value:enter?1:0,duration:enter?.6:.48,overwrite:true,ease:'power3.inOut',
   onUpdate:()=>renderer.render(world,cam)});
  return true
 };
 dialog.addEventListener('close',()=>{
  if(u.chosen.value<1)return;
  gsap.killTweensOf(u.expand);u.expand.value=0;hover=false;target.set(0,0);settled=0;
  planes[u.chosen.value+1].renderOrder=0;u.chosen.value=-1;
  gsap.killTweensOf(controls,'opacity');gsap.set(controls,{opacity:1});start()
 });
 focus.onclick=()=>openPanel(keys[current]);
 focus.setAttribute('aria-live','polite');
 addEventListener('keydown',e=>{
  if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||progress<1.1||scrollY>scrollRange+1)return;
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const i=Math.max(0,Math.min(2,current+(e.key==='ArrowLeft'?-1:1)));
  scrollTo({top:(i+1.5)*scrollRange/3.5,behavior:stopped?'instant':'smooth'})
 });
 canvas.onpointermove=e=>{
  const r=canvas.getBoundingClientRect();
  if(!stopped){hover=true;target.set((e.clientX-r.left)/r.width-.5,.5-(e.clientY-r.top)/r.height)}
  if(down&&progress>.85&&progress<3.55){const delta=down.x-e.clientX;if(Math.abs(delta)>5)down.moved=true;if(down.moved)scrollTo({top:down.y+delta*scrollRange/3.5/(r.width*stride()),behavior:'instant'})}
 };
 canvas.onpointerleave=()=>{hover=false;target.set(0,0)};
 canvas.onpointerdown=e=>{if(e.button===0){down={x:e.clientX,y:scrollY};canvas.setPointerCapture(e.pointerId)}};
 canvas.onpointercancel=()=>down=null;
 canvas.onpointerup=e=>{
  if(down&&!down.moved&&progress>1&&progress<3.55){
   const x=e.clientX/canvas.clientWidth-.5, y=e.clientY/canvas.clientHeight-.5;
   const step=stride();
   const i=Math.round(progress-.5+x*(1+.23*x*x)/step);
   if(Math.abs(y)<.31){if(i>0&&i<4)openPanel(keys[i-1]);else if(i===0)scrollTo({top:0});else if(i===4)$('#about').scrollIntoView()}
  }
  if(down?.moved){
   const stop=Math.max(1.5,Math.min(3.5,Math.round(desired()-.5)+.5));
   scrollTo({top:stop*scrollRange/3.5,behavior:stopped?'instant':'smooth'})
  }
  down=null
 };
 window.addEventListener('yhl-replay',()=>{t=0;progress=0;exitTrack.progress(0);endingAt(0);lead.progress(0);start()});resize();setStop(stopped);$('.image').hidden=true;window.stageReady()
}
setup().catch(e=>{console.error(e);still()});
