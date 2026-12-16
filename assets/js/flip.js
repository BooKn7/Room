/* A sleeve moves over the front lip, then drops to the back of the stack. */
function makeRecordBox({getOpen,fx,openPage}){
 const $=s=>document.querySelector(s), rack=$('#sleeves'), music=$('#music'), crate=$('#crate'), sample=$('#sample');
 const spot=$('.spot.music'),glimpse=$('#glimpse'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const pictures=[],surfaces=tracks.map(()=>[]);
 let at=0,token=0,controller,api,stageTimer,previewTimer,leaveTimer,failedTimer,hovering=false,locked=false,freezeUntil=0;
 let scroll=0,latest=0,lastWheel=0,swipe=null,ignore=0,hoverTimer,exitTimer;
 const mod=n=>(n+tracks.length)%tracks.length;
 drawRecordCase();
 function draw(i,c){
  const img=pictures[i];if(!img)return;
  const g=c.getContext('2d'),w=img.naturalWidth,h=img.naturalHeight,e=Math.round(w*9/16);
  g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
  g.drawImage(img,(w-e)/2,(h-e)/2,e,e,0,0,c.width,c.height);
 }
 function art(i,parent){
  const c=document.createElement('canvas');c.width=c.height=116;c.className='pixel-cover';parent.append(c);surfaces[i].push(c);
  const g=c.getContext('2d');g.fillStyle=['#184155','#a75a36','#8f7589','#244769','#6e4032'][i];g.fillRect(0,0,116,116);g.fillStyle='#fff0c9';g.font='bold 12px Dot';g.textAlign='center';g.fillText(tracks[i].artist,58,61,106);
  return c
 }
 const small=document.createElement('b');glimpse.querySelector('.vinyl').append(small);
 const mini=document.createElement('canvas');mini.width=mini.height=66;mini.className='pixel-cover';small.append(mini);
 function peekPrint(){
  $('#peek-name').textContent=tracks[at].title;$('#peek-artist').textContent=tracks[at].artist;
  draw(at,$('#sleeve-pic'));draw(at,mini)
 }
 const cards=tracks.map((t,i)=>{
  const b=document.createElement('button');b.className='album';b.type='button';b.setAttribute('aria-label',t.artist+'「'+t.title+'」');
  b.innerHTML='<span class="vinyl"><b></b></span><span class="cover"></span><span class="tab" aria-hidden="true"></span>';
  b.style.setProperty('--spine',['#38c3ab','#ed9166','#dba7cc','#81afe2','#f5cf6b'][i]);
  b.querySelector('.tab').textContent=String(i+1).padStart(2,'0');
  art(i,b.querySelector('.cover'));art(i,b.querySelector('b'));rack.append(b);
  const img=new Image();img.referrerPolicy='strict-origin-when-cross-origin';
  img.onload=()=>{pictures[i]=img;surfaces[i].forEach(c=>draw(i,c));if(at===i)peekPrint()};
  img.src='https://i.ytimg.com/vi/'+t.cover+'/hqdefault.jpg';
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
  const t=tracks[at];$('#artist').textContent=t.artist;$('#listen').textContent=t.title;$('#listen').href=t.song;
  $('#listen').setAttribute('aria-label',t.title+' をYouTubeで聴く');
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
  if(!api)api=new Promise((resolve,reject)=>{
   window.onSpotifyIframeApiReady=resolve;
   const tag=document.createElement('script');tag.src='https://open.spotify.com/embed/iframe-api/v1';
   tag.onerror=()=>{api=null;reject()};document.head.append(tag)
  });
  return api
 }
 function play(t,n){
  const valid=()=>n===token&&getOpen();
  if(!valid())return;
  function unavailable(){if(!valid())return;stop();$('#error').hidden=false;$('#error').textContent='曲名から原曲を聴けます。';failedTimer=setTimeout(()=>$('#error').hidden=true,3000)}
  if(t.clip){
   // The files already have their own short fades at musical phrase boundaries.
   const a=new Audio(t.clip);a.volume=.82;a.preload='auto';a.playsInline=true;
   function release(){a.pause();a.removeAttribute('src');a.load()}
   controller={destroy(){
    a.onended=a.onerror=a.onplaying=a.onpause=null;
    if(document.hidden||!getOpen()||a.ended||a.paused){release();return}
    const start=performance.now(),v=a.volume;
    const decay=setInterval(()=>{
     const f=Math.min(1,(performance.now()-start)/150);
     a.volume=v*(1-f);
     if(f>=1||document.hidden){clearInterval(decay);release()}
    },15)
   }};
   a.onended=()=>{if(valid())stop()};
   a.onplaying=()=>{if(valid())loaded(true)};
   a.onpause=()=>{if(valid())loaded(false)};
   a.onerror=unavailable;
   a.play().catch(err=>{
    if(!valid())return;
    if(err.name!=='NotAllowedError'){unavailable();return}
    stop();$('#error').hidden=false;$('#error').textContent='ジャケットをタップすると再生できます。'
   });return
  }
  // While no local clip has been supplied, use the platform's visible compact player.
  if(location.protocol==='file:'){unavailable();return}
  const node=document.createElement('div');sample.replaceChildren(node);
  failedTimer=setTimeout(unavailable,10000);
  spotify().then(embed=>{
   if(!valid())return;
   sample.hidden=false;
   embed.createController(node,{width:'100%',height:80,uri:'spotify:track:'+t.preview},c=>{
    if(!valid()){c.destroy();return}
    controller=c;
    let advanced=false;
    c.addListener('ready',()=>{if(!valid())return;clearTimeout(failedTimer);music.classList.add('using-frame');c.play()});
    c.addListener('playback_update',e=>{
     if(!valid())return;
     const {position,duration,isPaused,isBuffering}=e.data;
     if(position>0)advanced=true;
     if(position>=30000||advanced&&isPaused&&(position===0||duration-position<400)){stop();return}
     loaded(!isPaused&&!isBuffering)
    })
   })
  }).catch(unavailable)
 }
 function preview(pin,delay=230){
  if(!getOpen())return;
  stop();locked=pin;music.classList.add('raised');const n=token;
  if(delay===0&&tracks[at].clip)play(tracks[at],n);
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
     {transform:deep==='none'?'translateY(-26%) scale(.92)':deep,filter:'brightness(.79)',zIndex:dir===1?6:3}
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
  if(autoplay&&tracks[at].clip)preview(true,0);
  stageTimer=setTimeout(()=>{
   music.classList.remove('opening');
   if(autoplay&&tracks[at].clip)return;
   if(autoplay)preview(true,0);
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
 crate.addEventListener('pointerdown',e=>{if(e.target.closest('a,.skip')||!e.isPrimary)return;swipe=[e.clientX,e.clientY,e.pointerId]});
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
