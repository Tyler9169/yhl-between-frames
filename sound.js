// A slow fifth and short, tuned cues. No audio context until opt-in.
const sound=$('#audio');
let ctx,mix,on=false;
function tone(freq,duration,level,delay=0,end=freq){
 const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime+delay;
 o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(end,t+duration);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.018);g.gain.exponentialRampToValueAtTime(.0001,t+duration);
 o.connect(g).connect(mix);o.start(t);o.stop(t+duration+.01)
}
window.chime=f=>{if(on){tone(f,.65,.075);tone(f*1.5,.9,.035,.053);tone(f/2,.4,.09,0,f)}};
sound.onclick=async()=>{
 if(!ctx){
  ctx=new AudioContext();mix=ctx.createGain();mix.gain.value=0;mix.connect(ctx.destination);
  for(const freq of [110,164.81,220.21]){
   const o=ctx.createOscillator(),g=ctx.createGain(),lfo=ctx.createOscillator(),amount=ctx.createGain();
   o.frequency.value=freq;g.gain.value=.013;amount.gain.value=.009;lfo.frequency.value=freq/1800;
   lfo.connect(amount).connect(g.gain);o.connect(g).connect(mix);o.start();lfo.start()
  }
 }
 on=!on;
 if(on)await ctx.resume();
 mix.gain.setTargetAtTime(on?.72:0,ctx.currentTime,.06);
 sound.setAttribute('aria-pressed',on);sound.setAttribute('aria-label',on?'关闭声音':'开启声音');
 sound.querySelector('span').textContent=on?'声音开':'声音关';
 if(on)chime(440)
};
document.addEventListener('visibilitychange',()=>{if(ctx&&on)document.hidden?ctx.suspend():ctx.resume()});
document.querySelectorAll('.project,.links a,header button').forEach((a,i)=>{
 a.onpointerenter=e=>{if(on&&e.pointerType==='mouse')tone([440,554.37,659.25,880][i%4],.32,.038)};
});
document.addEventListener('click',e=>{
 if(on&&e.target.closest('a,button')&&!e.target.closest('#audio')){
  if(e.target.closest('#pause,.project'))chime(e.target===pauseButton?220:329.63);
  else tone(740,.19,.045,0,370)
 }
});
const pauseButton=$('#pause');
if(location.protocol==='file:'){
 const offline=document.createElement('script');offline.src='offline-field.js';document.head.append(offline)
}else import('./field.js?v=points4').catch(still);
let lastTick=0;
