(() => {
const room=document.querySelector('#room'),btn=document.querySelector('#sky-btn'),win=document.querySelector('#open-sky');
const frames=[document.querySelector('#back'),...document.querySelectorAll('.moment')];
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const times=['昼','夕暮れ','夜'];
const icon=[
'<path fill="#71382b" d="M7 0h2v3H7zM2 1h2v2h1v2H3V4H2zm10 0h2v3h-1v1h-2V3h1zM0 7h3v2H0zm13 0h3v2h-3zM2 12h1v-1h2v2H4v2H2zm9-1h2v1h1v3h-2v-2h-1zm-4 2h2v3H7zM6 3h4v1h2v2h1v4h-1v2h-2v1H6v-1H4v-2H3V6h1V4h2z"/><path fill="#ffad23" d="M6 4h4v1h1v1h1v4h-1v1h-1v1H6v-1H5v-1H4V6h1V5h1z"/><path fill="#ffed60" d="M6 5h4v1h1v3h-1v1H6V9H5V6h1z"/>',
'<path fill="#934047" d="M7 0h2v3H7zM1 3h2v1h1v2H2V5H1zM12 4h1V3h2v2h-1v1h-2zM5 4h6v2h2v4h3v2H0v-2h3V6h2zM2 13h11v1H2zm3 2h5v1H5z"/><path fill="#ff7e43" d="M6 5h4v1h1v1h1v3H4V7h1V6h1z"/><path fill="#ffe36c" d="M6 6h4v1h1v1H5V7h1z"/>',
'<path fill="#33223b" d="M6 1h4v2H8v5h2v2h5v2h-2v2h-2v1H5v-1H3v-2H1V5h2V3h2V2h1z"/><path fill="#ffbe3c" d="M5 4h2v5h2v2h4v1h-2v1H9v1H6v-1H4v-2H3V6h1V5h1z"/><path fill="#615689" d="M12 1h1v2h2v1h-2v2h-1V4h-2V3h2z"/>'
];
let phase=0,active=false,p=0,from=0,begin=0;
function sync(){
 room.dataset.phase=phase;
 btn.querySelector('i').innerHTML='<svg viewBox="0 0 16 16" shape-rendering="crispEdges">'+icon[phase]+'</svg>';
 btn.title=times[(phase+1)%3]+'にする';btn.setAttribute('aria-label',btn.title);win.setAttribute('aria-label',btn.title);
}
sync();
function change(){
 if(active)return;
 active=true;from=phase;phase=(phase+1)%3;sync();
 const next=frames[phase];next.style.zIndex='1';room.classList.add('passing');p=0;
 const tick=now=>{
  if(!begin)begin=now;
  p=motion.matches?1:Math.min(1,(now-begin)/2450);
  const blend=p*p*(3-2*p);next.style.opacity=blend;
  if(p<1)return requestAnimationFrame(tick);
  for(const el of frames){el.style.zIndex='0';el.style.opacity=el===next?'1':'0'}
  room.classList.remove('passing');active=false;begin=0;
 };
 requestAnimationFrame(tick);
}
btn.onclick=win.onclick=change;
const dots=Array.from({length:112},()=>[Math.random(),Math.random(),Math.random()]);
const randomStars=dots.filter(([x,y])=>x>.12&&x<.93&&y>.12&&y<.79);
window.paintWeather=(g,t)=>{
 g.save();
 // Bubbles, plankton-like glints and tiny reflections use the same pixel grid as the room.
 for(let i=0;i<5;i++){
  let f=(t*.46+i*.23)%1;
  g.fillStyle='rgba(252,255,204,.9)'; g.fillRect(489+Math.floor(i*2.6+Math.sin(6*f+i)),268-Math.floor(f*21),1,2);
 }
 g.beginPath();g.rect(303,19,247,132);g.clip();
 const j=active?Math.sin(Math.PI*p):0;
 if(phase===2||active&&from===2){
  const a=active?(phase===2?p:1-p):1;
  for(const [x,y,k] of randomStars){
   const xx=Math.round(304+x*243),yy=Math.round(y*136);
   if(xx>484&&xx<520||xx<369&&yy<58)continue;
   g.globalAlpha=a*(.56+.44*Math.sin(k*33+t*(1+k*3)));g.fillStyle='#fffce9';g.fillRect(xx,yy,1,1);
   if(k>.81&&g.globalAlpha>.84){g.fillRect(xx-1,yy,3,1);g.fillRect(xx,yy-1,1,3)}
  }
  const m=active&&phase===2?(p-.41)*2.25:(t%15-7)*1.65;
  if(m>0&&m<1){
   for(let k=0;k<25;k++){g.globalAlpha=a*(1-k/25)*Math.sin(m*Math.PI);g.fillStyle='#e4ffff';g.fillRect(Math.floor(482-m*149+k*1.6),Math.floor(37+72*m-k*.76),3,1)}
  }
 }
 if(active){
  // Racing wisps and the sun follow separate arcs during the time lapse.
  g.globalAlpha=j*.2;g.fillStyle=phase===2?'#643bb3':'#ffd895';g.fillRect(304,19,245,132);
  for(const [x,y,l] of dots){
   const px=(x*320+p*(190+155*l))%320+267,py=45+y*80-p*11;
   if(px>467&&px<514)continue;
   g.globalAlpha=j*.32*l;g.fillStyle=phase===2?'#f3bce4':'#fff9cf';g.fillRect(px|0,py|0,5+Math.floor(34*l),1+Math.floor(l*2));
  }
  if(phase!==2){
   const x=phase===1?419-54*p:373+67*p, y=phase===1?27+122*p*p:154-Math.sin(p*Math.PI*.5)*136;
   g.globalAlpha=Math.min(1,j*1.8);g.fillStyle='#fffcbd';
   for(let v=-6;v<=6;v++){const dx=Math.round(Math.sqrt(39-v*v));g.fillRect(Math.round(x)-dx,Math.round(y)+v,2*dx+1,1)}
  }
 }
 g.restore();
};
})();
