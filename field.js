import * as T from './v3/vendor/three.module.min.js';
// Render the original interleaved portrait in the gallery's WebGL context.
// Sample a single glyph mask once. Every logo point has a persistent portrait destination.
function letterTargets(count){
 const mask=document.createElement('canvas');mask.width=640;mask.height=360;
 const ctx=mask.getContext('2d');
 ctx.font='italic 268px A';ctx.textAlign='center';ctx.letterSpacing='-8px';
 ctx.fillText('YHL',294,300);
 const pixels=ctx.getImageData(0,0,640,360).data;
 const indices=[];
 let l=640,r=0,top=360,bottom=0;
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]<128)continue;
  const j=i/4,x=j%640,y=Math.floor(j/640);
  indices.push(j);l=Math.min(l,x);r=Math.max(r,x);top=Math.min(top,y);bottom=Math.max(bottom,y)
 }
 const coords=new Float32Array(count*2);
 for(let n=0;n<count;n++){
  const i=indices[Math.floor(((n*.61803398875)%1)*indices.length)];
  coords[2*n]=(i%640-(l+r)/2)/(bottom-top);
  coords[2*n+1]=((top+bottom)/2-Math.floor(i/640))/(bottom-top)
 }
 return new T.BufferAttribute(coords,2)
}
function createPortrait(world,raw){
 const V=(x,y)=>new T.Vector2(x,y);
 const geo=new T.BufferGeometry(),buffer=new T.InterleavedBuffer(raw,6);
 geo.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0));
 geo.setAttribute('normal',new T.InterleavedBufferAttribute(buffer,3,3));
 geo.setAttribute('letter',letterTargets(buffer.count));
 const u={phase:openingPhase,travel:{value:0},time:{value:0},size:{value:1},origin:{value:V(0,0)},scale:{value:V(1,1)},cursor:{value:V(9,9)},turn:{value:V(0,0)},weights:{value:new T.Vector3(1,0,0)},scatter:{value:0},scroll:{value:0},hit:{value:0}};
 const material=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,depthTest:false,blending:T.AdditiveBlending,
 vertexShader:`
 attribute vec2 letter;
 uniform float time,size,scatter,scroll,hit,phase,travel;
 uniform vec2 origin,scale,cursor,turn;
 uniform vec3 weights;
 varying vec4 ink;
 float random(float p){return fract(sin(p)*43758.5453);}
 mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
 void main(){
 float id=float(gl_VertexID);
 vec3 r=vec3(random(id*.17),random(id*.39+3.),random(id*.71));
 float a=r.x*6.283185, k=r.y-.5, f=r.z-.5;
 float tm=time;
 // The trail moves out to the gallery margins, leaving the films clear.
 if(travel>=.98){
  float x=fract(r.x+tm*.012)*2.-1.;
  float side=step(.5,r.y)*2.-1.;
  float trace=sin(x*3.2+tm*.48+side)*.055+cos(x*6.2-tm*.43+f*.55)*.029;
  float y=side*(.81+trace+f*(.07+.14*abs(x)))+.012*sin(tm+a);
  float finish=smoothstep(3.55,4.46,travel);
  float flow=smoothstep(.98,1.38,travel)*mix(1.,.72,finish);
  y=mix(y,-.84+.1*sin(x*4.+tm*.55+side*.42)+f*.11,finish);
  gl_Position=vec4(x,y,0.,1.);
  gl_PointSize=size*(.68+1.55*pow(r.z,5.));
  ink=vec4(mix(vec3(.1,.38,1.),vec3(.24,1.,.94),r.y),flow*(.22+.48*r.x)*(.5+.5*sin(x*4.+tm*.67+side)));
  return;
 }
 vec3 p=position,n=normal;
 float yaw=-.43+.19*sin(tm*.45)+turn.x*.58+scroll*1.7;
 p.xz=rot(yaw)*p.xz;n.xz=rot(yaw)*n.xz;
 p.yz=rot(.06+turn.y*.19)*p.yz;n.yz=rot(.06+turn.y*.19)*n.yz;
 p+=n*(.009*sin(p.y*10.+p.x*5.-tm*1.4));
 float edge=pow(1.-abs(n.z),2.);
 float light=max(0.,dot(n,normalize(vec3(-.8,.75,.38))));
 float shine=.5+.5*sin(9.*p.y+3.*p.x-tm*1.65);
 float density=(.16+.77*light+.82*edge+.25*pow(shine,9.))*smoothstep(-.13,.2,n.z)*smoothstep(-.78,-.16,p.y);
 vec3 cyan=vec3(.12,.96,.86),blue=vec3(.115,.34,1.);
 vec3 color=mix(blue,cyan,smoothstep(-.32,.76,p.y-.44*p.x));
 color=mix(color,vec3(.83,1.,1.),light*light*.8);
 float band=mod(id,7.);
 float x=(r.x-.5)*3.36;
 float b=band*.63;
 float curve=.32*sin(x*2.7+tm*.76+b)+.13*cos(x*5.-tm*.93+b);
 vec3 wave=vec3(x,curve+.18+f*.085+.22*k*cos(x*4.+b+tm),k*.8);
 vec3 initials=vec3(letter*1.13, .12*k);
 initials.xz=rot(.25*sin(tm*.66)+turn.x*.42)*initials.xz;
 initials.y+=.16+.018*sin(6.*letter.x+tm);
 p=p*weights.x+wave*weights.y+initials*weights.z;
 color=mix(mix(blue,cyan,.5+.5*cos(b+tm*.38)),color,weights.x);
 density=mix(.39+.31*r.y,density,weights.x);
 float dust=0.;
 if(mod(id,5.)<1.){
  float j=floor(r.y*10.)/10.;
  float s=fract(r.x+tm*(.022+.01*j));
  x=s*4.6-2.3;
  float y=.38*sin(x*1.53+tm*.47+j*.92)+.26*x-.22+.07*sin(x*4.4+j*5.-tm*.5);
  p=vec3(x,y+f*(.07+.15*abs(x))+.08*j,cos(x*2.+j)*.8);
  density=(.12+.33*r.z)*smoothstep(0.,.24,s)*(1.-smoothstep(.77,1.,s));
  color=mix(blue,cyan,j);dust=1.;
  if(mod(id,15.)<1.){
   p.y=y+.032*j+f*.014;
   density*=2.5;color=mix(color,vec3(.68,1.,1.),.38);
  }
  if(mod(id,25.)<1.){
   p=vec3(5.*k,3.*f+.08*sin(tm+a),cos(a));density=.12+.38*pow(r.x,5.);color=vec3(.44,.78,1.);
  }
 }
 float burst=scatter+scroll*.82;
 p.xy=rot(burst*(1.+r.y))*p.xy+vec2(cos(a),sin(a))*burst*(.12+1.4*r.z);
 p.y+=.017*sin(tm*.93);
 vec2 delta=p.xy-cursor;
 float near=1.-smoothstep(.01,.37,length(delta));
 p.xy+=delta*near*1.18+near*.04*vec2(cos(a+tm),sin(a+tm));
 float ripple=hit*sin(24.*length(delta)-tm*7.);
 p.xy+=delta*ripple*.11;
 gl_Position=vec4(origin+p.xy*scale,0.,1.);
 gl_PointSize=size*(1.+r.y*r.y*1.45+near*1.6+dust*pow(r.z,10.)*3.4);
 ink=vec4(color+near*.56+abs(ripple)*.45,density*1.32*(1.-scroll)*(.75+.25*r.x));
 if(phase<2.4){
  float gather=smoothstep(.0,.54,phase-.19*r.y);
  float release=smoothstep(.83,1.96,phase-.32*r.x-.10*letter.x);
  float flare=sin(release*3.14159265);
  vec2 mark=letter*scale*.49;
  vec2 tide=vec2(k*2.6,.17*sin(k*7.+phase*3.8)+.045*cos(k*17.+time)+.23*f);
  vec2 start=mix(tide,mark,gather);
  start+=scale*vec2(cos(a),sin(a))*(1.-gather)*r.z*.18;
  float motes=step(19000.,id);
  start=mix(start,tide+vec2(.0,.2*sin(a+tm)),motes);
  vec2 drift=vec2(cos(a+release*4.),sin(a+release*4.))*(.18+.66*r.y);
  drift.y+=.13*sin(letter.x*6.+release*4.);
  gl_Position.xy=mix(start,gl_Position.xy,release)+drift*scale*flare;
  gl_PointSize=mix(size*(.92+1.06*r.z),gl_PointSize,release);
  vec3 shineColor=mix(vec3(.09,.42,1.),vec3(.35,1.,.92),smoothstep(-.48,.47,letter.y+.24*letter.x));
  vec4 lightMark=vec4(shineColor,mix(.68,.042*pow(r.z,2.),motes));
  ink=mix(lightMark,ink,release);
 }
 }`,
 fragmentShader:`varying vec4 ink;
 void main(){vec2 uv=gl_PointCoord-.5;float d=dot(uv,uv)*4.;if(d>1.)discard;
 gl_FragColor=vec4(ink.rgb,ink.a*(1.-smoothstep(.0,1.,d)));}`});
 const cloud=new T.Points(geo,material);cloud.frustumCulled=false;cloud.renderOrder=9;world.add(cloud);

 // Share the portrait buffer and shaders, with a separate draw range per panel.
 function makePanel(wave){
  const surface=new T.WebGLRenderTarget(960,720,{depthBuffer:false});
  const scene=new T.Scene(),geometry=new T.BufferGeometry();
  for(const [name,attr] of Object.entries(geo.attributes))geometry.setAttribute(name,attr);
  geometry.setDrawRange(0,wave?32000:buffer.count);
  const panelUniforms={...u,phase:{value:2.4},travel:{value:0},scroll:{value:0},
   origin:{value:V(0,wave?-.17:-.19)},scale:{value:V(.75,1)},size:{value:wave?1.76:1.58},
   weights:{value:new T.Vector3(+!wave,+wave,0)},turn:{value:V(0,0)},cursor:{value:V(9,9)},scatter:{value:0}};
  const points=new T.Points(geometry,new T.ShaderMaterial({
   vertexShader:material.vertexShader,fragmentShader:material.fragmentShader,uniforms:panelUniforms,
   transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending
  }));
  points.frustumCulled=false;scene.add(points);
  return {texture:surface.texture,draw(renderer,camera,mouse){
   panelUniforms.turn.value.copy(mouse);
   renderer.setRenderTarget(surface);renderer.render(scene,camera);renderer.setRenderTarget(null)
  }}
 }
 const bust=makePanel(false),pulse=makePanel(true);
 let budget=95000;
 const button=$('#morph'),point=V(9,9),eyes=V(0,0);
 let mode=0,morph;
 function change(){
  mode=(mode+1)%3;
  button.setAttribute('aria-label','切换粒子形态，当前为'+['人像','声波','YHL'][mode]);
  const end={x:+(mode===0),y:+(mode===1),z:+(mode===2)};
  morph?.kill();
  morph=gsap.timeline().to(u.scatter,{value:.31,duration:.42,ease:'power2.inOut'})
   .to(u.scatter,{value:0,duration:.83,ease:'power3.out'})
   .to(u.weights.value,{...end,duration:1.12,ease:'power3.inOut'},0);
  window.chime?.(330)
 }
 button.onclick=change;
 return {
  bust,pulse,
  resize(w,h,ratio){
   const mobile=w<=760,unit=mobile?Math.min(w*.48,h*.29):Math.min(w*.31,h*.52);
   u.size.value=ratio*Math.max(1.06,unit/258);
   u.origin.value.set(mobile?.08:.4,mobile?-.34:-.17);
   u.scale.value.set(unit*2/w,unit*2/h);
   budget=mobile?57000:95000
  },
  update(time,dt,travel,target,hover,stopped){
   u.time.value=time;
   cloud.visible=true;
   u.travel.value=travel;
   geo.setDrawRange(0,travel<.98?budget:9300);
   button.hidden=stopped||travel>.18;
   if(travel>=.98)return;
   if(stopped)morph?.progress(1);
   u.scroll.value=T.MathUtils.smoothstep(travel,0,.98);
   eyes.copy(target).multiplyScalar(2);
   if(hover)point.copy(eyes).sub(u.origin.value).divide(u.scale.value);
   else point.set(9,9);
   u.cursor.value.lerp(point,stopped?1:1-Math.exp(-dt*16));
   u.turn.value.lerp(eyes,stopped?1:1-Math.exp(-dt*5));
  },
  replay(){
   morph?.kill();mode=0;u.weights.value.set(1,0,0);
   button.setAttribute('aria-label','切换粒子形态，当前为人像');
   u.scatter.value=0
  }
 }
}
async function setup(){
 const canvas=$('#scene'),screen=$('.screen'),home=$('#home');
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
 const world=new T.Scene(),cam=new T.Camera();
 const binary='portrait-surface.bin';
 const points=fetch(window.localMedia?.[binary]||binary).then(r=>{
  if(!r.ok)throw Error('Portrait unavailable');
  return r.arrayBuffer()
 });
 // Gallery media can finish decoding while the logo is assembling.
 const urls=[null,null,covers[1],covers[2],'assets/travel-02.webp'];
 const images=urls.map(url=>{
  if(!url)return null;
  const image=new Image();
  image.src=window.localMedia?.[url]||url;
  return image
 });
 const [bytes]=await Promise.all([points,document.fonts.load('140px A')]);
 const photos=images.map(()=>{
  const texture=new T.Texture();
  texture.minFilter=T.LinearFilter;texture.generateMipmaps=false;
  return texture
 });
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
  float y=idx==2.||idx==3.?1.:.55;
  uv+=vec2(.5,clamp(y,.5*min(1.,1./m),1.-.5*min(1.,1./m)));
  vec2 delta=screenUV-mouse;delta.x*=ratio;
  float d=length(delta);
  float rad=1.-smoothstep(0.,.27,d);
  float hoop=1.-smoothstep(.001,.023,abs(d-.147));
  float lens=power*(1.-blend)*hoop*.19;
  uv+=delta*lens*.23;
  uv+=delta*rad*.065*power;
  uv=(uv-.5)*.969+.5+mouse*.014;

  if(idx==4.){
   vec2 scale=vec2(min(1.,m),min(1.,1./m));
   uv=(st-.5)*scale+vec2(.5,.5+.07*(1.-scale.y));
  }
  vec4 pic=texture2D(img,uv);
  vec3 col=mix(vec3(.19,.2,.195),pic.rgb,pic.a);
  if(idx<=1.){
   vec2 q=(st-.5)*vec2(panelRatio,1.);
   vec2 pt=q*vec2(.75,1.)+.5;
   if(idx<0.)pt=vec2(1.-pt.x,1.-pt.y);
   pt+=mouse*.015+delta*rad*.075*power;
   float inside=1.-smoothstep(.485,.5,abs(pt.x-.5));
   vec3 dots=texture2D(img,pt).rgb;
   col=vec3(.012,.033,.063)+vec3(.012,.087,.127)*exp(-dot(q,q)*5.);
   col+=dots*inside*(1.44+rad*power*.55);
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
  gl_FragColor=vec4(col+(grit-.5)*.033,1.)*smoothstep(.22,.84,travel);
 }`;
 const films=[null,'noodles','bin'].map(name=>{
  if(!name)return null;
  const video=document.createElement('video'),url='reels/'+name+'.mp4';
  video.muted=true;video.loop=true;video.playsInline=true;video.preload='metadata';
  video.src=window.localMedia?.[url]||url;
  return video
 });
 const movieTextures=films.map(video=>video&&new T.VideoTexture(video));
 let playing=-1,settled=0,lastAim=-1;
 function selectFilm(index){
  if(index===playing)return;
  films.forEach((v,i)=>{if(!v)return;if(i===index)v.play().catch(()=>{});else v.pause()});
  playing=index
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)selectFilm(-1)});
 new MutationObserver(()=>{if(dialog.open)selectFilm(-1)}).observe(dialog,{attributes:true,attributeFilter:['open']});
 const portrait=createPortrait(world,new Float32Array(bytes));
 const planes=[];
 for(let i=-1;i<=4;i++){
  const k=i<0?1:i;
  const mat=new T.ShaderMaterial({uniforms:{...u,dissolve:{value:0},clipRatio:{value:i===3?290/512:16/9},clip:{value:movieTextures[i-1]||photos[k]},img:{value:photos[k]},idx:{value:i},aspect:{value:1}},vertexShader,fragmentShader,depthTest:false,depthWrite:false});
  const upload=()=>{
   photos[k].image=images[k];photos[k].needsUpdate=true;
   mat.uniforms.aspect.value=images[k].naturalWidth/images[k].naturalHeight;
   start()
  };
  if(i<=1){
   mat.uniforms.img.value=i===0?portrait.bust.texture:portrait.pulse.texture;
   mat.uniforms.aspect.value=4/3;
  }else images[k].decode().then(upload).catch(()=>{
   images[k].onload=upload;images[k].src='assets/blue-portrait.jpg'
  });
  const mesh=new T.Mesh(grid,mat);mesh.frustumCulled=false;world.add(mesh);planes.push(mesh)
 }
 const morphButton=$('#morph');
 let stopped=motion.matches,active=true,frame=0,last=0,t=0,progress=0,down=null,hover=false,current=-1;
 const target=new T.Vector2(),pause=$('#pause'),info=$('.info'),focus=$('#focusProject');
 u.mouse.value.set(0,0);
 const lead=gsap.timeline({paused:true}).to('.blueLead,.downCue',{autoAlpha:0,y:-32,duration:.48,ease:'power1.out'},0).to('.info,.openList,.dragCue',{autoAlpha:1,duration:.3},.7);
 function stride(){
  const f=Math.min(1,Math.max(0,(u.ratio.value-.75)/.4));
  return .758-.326*f*f*(3-2*f)
 }
 const desktop=matchMedia('(min-width:801px) and (prefers-reduced-motion:no-preference)');
 let lastPortrait=-1,scrollRange=1,longTake=false,screenHeight=1;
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
  // The final ambient thread needs fewer updates than the draggable gallery.
  if(!stopped&&progress>=4.5&&desired()>=4.5&&now-last<32){start();return}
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
  const cursor=progress<=1?(!morphButton.hidden&&Math.abs(target.x-.2)<.18&&Math.abs(target.y)<.37?'pointer':'crosshair'):progress>=3.55?'auto':down?.moved?'grabbing':over?'pointer':'grab';
  if(canvas.style.cursor!==cursor)canvas.style.cursor=cursor;
  const aim=locked&&over&&hovered>0?hovered:-1;
  if(aim!==lastAim){lastAim=aim;settled=0}
  settled=aim>=0?settled+dt:0;
  selectFilm(settled>.36?aim:-1);
  for(let j=0;j<3;j++){
   const fade=planes[j+2].material.uniforms.dissolve;
   const show=playing===j&&films[j].readyState>=2;
   fade.value+=((show?1:0)-fade.value)*(stopped?1:1-Math.exp(-dt*(show?6:11)))
  }
  portrait.update(t,dt,progress,target,hover,stopped);
  const amount=1-T.MathUtils.smoothstep(progress,.22,.84);
  if(lastPortrait!==amount){
   lastPortrait=amount;screen.style.setProperty('--portrait',amount)
  }
  planes.forEach((p,i)=>p.visible=progress>.22&&!!p.material.uniforms.img.value.image&&Math.abs(i-1-Math.max(0,progress-.5))<2.25);
  if(planes[1].visible)portrait.bust.draw(renderer,cam,u.mouse.value);
  if(planes[2].visible||planes[0].visible)portrait.pulse.draw(renderer,cam,u.mouse.value);
  renderer.render(world,cam);
  if(!stopped)start()
 }
 function start(){if(!frame&&active&&!document.hidden&&!dialog.open)frame=requestAnimationFrame(render)}
 function resize(){
  const w=screen.clientWidth,h=screen.clientHeight,dpr=Math.min(devicePixelRatio,1.65,Math.sqrt(3300000/(w*h)));
  longTake=desktop.matches&&!stopped;
  document.body.classList.toggle('longTake',longTake);
  screenHeight=h;scrollRange=Math.max(1,home.offsetHeight-h*(longTake?2:1));
  portrait.resize(w,h,dpr);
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
  if(down&&!morphButton.hidden&&Math.abs(e.clientX-down.x)<6&&Math.abs(scrollY-down.y)<6){
   const r=morphButton.getBoundingClientRect();
   if(e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)morphButton.click()
  }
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
 window.addEventListener('yhl-replay',()=>{portrait.replay();t=0;progress=0;exitTrack.progress(0);endingAt(0);lead.progress(0);start()});resize();setStop(stopped);$('.image').hidden=true;window.stageReady()
}
setup().catch(e=>{console.error(e);still()});
