(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const vp=$('#viewport'), room=$('#room'), modal=$('#panel');
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const icon=(q,key)=>paintIcon($(q+' i'),key);
const labels={music:['vinyl','レコード箱'],study:['book','研究ノート'],game:['pad','作品'],about:['face','自己紹介']};
let context, sound=false, lastTimer, current='', lastControl=null;
const styles=['book','chibi','bean'];let style='book';
try{const saved=localStorage.getItem('room-pup');if(styles.includes(saved))style=saved}catch{}
mountDachshundPortrait($('.post-dog'),style);
const floor=$('#dog-lane'), dog=mountDachshund(floor,style);
$('.postcard').onclick=()=>{
 style=styles[(styles.indexOf(style)+1)%styles.length];
 dog.setStyle(style);mountDachshundPortrait($('.post-dog'),style);
 try{localStorage.setItem('room-pup',style)}catch{}
 tone(659,.14,.026);tone(880,.13,.016,.08);
};
function center(){
  vp.scrollLeft=(room.clientWidth-vp.clientWidth)/2;
}
center();window.addEventListener('resize',center);
function toast(message){clearTimeout(lastTimer);$('#toast').textContent=message;$('#toast').classList.add('visible');lastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),1750)}
function prepare(){
  const AC=window.AudioContext||window.webkitAudioContext;
  if(!AC)return;
  if(!context)context=new AC();
  if(context.state==='suspended')context.resume().catch(()=>{});
}
function tone(freq,len,amp=.05,lag=0,type='sine'){
  if(!sound||!context||modal.open&&current==='music')return;
  const start=context.currentTime+lag, osc=context.createOscillator(),g=context.createGain();
  osc.type=type;osc.frequency.value=freq;osc.connect(g);g.connect(context.destination);
  g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(amp,start+.012);
  g.gain.exponentialRampToValueAtTime(.0001,start+len);osc.start(start);osc.stop(start+len+.05);
}
function pluck(n){tone(n,1.3,.076,0,'triangle');tone(n*2,1,.028);tone(n*3,.4,.013)}
function ring(){tone(1568,2.9,.045);tone(2365,2.3,.016,.04);tone(2093,2.8,.028,.21);tone(3136,1.2,.009,.25)}
function setSound(on){
  sound=on;$('#sound').setAttribute('aria-pressed',on);
  $('#sound').setAttribute('aria-label',on?'部屋の音をオフにする':'部屋の音をオンにする');icon('#sound',on?'sound':'mute');
  if(on)prepare();
}
$('#sound').onclick=()=>{setSound(!sound);if(sound)ring();toast(sound?'部屋の音　ON':'部屋の音　OFF')};
let note=0;
for(const [key,fn] of Object.entries({chime:ring,guitar:()=>{pluck([293.66,369.99,440,554.37,659.25,554.37,440,369.99][note++%8])},soda:()=>{[392,493.88,659,784].forEach((n,i)=>tone(n,.19,.043,i*.09))}})){
 const btn=$('#'+key);
 btn.onclick=()=>{if(!sound)setSound(true);fn();particles(btn,key==='soda'?'o':'♪')};
}
floor.addEventListener('dogpet',()=>{tone(554,.14,.03);tone(831,.22,.032,.12)});
function particles(el,char){
 if(reduce.matches)return;
 for(let j=0;j<4;j++){
  const p=document.createElement('span');
  p.style.cssText='position:absolute;pointer-events:none;top:16%;left:43%;font:bold '+(18+Math.random()*9)+'px Dot;color:#fff6a7;text-shadow:1px 2px 0 #442337';p.textContent=char;el.append(p);
  p.animate([{transform:'translateY(0) scale(.65)',opacity:0},{opacity:1,offset:.22},{transform:'translate('+((j-1.3)*24)+'px,-80px) scale(1.2)',opacity:0}],{duration:1050,delay:j*95,easing:'ease-out',fill:'both'}).onfinish=()=>p.remove();
 }
}
const full=$('#full');
if(!document.fullscreenEnabled)full.hidden=true;
full.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){toast('この画面では全画面にできません')}};
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;icon('#full',on?'small':'full');full.setAttribute('aria-label',on?'全画面を終了':'全画面で見る');full.title=full.getAttribute('aria-label')});

// The tiny glints are painted in the coordinates of the window, independent of screen size.
const canvas=$('#light'), ctx=canvas.getContext('2d'),rand=(lo,hi)=>lo+Math.random()*(hi-lo);
const water=Array.from({length:64},()=>{const y=rand(154,201);return [rand(337,y<179?409:432),y,rand(0,9),rand(1,5)]});
const dust=Array.from({length:36},()=>[rand(85,739),rand(84,452),rand(.4,1.3),rand(0,70)]);
function spark(x,y,n,c){
 x=Math.round(x);y=Math.round(y);ctx.fillStyle=c;ctx.fillRect(x-n,y,n*2+1,1);ctx.fillRect(x,y-n-1,1,n*2+3);
 if(n>=3)ctx.fillRect(x-1,y-1,3,3);
}
// Three seabirds enter the open part of the window at different heights.
function seabird(x,y,wing) {
 const w=Math.round(wing*2);
 x=Math.round(x); y=Math.round(y);
 ctx.fillStyle='#41668f';ctx.fillRect(x-1,y,3,1);
 ctx.fillStyle='#fffef9';ctx.fillRect(x-1,y-1,3,1);
 for(const d of [-1,1]){
  ctx.fillRect(x+2*d,y-1-Math.round(w/2),1,1);
  ctx.fillRect(x+3*d-(d<0?1:0),y-w-1,2,1);
 }
}
function stars(t){
 // A pair of tiny cooperative players crossing the gap on the CRT.
 const run=t%9, p=Math.max(0,Math.min(1,(run-2.1)/1.17));
 const k=Math.max(0,Math.min(1,(run-2.6)/1.17));
 ctx.save();ctx.beginPath();ctx.rect(677,183,59,45);ctx.clip();
 const star=(x,y,c)=>{
   x=Math.round(x);y=Math.round(y);
   const mask=['...X...','..XOX..','XXOOOXX','XOOOOOX','.XOOOX.','.XOXOX.','.XX.XX.'];
   mask.forEach((row,b)=>[...row].forEach((cell,a)=>{if(cell!=='.'){ctx.fillStyle=cell==='X'?'#41284b':c;ctx.fillRect(x+a,y+b,1,1)}}));
   ctx.fillStyle='white';ctx.fillRect(x+2,y+2,1,1);
 };
 const exit=Math.max(0,run-5.55)*26, enter=Math.max(0,1.3-run)*18;
 star(688+p*31-enter+exit,212-6*p-Math.sin(p*Math.PI)*17+Math.sin(t*4),'#ff9c41');
 star(678+k*33-enter+exit,212-6*k-Math.sin(k*Math.PI)*15+Math.sin(t*4+.4),'#92f6fd');
 ctx.restore();
}
let last=0;
function glints(time){
 requestAnimationFrame(glints);
 if(reduce.matches||modal.open||document.hidden||time-last<58)return;
 last=time;const t=time*.001;ctx.clearRect(0,0,836,470);
 for(const [x,y,s,w] of water){
  const a=Math.sin(t*2.8+s*11); if(a<.35)continue;
  ctx.globalAlpha=a;ctx.fillStyle='#fffeed';ctx.fillRect(Math.round(x+Math.sin(t*1.2+s)*2),Math.floor(y),Math.round(a*w),1);
  if(a>.94&&s<1.6)spark(x,y,2,'#fff');
 }
 for(const [x,y,v,s] of dust){ctx.globalAlpha=.35+.3*Math.sin(t*v+s);ctx.fillStyle='#ffffbc';ctx.fillRect(Math.floor(x+Math.sin(t*v*.55+s)*12),Math.floor((y-t*v*3%420+420)%420+24),v>1?2:1,1)}
 for(const [x,y,d] of [[109,224,1],[177,233,4],[423,256,2.5],[359,261,6.5],[741,187,5.4],[787,265,2.9],[516,235,3.1]]){
  const k=Math.sin((t+d)*1.6);if(k>.68){ctx.globalAlpha=(k-.68)*3.1;spark(x,y,Math.round(4*ctx.globalAlpha),'#ffffb8')}
 }
 ctx.globalAlpha=1;
 // Reflected window light drifts across the wood with the curtain hem.
 const shift=room.curtainShift||0;
 if(shift>.02){
  ctx.save();
  ctx.globalAlpha=Math.max(.012,shift*.125);
  ctx.fillStyle=['#fff6b9','#ffca71','#879ddd'][Number(room.dataset.phase)||0];
  for(let j=0;j<53;j++){
   const x=Math.floor(301-j*1.3-shift*17+Math.sin(.13*j+t)*2);
   ctx.fillRect(x,370+j,Math.round(5+shift*13),1);
   ctx.fillRect(x+27,370+j,4,1)
  }
  for(let j=0;j<25;j++){const x=Math.floor(357-.84*j-shift*6);ctx.fillRect(x,253+j,12,1);ctx.fillRect(x+25,253+j,5,1)}
  ctx.restore();
 }
 const across=(t%24)*19-45;
 for(const [dx,dy] of [[0,0],[-16,-9],[-28,5]]){
  const x=across+dx;
  if(x>316&&x<542&&room.dataset.phase!=='2'){
   ctx.globalAlpha=Math.min(1,(x-316)/16,(542-x)/16);
   seabird(x,94+dy+Math.sin(x/37)*5-(x-316)*.16,Math.cos(t*4+dy));
  }
 }
 ctx.globalAlpha=1;
 stars(t);
 window.paintWeather(ctx,t);
}
requestAnimationFrame(glints);
reduce.addEventListener('change',()=>ctx.clearRect(0,0,836,470));



const box=makeRecordBox({getOpen:()=>modal.open&&current==='music',fx:action=>{if(sound)window.sleeveSound(context,action)},openPage});
room.addEventListener('breezechime',()=>{room.classList.add('gust');setTimeout(()=>room.classList.remove('gust'),1950);if(sound&&!modal.open&&!document.hidden)ring()});
const {hidePeek}=box;
const pieces=[
 {name:'Our Stars',nameJP:'アワースターズ',base:'our-stars',shots:[4,2,1,5,3],info:'ふたりの星が引き合ったり、反発したり。ひとりでは越えられない谷も、ふたりなら渡れます。'},
 {name:'カベトリス',base:'kabetoris',shots:[1,4,3,2],portrait:true,info:'壁が迫ってくる前に、落ちてくるブロックを回して積んで、穴を通れる形に。'}
];
let piece,shot=0;
const shotURL=(p,i)=>'assets/works/'+p.base+'-'+p.shots[i]+'.png';
const works=$('#works'),gal=$('#gallery');
const pickWork=(p)=>{
 piece=p;works.hidden=true;gal.hidden=false;gal.classList.toggle('portrait',!!p.portrait);
 $('.work-copy h3').textContent=p.name;$('.work-copy p').textContent=p.info;
 $('#film').replaceChildren();
 p.shots.forEach((n,i)=>{
  const thumb=document.createElement('button');const img=new Image();img.src=shotURL(p,i);img.alt='';
  thumb.append(img);thumb.setAttribute('aria-label',p.name+' の画像 '+(i+1));thumb.onclick=()=>showShot(i);$('#film').append(thumb)
 });
 showShot(0);$('#shelf').focus({preventScroll:true});
};
function showShot(i){
 shot=(i+piece.shots.length)%piece.shots.length;
 const still=$('#still');still.src=shotURL(piece,shot);still.alt=piece.name+' プレイ画面 '+(shot+1);
 if(!reduce.matches)still.animate([{opacity:.4,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:250,easing:'ease-out'});
 [...$('#film').children].forEach((b,n)=>b.setAttribute('aria-current',String(n===shot)));
}
for(const p of pieces){
 const b=document.createElement('button');b.className='work'+(p.portrait?' tall':'');
 const frame=document.createElement('span'),img=new Image();img.src=shotURL(p,0);img.alt='';
 frame.append(img);const name=document.createElement('strong');name.textContent=p.name;
 b.append(frame,name);works.append(b);b.onclick=()=>pickWork(p);
}
function showWorks(returning=false){gal.hidden=true;works.hidden=false;if(returning)works.children[pieces.indexOf(piece)]?.focus({preventScroll:true})}
$('#shelf').onclick=()=>showWorks(true);
$('#gallery .prev').onclick=()=>showShot(shot-1);$('#gallery .next').onclick=()=>showShot(shot+1);
let swipe;
for(const stage of [$('.screen-art')]){
 stage.addEventListener('pointerdown',e=>{if(e.target.closest('.skip'))return;swipe=[e.clientX,e.clientY]});
 stage.addEventListener('pointercancel',()=>swipe=null);
}
window.addEventListener('pointerup',e=>{
 if(!swipe)return;
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
 if(Math.abs(dx)<36||Math.abs(dx)<=Math.abs(dy)*1.4)return;
 const step=dx<0?1:-1;

 if(current==='game'&&!gal.hidden)showShot(shot+step);
});
function openPage(name,trigger,autoplay=false){
 current=name;hidePeek(true);if(!modal.open)lastControl=trigger;
 box.stop();
 if(name==='game')showWorks();
 $$('.page').forEach(el=>el.hidden=el.id!==name);
 paintIcon($('#panel-icon'),labels[name][0]);$('#panel-name').textContent=labels[name][1];modal.dataset.section=name;
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('.close').focus({preventScroll:true});
 if(name==='music')box.open(trigger?.dataset?.disc,autoplay);
 else{tone(660,.12,.028);tone(880,.21,.02,.075)}
}
$$('[data-open]').forEach(b=>b.onclick=()=>openPage(b.dataset.open,b));
$$('[data-disc]').forEach(b=>b.onclick=()=>{openPage('music',b,true)});
$('.close').onclick=()=>modal.close();modal.addEventListener('click',e=>{if(e.target===modal||e.target.id==='sheet')modal.close()});
modal.addEventListener('close',()=>{if(current==='music')box.close();current='';if(lastControl)lastControl.focus({preventScroll:true})});
modal.addEventListener('cancel',e=>{if(current==='game'&&!gal.hidden){e.preventDefault();showWorks(true)}});
window.addEventListener('keydown',e=>{
 if(!modal.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  const delta=e.key==='ArrowLeft'?-1:1;
  if(current==='music'){e.preventDefault();box.turn(delta,true)}
  else if(current==='game'&&!gal.hidden){e.preventDefault();showShot(shot+delta)}
 }else if(e.code==='Space'&&current==='music'&&e.target===$('.close')){e.preventDefault();box.toggle()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidePeek(true);box.stop()}});
})();
