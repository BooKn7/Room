/* A sleeve moves over the front lip, then drops to the back of the stack. */
function makeRecordBox({getOpen,fx,openPage}){
 const $=s=>document.querySelector(s), rack=$('#sleeves'), music=$('#music'), crate=$('#crate'), sample=$('#sample');
 const spot=$('.spot.music'),glimpse=$('#glimpse'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let at=0,token=0,controller,api,stageTimer,previewTimer,leaveTimer,failedTimer,hovering=false,locked=false,freezeUntil=0;
 let scroll=0,latest=0,lastWheel=0,swipe=null,ignore=0,hoverTimer,exitTimer;
 const mod=n=>(n+tracks.length)%tracks.length;
 drawRecordCase();
 function artwork(track){
  return 'assets/covers/'+track.art+'.webp';
 }
 function printSleeve(parent,track){
  const picture=document.createElement('img');
  picture.className='pixel-cover';
  picture.draggable=false;
  picture.alt='';
  picture.src=artwork(track);
  parent.append(picture);
  return picture;
 }
 const small=document.createElement('b');
 glimpse.querySelector('.vinyl').append(small);
 const mini=printSleeve(small,tracks[at]);
 function peekPrint(){
  $('#peek-name').textContent=tracks[at].title;
  $('#peek-artist').textContent=tracks[at].artist;
  $('#sleeve-pic').src=mini.src=artwork(tracks[at]);
 }
 const cards=tracks.map((t,i)=>{
  const b=document.createElement('button');b.className='album';b.type='button';b.setAttribute('aria-label',t.artist+'「'+t.title+'」');
  b.dataset.art=t.art;
  b.innerHTML='<span class="vinyl"><b></b></span><span class="cover"></span><span class="tab" aria-hidden="true"></span>';
  b.style.setProperty('--spine',t.tab);
  b.querySelector('.tab').textContent=String(i+1).padStart(2,'0');
  const sleeve=b.querySelector('.cover');
  printSleeve(sleeve,t);
  printSleeve(b.querySelector('b'),t);
  const caption=document.createElement('span');
  caption.className='imprint';
  const artist=document.createElement('small');
  artist.textContent=t.artist;
  caption.append(t.title,artist);
  sleeve.append(caption);
  rack.append(b);
  b.onclick=e=>{
   if(Date.now()<ignore)return;
   if(i!==at){set(i,true,true);return}
   if(e.detail&&e.pointerType==='mouse'&&!locked&&music.classList.contains('raised')){locked=true;return}
   toggle()
  };
  b.onpointerenter=e=>{
   if(e.pointerType!=='mouse'||!getOpen()||performance.now()<freezeUntil||locked||music.classList.contains('raised'))return;
   clearTimeout(leaveTimer);clearTimeout(hoverTimer);
   hoverTimer=setTimeout(()=>{
    hoverTimer=null;
    if(!b.matches(':hover')||locked||!getOpen()||music.classList.contains('raised'))return;
    if(at===i)preview(false);else set(i,true,false)
   },i===at?140:320)
  };
  b.onpointerleave=()=>{clearTimeout(hoverTimer);hoverTimer=null};
  return b
 });
 function paint(){
  for(const [i,b] of cards.entries()){
   const n=mod(i-at);b.dataset.slot=n;b.tabIndex=n===0?0:-1;b.setAttribute('aria-pressed',String(!n&&music.classList.contains('playing')));
   b.style.zIndex=String(10-n);
  }
  const t=tracks[at];$('#artist').textContent=t.artist;$('#listen').textContent=t.title;$('#listen').href='https://open.spotify.com/track/'+t.spotifyId;
  $('#listen').setAttribute('aria-label',t.title+' をSpotifyで聴く');
  peekPrint();
 }
 function stop(){
  ++token;clearTimeout(hoverTimer);clearTimeout(stageTimer);clearTimeout(previewTimer);clearTimeout(leaveTimer);clearTimeout(failedTimer);
  if(controller)try{controller.destroy()}catch{}
  controller=null;sample.replaceChildren();sample.hidden=true;locked=false;
  music.classList.remove('raised','playing','using-frame');cards[at]?.setAttribute('aria-pressed','false');$('#error').hidden=true;
 }
 function loaded(value){
  music.classList.toggle('playing',value);cards[at].setAttribute('aria-pressed',String(value));
 }
 function spotify(){
  if(api)return api;
  api=new Promise((resolve,reject)=>{
   const tag=document.createElement('script');
   tag.src='https://open.spotify.com/embed/iframe-api/v1';
   const timer=setTimeout(failed,7500);
   function failed(){
    tag.remove();
    api=null;
    reject(new Error('Spotify Embed unavailable'));
   }
   window.onSpotifyIframeApiReady=embed=>{
    clearTimeout(timer);
    resolve(embed);
   };
   tag.onerror=()=>{clearTimeout(timer);failed()};
   document.head.append(tag);
  });
  return api;
 }
 function play(track,request,retry=true){
  const valid=()=>request===token&&getOpen();
  if(!valid())return;
  function unavailable(){
   if(!valid())return;
   stop();
   $('#error').textContent='曲名を押すとSpotifyで聴けます。';
   $('#error').hidden=false;
  }
  if(location.protocol==='file:'){unavailable();return}
  const node=document.createElement('div');
  sample.replaceChildren(node);
  failedTimer=setTimeout(()=>{
   if(!valid())return;
   if(!retry||!controller){unavailable();return}
   // A temporarily unavailable frame may never send a ready event.
   const previous=controller;
   controller=null;
   ++token;
   previous.destroy();
   play(track,token,false);
  },8000);
  spotify().then(embed=>{
   if(!valid())return;
   sample.hidden=false;
   embed.createController(node,{
    width:'100%',height:80,uri:'spotify:track:'+track.spotifyId
   },player=>{
    if(!valid()){player.destroy();return}
    controller=player;
    const frame=sample.querySelector('iframe');
    if(frame)frame.title=track.artist+'「'+track.title+'」 Spotify';
    player.addListener('ready',()=>{
     if(!valid())return;
     clearTimeout(failedTimer);
     music.classList.add('using-frame');
     // Browsers that block playback still expose the original Spotify controls.
     player.play();
    });
    player.addListener('playback_update',event=>{
     if(!valid())return;
     const {isPaused,isBuffering}=event.data;
     loaded(!isPaused&&!isBuffering);
    });
   });
  }).catch(unavailable);
 }
 function preview(pin,delay=230){
  if(!getOpen())return;
  stop();locked=pin;music.classList.add('raised');const n=token;
  if(delay===0)play(tracks[at],n);
  else previewTimer=setTimeout(()=>play(tracks[at],n),delay)
 }
 function toggle(){if(music.classList.contains('raised')){stop();freezeUntil=performance.now()+440}else preview(true,0)}
 function set(i,autoplay=false,pin=false,dir=1){
  const old=at;stop();at=mod(i);
  cards.forEach(b=>b.getAnimations().filter(a=>a.id==='rifle').forEach(a=>a.cancel()));
  paint();
  if(old!==at){
   fx('flip');freezeUntil=performance.now()+470;
   if(!reduce.matches){
    const out=cards[dir===1?old:at];
    const deep='translate(-.9%,-21%) scale(.94) rotateZ(-1deg)';
    const origin='translate(-3%,0) rotateX(-4deg)';
    const frames=[
     {transform:origin,filter:'brightness(1)',zIndex:13},
     {transform:'translate3d(-2%,5%,8px) rotateX(-38deg) rotateZ(-2deg)',offset:.29,filter:'brightness(.88)',zIndex:13},
     {transform:'translate3d(0,10%,3px) rotateX(-83deg) rotateZ(-1deg)',offset:.54,filter:'brightness(.66)',zIndex:13},
     {transform:'translate3d(0,10%,-4px) rotateX(-80deg)',offset:.56,filter:'brightness(.58)',zIndex:2},
     {transform:deep,filter:'brightness(.79)',zIndex:dir===1?6:3}
    ];
    out.animate(frames,{id:'rifle',duration:500,easing:'cubic-bezier(.22,.68,.33,1)',direction:dir===1?'normal':'reverse'});
   }
   if(autoplay)stageTimer=setTimeout(()=>{if(getOpen()&&(pin||hovering))preview(pin,110)},reduce.matches?10:330)
  }else if(autoplay)preview(pin)
 }
 function turn(direction,pin=false){set(at+direction,true,pin,direction)}
 function open(i,autoplay){
  stop();at=mod(i==null?at:Number(i));paint();fx('open');music.classList.remove('opening');void crate.offsetWidth;music.classList.add('opening');
  freezeUntil=performance.now()+(reduce.matches?0:550);
  stageTimer=setTimeout(()=>{
   music.classList.remove('opening');
   if(autoplay&&getOpen())preview(true,0);
   else if(getOpen()&&cards[at].matches(':hover')&&matchMedia('(hover:hover)').matches)preview(false)
  },reduce.matches?24:750);
 }
 function close(){stop();fx('close');music.classList.remove('opening');hovering=false;swipe=null;scroll=0}
 crate.onpointerenter=e=>{if(e.pointerType==='mouse'){hovering=true;clearTimeout(leaveTimer)}};
 crate.onpointerleave=e=>{
  if(e.pointerType!=='mouse')return;hovering=false;clearTimeout(hoverTimer);clearTimeout(leaveTimer);
  if(!locked)leaveTimer=setTimeout(()=>{if(!locked&&!hovering)stop()},210)
 };
 crate.onpointermove=e=>{
  if(e.pointerType!=='mouse'||locked||performance.now()<freezeUntil||music.classList.contains('raised')||!getOpen())return;
  if(cards[at].contains(e.target)&&!hoverTimer){hoverTimer=setTimeout(()=>{hoverTimer=null;if(getOpen()&&hovering&&!locked&&!music.classList.contains('raised'))preview(false)},160)}
 };
 $('#crate .prev').onclick=()=>turn(-1,true);$('#crate .next').onclick=()=>turn(1,true);
 $('#panel').addEventListener('wheel',e=>{
  if(!getOpen()||e.ctrlKey)return;
  e.preventDefault();
  const now=performance.now(),d=(Math.abs(e.deltaY)>=Math.abs(e.deltaX)?e.deltaY:e.deltaX)*(e.deltaMode===1?16:1);
  if(now-latest>150||Math.sign(scroll)!==Math.sign(d))scroll=0;
  latest=now;
  if(now-lastWheel<390){scroll=0;return}
  scroll+=d;if(Math.abs(scroll)<32)return;
  lastWheel=now;turn(Math.sign(scroll),!hovering);scroll=0
 },{passive:false});
 crate.addEventListener('pointerdown',e=>{if(e.target.closest('a,.skip,#sample')||!e.isPrimary)return;swipe=[e.clientX,e.clientY,e.pointerId]});
 window.addEventListener('pointerup',e=>{
  if(!swipe||swipe[2]!==e.pointerId||!getOpen())return;
  const dx=e.clientX-swipe[0],dy=e.clientY-swipe[1];swipe=null;
  const d=Math.abs(dx)>Math.abs(dy)?dx:dy;
  if(Math.abs(d)<32)return;
  ignore=Date.now()+380;turn(d<0?1:-1,true)
 });
 window.addEventListener('pointercancel',()=>swipe=null);
 function hidePeek(instant=false){
  clearTimeout(exitTimer);clearTimeout(peekTimer);
  const hide=()=>{glimpse.classList.remove('visible');spot.querySelector('.rising').style.opacity=''};
  if(instant)hide();else exitTimer=setTimeout(hide,125)
 }
 let peekTimer;
 spot.onpointerenter=e=>{
  if(e.pointerType!=='mouse'||innerHeight<540||$('#room').offsetWidth>innerWidth+2)return;
  clearTimeout(exitTimer);clearTimeout(peekTimer);
  peekTimer=setTimeout(()=>{
   if($('#panel').open)return;
   const a=spot.getBoundingClientRect();
   glimpse.style.left=a.left+a.width/2+'px';glimpse.style.top=a.top+Math.min(a.height/5,50)+'px';
   glimpse.classList.add('visible');spot.querySelector('.rising').style.opacity='0'
  },450)
 };
 spot.onpointerleave=()=>hidePeek();glimpse.onpointerenter=()=>clearTimeout(exitTimer);glimpse.onpointerleave=()=>hidePeek();
 glimpse.onclick=()=>openPage('music',spot,true);window.addEventListener('resize',()=>hidePeek(true));
 window.addEventListener('pagehide',stop);
 paint();return {open,close,stop,turn,toggle,hidePeek}
}
