/* Plaster under the portrait print. Sample the light above and below the wall
   for each time of day, leaving the leaves and turntable unobstructed. */
(()=>{
 const room=document.querySelector('#room'), wall=document.querySelector('#plaster');
 const photos=[document.querySelector('#back'),...document.querySelectorAll('.moment')];
 function paint(img){
  const c=document.createElement('canvas');c.width=105;c.height=113;
  const g=c.getContext('2d',{willReadFrequently:true});
  function shade(x,y){
   g.drawImage(img,img.naturalWidth*x,img.naturalHeight*y,8,5,0,0,1,1);
   return [...g.getImageData(0,0,1,1).data].slice(0,3)
  }
  const colors=[shade(.083,.147),shade(.153,.148),shade(.079,.371),shade(.155,.369)];
  const f=g.createImageData(c.width,c.height);
  let seed=155;
  const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
  for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
   const u=x/c.width,v=1-Math.pow(1-y/c.height,2.4),i=4*(x+y*c.width);
   const noise=5*(rnd()-.5)+(rnd()>.98?-9:0);
   for(let k=0;k<3;k++)f.data[i+k]=(colors[0][k]*(1-u)+colors[1][k]*u)*(1-v)+(colors[2][k]*(1-u)+colors[3][k]*u)*v+noise;
   f.data[i+3]=255
  }
  g.putImageData(f,0,0);
  return c
 }
 Promise.all(photos.map(img=>img.decode())).then(()=>{
  const parts=photos.map(paint);wall.append(...parts);
  const sync=()=>{photos.forEach((p,i)=>{parts[i].style.opacity=p.style.opacity||(i===0?1:0);parts[i].style.zIndex=p.style.zIndex||0})};
  sync();const observer=new MutationObserver(sync);photos.forEach(p=>observer.observe(p,{attributes:true,attributeFilter:['style']}));
 }).catch(()=>{});
})();
