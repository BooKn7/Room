(() => {
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const vp=$('#viewport'), room=$('#room'), modal=$('#panel'), music=$('#music');
const reduce=matchMedia('(prefers-reduced-motion: reduce)'), touch=matchMedia('(hover:none)');
const icon=(q,key)=>paintIcon($(q+' i'),key);
const labels={music:['vinyl','レコード棚'],study:['book','研究ノート'],game:['pad','作品'],about:['face','自己紹介']};
let context, sound=false, lastTimer, current='', index=0, hovering=false, lastControl=null;
mountDachshundPortrait($('.post-dog'));
const floor=$('#dog-lane'), dog=mountDachshund(floor);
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
 for(const [x,y,d] of [[109,224,1],[177,233,4],[423,256,2.5],[359,261,6.5],[741,187,5.4],[787,265,2.9],[496,60,.6],[516,235,3.1]]){
  const k=Math.sin((t+d)*1.6);if(k>.68){ctx.globalAlpha=(k-.68)*3.1;spark(x,y,Math.round(4*ctx.globalAlpha),'#ffffb8')}
 }
 ctx.globalAlpha=1;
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


// The square printed jacket occupies the centre of the official 16:9 release artwork.
const coverNodes=tracks.map(()=>[]),prints=[];
function addPrint(n,el){
 const c=document.createElement('canvas');c.width=c.height=120;c.className='pixel-cover';el.append(c);
 coverNodes[n].push(c);return c;
}
function drawPrint(n,el){
 const image=prints[n];if(!image)return;
 const g=el.getContext('2d'),w=image.naturalWidth,h=image.naturalHeight,edge=Math.round(w*9/16);
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
 g.drawImage(image,(w-edge)/2,(h-edge)/2,edge,edge,0,0,el.width,el.height);
}
const rack=$('#singles'),spot=$('.spot.music'),glimpse=$('#glimpse'),screen=$('#screen'),playBtn=$('#play');
const miniDisc=addPrint(0,glimpse.querySelector('.vinyl').appendChild(document.createElement('b')));
let video=null,session=0,loading=false,ytRequested=false,playing=false,armed=false,hoverTimer,leaving,playTimer,swipedAt=0,ytTimer;
const sleeves=tracks.map((track,i)=>{
 const btn=document.createElement('button');btn.type='button';btn.className='album';
 btn.innerHTML='<span class="vinyl"><b></b></span><span class="cover"></span>';
 addPrint(i,btn.querySelector('.cover'));addPrint(i,btn.querySelector('b'));
 btn.onclick=()=>{if(Date.now()-swipedAt<330)return;if(index===i)togglePreview();else select(i,true)};
 btn.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||i!==index||armed||playing||current!=='music')return;
  clearTimeout(playTimer);playTimer=setTimeout(()=>{if(!armed&&index===i&&current==='music')startPreview()},580);
 };
 btn.onpointerleave=()=>clearTimeout(playTimer);
 $('#sleeves').append(btn);
 const thumb=document.createElement('button');thumb.title=track.artist+'「'+track.title+'」';thumb.setAttribute('aria-label',thumb.title);
 addPrint(i,thumb);thumb.onclick=()=>select(i,true);rack.append(thumb);
 return btn
});
function fetchJackets(){
 tracks.forEach((track,n)=>{
  const img=new Image();img.referrerPolicy='strict-origin-when-cross-origin';
  const show=()=>{prints[n]=img;coverNodes[n].forEach(c=>drawPrint(n,c));if(n===index)syncPeek()};
  img.onload=show;
  img.onerror=()=>{coverNodes[n].forEach(c=>{const g=c.getContext('2d');g.fillStyle=['#1d3d57','#b67b3a','#635a81','#285072','#75473f'][n];g.fillRect(0,0,c.width,c.height);g.fillStyle='#ffedc6';g.font='bold 12px Dot';g.fillText(track.artist,5,49,86)})};
  img.src='https://i.ytimg.com/vi/'+track.cover+'/hqdefault.jpg';
 });
}
function syncPeek(){
 $('#peek-name').textContent=tracks[index].title;$('#peek-artist').textContent=tracks[index].artist;
 drawPrint(index,$('#sleeve-pic'));drawPrint(index,miniDisc);
}
function selectionState(){
 const t=tracks[index];
 music.classList.toggle('playing',playing);
 const label=loading?'読込中…':playing?'一時停止':armed?'再生':'30秒聴く';
 icon('#play',playing?'pause':'play');$('#play span').textContent=label;playBtn.setAttribute('aria-label',label);
 sleeves[index].setAttribute('aria-label',t.title+'・'+label);
}
function stop(){
 session++;clearTimeout(playTimer);clearTimeout(ytTimer);
 if(video){try{video.destroy()}catch{} video=null}
 screen.hidden=true;screen.classList.remove('sample');$('#broadcast').replaceChildren();music.classList.remove('listening');
 armed=false;playing=false;loading=false;setIssue('');selectionState();
}
function setIssue(message){$('#error').textContent=message;$('#error').hidden=!message}
// Keep the time link in place if the official player only offers a fixed preview.
let previewAPI;
function samplePlayer(t){
 stop();const n=session;
 const fallback=()=>{if(n===session)startPreview(t.intro?'intro':'alternate')};
 armed=true;loading=true;selectionState();
 music.classList.add('listening');screen.classList.add('sample');screen.dataset.source='試聴版　約30秒';screen.hidden=false;
 const node=document.createElement('div');$('#broadcast').replaceChildren(node);
 if(!previewAPI){
  previewAPI=new Promise((resolve,reject)=>{
   window.onSpotifyIframeApiReady=resolve;
   const tag=document.createElement('script');tag.src='https://open.spotify.com/embed/iframe-api/v1';
   tag.onerror=()=>{previewAPI=null;reject()};document.head.append(tag)
  })
 }
 ytTimer=setTimeout(fallback,8000);
 previewAPI.then(api=>{
  if(n!==session)return;
  api.createController(node,{width:'100%',height:152,uri:'spotify:track:'+t.preview},c=>{
   if(n!==session){c.destroy();return}
   video={destroy:()=>c.destroy(),pauseVideo:()=>c.pause(),playVideo:()=>c.resume()};
   let advanced=false;
   c.addListener('ready',()=>{
    if(n!==session)return;
    clearTimeout(ytTimer);loading=false;selectionState();c.play();
   });
   c.addListener('playback_update',e=>{
    if(n!==session)return;
    const {position,duration,isPaused,isBuffering}=e.data;
    if(position>0)advanced=true;
    if(position>=30000||advanced&&isPaused&&(position===0||duration-position<350)){stop();return}
    const next=!isPaused&&!isBuffering;
    if(next!==playing){playing=next;loading=false;selectionState()}
   });
  })
 }).catch(fallback);
}
function startPreview(mode='preferred'){
 if(current!=='music')return;
 stop();const n=session;const t=tracks[index];
 if(location.protocol==='file:'){setIssue('試聴は公開ページでご利用ください。原曲のリンクからも聴けます。');return}
 const studio=mode==='preferred'&&t.studio;
 const clip=studio|| (mode==='intro'?{video:t.video,start:0,end:30,caption:'冒頭の30秒'}:t);
 screen.dataset.source=clip.caption;
 loading=true;
 const fail=()=>{
  if(session!==n)return;
  if(t.preview&&mode==='preferred'){samplePlayer(t);return}
  if(t.intro&&mode!=='intro'){startPreview('intro');return}
  stop();
  if(t.live){
   const a=document.createElement('a');a.href=t.live;a.target='_blank';a.rel='noreferrer';a.textContent='アラフェスの「Rain」をYouTubeで聴く ↗';
   setIssue('ここでは再生できません。');$('#error').append(a);
  }else setIssue('ここでは再生できません。原曲のリンクから聴けます。');
 };
 music.classList.add('listening');screen.hidden=false;armed=true;selectionState();
 const player=document.createElement('div');$('#broadcast').replaceChildren(player);
 const mount=()=>{
  if(n!==session||!armed)return;
  clearTimeout(ytTimer);
  // A music video may have a pre-roll before the first playback event.
  ytTimer=setTimeout(fail,!clip.start?60000:mode==='preferred'?5500:12000);
  video=new YT.Player(player,{width:'100%',height:'100%',videoId:clip.video,playerVars:{
    start:clip.start,end:clip.end,playsinline:1,autoplay:1,rel:0,origin:location.origin,controls:1
   },events:{
    onReady:e=>{if(session!==n)return;e.target.setVolume(42);e.target.playVideo()},
    onAutoplayBlocked:()=>{if(session!==n)return;clearTimeout(ytTimer);loading=false;selectionState();setIssue('画面の再生ボタンを押すと試聴できます。')},
    onStateChange:e=>{if(session!==n)return;
     if(e.data===1){clearTimeout(ytTimer);loading=false;playing=true;setIssue(mode==='intro'?'途中から再生できなかったので、冒頭から流しています。':'');selectionState()}
     if(e.data===2){clearTimeout(ytTimer);loading=false;playing=false;selectionState()}
     if(e.data===0){stop()}
    },
    onError:fail
   }});
 };
 if(window.YT&&YT.Player)mount();
 else{
  window.onYouTubeIframeAPIReady=mount;
  if(!ytRequested){ytRequested=true;const tag=document.createElement('script');tag.src='https://www.youtube.com/iframe_api';tag.onerror=()=>{ytRequested=false;fail()};document.head.append(tag)}
  ytTimer=setTimeout(()=>{if(session===n){ytRequested=false;fail()}},7000);
 }
}
function togglePreview(){
 if(!armed){startPreview();return}
 if(loading||!video?.playVideo){stop();return}
 if(playing)video.pauseVideo();else video.playVideo();
}
function select(i,autoplay=false){
 stop();index=(i+tracks.length)%tracks.length;const t=tracks[index];
 sleeves.forEach((btn,n)=>{
  const slot=(n-index+tracks.length)%tracks.length, pos=slot>tracks.length/2?slot-tracks.length:slot;
  btn.dataset.slot=String(pos);btn.tabIndex=Math.abs(pos)>1?-1:0;btn.setAttribute('aria-label',tracks[n].title+'を選ぶ');
  rack.children[n].setAttribute('aria-current',String(index===n));
 });
 $('#artist').textContent=t.artist+'　/　'+t.album;
 $('#track').textContent=t.title;$('#listen').href=t.song;$('#official').href=t.official;
 $('#listen').textContent=['原曲 1:03 から','原曲 2:14 から','原曲を聴く','原曲 2:44 から','原曲 1:00 から'][index];
 $('#screen').dataset.source=t.caption;
 syncPeek();selectionState();if(autoplay)startPreview();
}
select(0);fetchJackets();
$('.prev').onclick=()=>select(index-1,true);$('.next').onclick=()=>select(index+1,true);playBtn.onclick=togglePreview;
function peek(){
 if(touch.matches||modal.open||vp.clientWidth<room.clientWidth-2||innerHeight<535)return;
 clearTimeout(leaving);hovering=true;
 const r=spot.getBoundingClientRect();
 glimpse.style.left=r.left+r.width/2+'px';glimpse.style.top=r.top+Math.min(50,r.height/5)+'px';
 glimpse.classList.add('visible');spot.querySelector('.rising').style.opacity='0';
}
function hidePeek(instant=false){
 clearTimeout(hoverTimer);clearTimeout(leaving);
 const end=()=>{hovering=false;glimpse.classList.remove('visible');spot.querySelector('.rising').style.opacity=''};
 if(instant)end();else leaving=setTimeout(end,150);
}
spot.addEventListener('pointerenter',e=>{if(e.pointerType!=='mouse')return;clearTimeout(leaving);if(!hovering)hoverTimer=setTimeout(peek,480)});
spot.addEventListener('pointerleave',()=>hidePeek());glimpse.addEventListener('pointerenter',()=>clearTimeout(leaving));
glimpse.addEventListener('pointerleave',()=>hidePeek());
glimpse.onclick=()=>openPage('music',spot,true);
window.addEventListener('resize',()=>hidePeek(true));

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
for(const stage of [$('#crate'),$('.screen-art')]){
 stage.addEventListener('pointerdown',e=>{if(e.target.closest('.skip'))return;swipe=[e.clientX,e.clientY]});
 stage.addEventListener('pointercancel',()=>swipe=null);
}
window.addEventListener('pointerup',e=>{
 if(!swipe)return;
 const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
 if(Math.abs(dx)<36||Math.abs(dx)<=Math.abs(dy)*1.4)return;
 swipedAt=Date.now();const step=dx<0?1:-1;
 if(current==='music')select(index+step,true);
 if(current==='game'&&!gal.hidden)showShot(shot+step);
});
function openPage(name,trigger,autoplay=false){
 current=name;hidePeek(true);if(!modal.open)lastControl=trigger;
 stop();
 if(name==='game')showWorks();
 $$('.page').forEach(el=>el.hidden=el.id!==name);
 paintIcon($('#panel-icon'),labels[name][0]);$('#panel-name').textContent=labels[name][1];modal.dataset.section=name;
 if(!modal.open)modal.showModal();modal.scrollTop=0;$('.close').focus({preventScroll:true});
 if(name==='music')select(index,autoplay);
 else{tone(660,.12,.028);tone(880,.21,.02,.075)}
}
$$('[data-open]').forEach(b=>b.onclick=()=>openPage(b.dataset.open,b));
$$('[data-disc]').forEach(b=>b.onclick=()=>{index=Number(b.dataset.disc);openPage('music',b,true)});
$('.close').onclick=()=>modal.close();modal.addEventListener('click',e=>{if(e.target===modal||e.target.id==='sheet')modal.close()});
modal.addEventListener('close',()=>{current='';stop();if(lastControl)lastControl.focus({preventScroll:true})});
modal.addEventListener('cancel',e=>{if(current==='game'&&!gal.hidden){e.preventDefault();showWorks(true)}else if(current==='music'&&armed){e.preventDefault();stop()}});
window.addEventListener('keydown',e=>{
 if(!modal.open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  const delta=e.key==='ArrowLeft'?-1:1;
  if(current==='music'){e.preventDefault();select(index+delta,true)}
  else if(current==='game'&&!gal.hidden){e.preventDefault();showShot(shot+delta)}
 }else if(e.code==='Space'&&current==='music'&&e.target===$('.close')){e.preventDefault();togglePreview()}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){hidePeek(true);if(playing)video?.pauseVideo?.()}});
})();
