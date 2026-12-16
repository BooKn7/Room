/* Independent pixel layers for the window. All positions are in room-art pixels. */
(() => {
  'use strict';
  const room = document.getElementById('room');
  if (!room || room.querySelector('.summer-breeze')) return;
  const plates = [room.querySelector('#back'), ...room.querySelectorAll('.moment')];
  const chime = room.querySelector('#chime'), panel = document.querySelector('#panel');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI, abs, floor, min, max, round, sqrt, exp } = Math;
  const clamp = (n, a=0, b=1) => min(b,max(a,n));
  const ease = t => (t=clamp(t), t*t*(3-2*t));
  const lerp = (a,b,t) => a+(b-a)*t;
  const W=1672,H=941;
  function make(w,h) {
    const c=document.createElement('canvas');c.width=w;c.height=h;
    c.getContext('2d').imageSmoothingEnabled=false;return c;
  }
  function layer(x,y,w,h) {
    const c=make(w,h);
    c.className='summer-breeze';c.setAttribute('aria-hidden','true');
    c.style.cssText='position:absolute;z-index:3;pointer-events:none;image-rendering:pixelated;left:'+(x/W*100)+'%;top:'+(y/H*100)+'%;width:'+(w/W*100)+'%;height:'+(h/H*100)+'%;';
    room.appendChild(c);
    const g=c.getContext('2d');g.translate(-x,-y);return g;
  }
  const CW=318,CH=398,CX=260,CY=30;
  const fabric=layer(CX,CY,CW,CH), air=layer(896,0,208,250);
  const sheet=fabric.createImageData(CW,CH), tex=new Uint32Array(sheet.data.buffer);
  function cols(s){return s.split(' ').map(n=>[0,2,4].map(i=>parseInt(n.slice(i,i+2),16)))}
  // Shadow to reflected light, then to the face of a fold in direct sun.
  const dyes=[
    cols('845969 a77876 c59481 ebaf88 f5c696 fadcaf ffe8be fff3d2 fff8dc fffff1 fffffb'),
    cols('643549 8b434e a54b4c be584b dc6d4f f18653 ffaa54 ffbd60 ffd276 ffeb9c fffad7'),
    cols('182750 24336d 303d84 3b4d9f 485db7 5c7ad5 759de9 8db9fe abcfff cfeaff f2fbff'),
  ];
  const glazes=[
    cols('6d647e 9387a1 b4afbf cbc7ca d5d1d4 e4dfd8 f4edda fff8e5 fffff3 ffffff ffffff'),
    cols('523047 73394c 874159 9e525c b86665 cf7667 e7906c fcb275 ffd684 fff2a4 fff9dc'),
    cols('192148 292b5d 3b3779 504684 675791 806ba0 9a85b4 b098c3 c4a8cf e9c8dc fbf4ee')
  ];
  const colors=new Uint32Array(512);
  let lastPhase=-1, lastBlend=-1;
  function palette(a,b,blend){
    const f=round(blend*80);
    if(b===lastPhase && f===lastBlend)return;
    lastPhase=b;lastBlend=f;
    for(let z=0;z<2;z++)for(let i=0;i<256;i++){
      const t=i*10/256, j=floor(t), x=t-j, bank=z?glazes:dyes;
      const c=[0,1,2].map(k=>round(lerp(lerp(bank[a][j][k],bank[a][j+1][k],x),lerp(bank[b][j][k],bank[b][j+1][k],x),blend)));
      colors[z*256+i]=c[0]|(c[1]<<8)|(c[2]<<16)|0xff000000;
    }
  }
  // The rail stays fixed. Each lower cross-section follows the one above it
  // with its own mass, so a gust travels to the hem after it fills the top.
  const sections=Array.from({length:15},()=>({x:.22,v:0}));
  const shape=[[30,436,562],[49,434,560],[74,431,558],[103,428,555],[139,425,554],[171,420,549],
    [201,416,543],[232,411,535],[254,404,526],[271,396,520],[286,384,512],[306,362,502],
    [321,348,492],[340,330,484],[360,318,478],[380,315,475],[409,315,471],[427,316,467]];
  const bounds=[];
  for(let j=0;j<CH;j++){
    const y=j+CY;
    let k=1;while(k<shape.length-1 && shape[k][0]<y)k++;
    const a=shape[k-1],b=shape[k],t=(y-a[0])/(b[0]-a[0]);
    bounds.push([lerp(a[1],b[1],t),lerp(a[2],b[2],t)]);
  }
  // Static weave on an irregular pixel grid. It moves with the surface and
  // never flickers at rest.
  const weave=new Float32Array(512*256);
  let seed=842;
  for(let i=0;i<weave.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    weave[i]=((seed>>>24)-128)*.046;
  }
  const waves=new Float32Array(4096);
  for(let i=0;i<4096;i++)waves[i]=sin(i*2*PI/4096);
  const wave=x=>waves[(x*651.899|0)&4095];
  const smooth=x=>x<0?0:x>1?1:x*x*(3-2*x);
  let t=0,wind=.21,seaAir=1;
  function drawCurtain(){
    tex.fill(0);
    for(let j=0;j<CH;j++){
      const y=CY+j,q=j/(CH-1),p=q*13.999,i=p|0;
      const billow=lerp(sections[i].x,sections[i+1].x,p-i),twist=sin(2.74*t-q*6.8)+.5*sin(4.3*t-q*8);
      const pull=q*q*(billow*40+twist*4);
      const [outer,inner]=bounds[j];
      const left=round(outer-1-2*q-pull+q*sin(y*.054+t)),right=round(inner+1+q*clamp(10-billow*10+twist*2.3,1,17));
      const span=right-left,inv=1/span;
      const swell=sin(2.3*t-6*q)*q, lift=billow*q;
      const drift= 2.4*q+q*q*.35+lift*1.8+swell*.27+sin(y*.027+t*.7)*q*.24;
      const shear=smooth((y-210)/110);
      const bend=(y-235)*.36*shear;
      const diagonal= 612-y*.85+sin(y*.023-1.8*t)*q*6+4*lift;
      const beamWidth=5+sin(y*.035+t)*2+3*billow;
      const glare=smooth((y-42)/86)*smooth((300-y)/60);
      const foldX= 774-y*1.10-q*14-7*billow+15*swell;
      const shadow=smooth((y-96)/142),roll=sin(t*2.05-5.5*q);
      const shade=clamp(1.1-1.52*q);
      const transparency=smooth((y-38)/39);
      const lowerGlint=smooth((y-220)/60);
      const edgeLight=sin(y*.11+t*.92);
      if(y>67&&y<359){
        const penumbra=4+round(q*billow*7);
        for(let x=left-penumbra;x<left;x++){
          const amount=(x-left+penumbra)/penumbra;
          tex[j*CW+x-CX]=(round(44*amount*amount)<<24)|0x382535;
        }
      }
      for(let x=left;x<=right;x++){
        // Foreground record-player lid and speaker clip the hem.
        if(y>=359 && (x<=390+max(0,y-362)*.081 || y>=407 && x>=419-(y-407)*.88 || y>=418))continue;
        const u=(x-left)*inv;
        const path=27.1*u+drift+1.18*wave(7.75*u+q*1.46)+q*wave(12*u+4*q+lift)+q*q*.8*wave(7*u-q*6+lift);
        // Folds compress into a narrow, cool crease and open out into
        // expanses of softer reflected light.
        const angle=path+wave(path-.8)*.5;
        const face=.5+.5*wave(angle), crease=smooth((.23-face)*5.7);
        const small=wave(path*2.08+1.15+wave(5*u+q*4.2));
        const streak=wave(path*.47-2.2*q);
        const sparkle=weave[(j>>1)*512+((u*88|0)&511)] + weave[j*256+(u*154|0)]*.5;
        let ink=111+u*39+face*38-37*crease+small*10+streak*14+wave(path*4+.6)*4+sparkle*.82;
        const fineLight=smooth((wave(path*1.8+q*2+lift)-.84)*7)*smooth((wave(path*.55+q*2)+.27)*3);
        ink+=29*fineLight;
        let cool=(.53-face)*1.8+streak*.24+shade*.75;
        // Shadows of trailing leaves and the upper frame.
        ink-=32*smooth((90-y+8*wave(u*13))/58);
        const band=abs(x-diagonal+wave(path*.45)*2.5+wave(path+lift)*2);
        const ray=glare*smooth((beamWidth+2.3-band)/3);
        ink=lerp(ink,227+face*19+sparkle,ray);
        cool-=ray;
        // Light refracts through the leading ridge. The free lower fold
        // turns back below its rolled edge, revealing shaded lining.
        const sweep=x-bend+lift*19;
        const curl= 344+35*((sweep-368)*.024)**2 -16*lift+8*roll+4*wave(path*.73+q);
        const hem=y-curl,lip=lowerGlint*smooth((x-foldX+30)/29)*smooth((right-x-3)/24);
        const band2=smooth((26-abs(x-foldX+wave(u*11)*6))/17)*lowerGlint;
        ink+=band2*46+lowerGlint*(u>.86?18:0);
        const ridge=abs(x-foldX+4*wave(u*14)+lift*9-13);
        ink+=lowerGlint*(53*smooth((5-ridge)/3)-31*smooth((6-abs(ridge-8))/5));
        if(hem<0){
          ink+=lip*24+smooth((3+hem)/3)*lip*61;
          cool-=lip*.65;
        }else{
          const inside=lip*smooth((58-hem)/26);
          ink-=inside*(83-face*29+wave(hem*.1)*13);
          cool+=inside*.72;
          ink+=inside*smooth((3-hem)/2)*106;
        }
        ink+=smooth((u-.92)/.08)*21;
        if(x===left || x===right)ink=(x===left?72:105)+edgeLight*9+sparkle;
        else if(x<left+4 || x>right-5)ink=max(ink,221+sparkle);
        const copper=(cool> .52+sparkle*.011+shadow*.36)?256:0;
        let value=colors[copper+clamp(round(ink/12)*12,0,255)];
        if(transparency<1)value=(value&0xffffff)|(round(transparency*255)<<24);
        tex[j*CW+x-CX]=value;
      }
    }
    fabric.putImageData(sheet,0,0);
  }


  // Restore the small piece of sky behind the original hanging bell, using
  // the local colours and horizontal clouds of each individual exposure.
  // One-time pixel work only. Local-file previews use the same side samples
  // through drawImage, which also works when a canvas is origin-isolated.
  const patches=[];
  function cleanSky(img){
    const x0=960,width=96,height=222;
    const c=make(width,height),g=c.getContext('2d',{willReadFrequently:true});
    const k=img.naturalWidth/W;
    g.drawImage(img,x0*k,0,width*k,height,0,0,width,height);
    const mask=new Uint8Array(width*height),segments=[];
    for(let y=7;y<216;y++){
      let l=1002,r=1011;
      if(y>=66&&y<=72){l=997;r=1016}
      if(y>=72&&y<=129){
        const rad=ceilRoot(1-((y-100)/31)**2);
        l=1006-33*rad-2;r=1007+33*rad+2;
      }
      if(y>=139){l=y<168?991:991-(y-168)*.26;r=y<169?1023:1023-(y-169)*.19}
      if(y>=214)continue;
      l=floor(l-x0);r=round(r-x0);
      segments.push([l,r,y]);mask.fill(1,y*width+l,y*width+r+1);
    }
    function ceilRoot(x){return sqrt(max(0,x))}
    try {
      const d=g.getImageData(0,0,width,height),pixels=d.data,buf=new Float32Array(pixels);
      for(let j=0;j<mask.length;j++)if(!mask[j])pixels[4*j+3]=0;
      for(const [l,r,y] of segments){
        for(let x=l;x<=r;x++){
          const m=(x-l+1)/(r-l+2),idx=(y*width+x)*4;
          for(let a=0;a<3;a++)buf[idx+a]=lerp(buf[(y*width+l-1)*4+a],buf[(y*width+r+1)*4+a],m);
        }
      }
      // Harmonic infill eliminates radial banding at the edge of the sky.
      for(let n=0;n<45;n++)for(const [l,r,y] of segments)
        for(let j=(y*width+l)*4,end=(y*width+r)*4;j<=end;j+=4)for(let a=j;a<j+3;a++)
          buf[a]=(buf[a-4]+buf[a+4]+buf[a-width*4]+buf[a+width*4])*.25;
      for(const [l,r,y] of segments)for(let x=l;x<=r;x++){
        const j=(y*width+x)*4;
        for(let a=0;a<3;a++)pixels[j+a]=buf[j+a];
      }
      g.putImageData(d,0,0);
    }catch(_){
      g.clearRect(0,0,width,height);
      for(const [l,r,y] of segments){
        g.drawImage(img,(x0+r+1)*k,y,1,1,l,y,r-l+1,1);
        for(let x=l;x<=r;x+=2){
          g.globalAlpha=1-(x-l)/(r-l+1);
          g.drawImage(img,(x0+l-2)*k,y,1,1,x,y,2,1);
        }
        g.globalAlpha=1;
      }
    }
    return c;
  }
  const thread='#6a2732';
  const glassColors=['189ae4 495fa9 102763','34b0ed 8494bd 2356a4','98ebf2 ffe2a3 539fc4','fff4d2 ffe2af dccde2'].map(cols);
  let glassInk=[];
  function glassPalette(from,phase,f){
    glassInk=glassColors.map(bank=>'rgb('+bank[from].map((v,i)=>round(lerp(v,bank[phase][i],f))).join(',')+')');
  }
  let bowl=0,bv=0,tongue=-.1,tv=0,twine=0,wv=0,tag=-.18,tagV=0;
  function line(g,x,y,u,v,c,w=1) {
    const dx=u-x,dy=v-y,n=max(abs(dx),abs(dy),1)|0;
    g.fillStyle=c;
    for(let a=0;a<=n;a++)g.fillRect(round(x+dx*a/n)-floor(w/2),round(y+dy*a/n)-floor(w/2),w,w);
  }
  function dot(g,x,y,c,w=2,h=w){
    g.fillStyle=c;g.fillRect(round(x),round(y),w,h);
  }
  function ellipse(g,x,y,w,h,c){
    g.fillStyle=c;
    for(let j=-h;j<=h;j++){
      const half=round(w*sqrt(max(0,1-j*j/(h*h))));
      g.fillRect(round(x)-half,round(y)+j,1+half*2,1);
    }
  }
  const fish=['   oo  r','  ogorro',' ogggro ','rogooor ','oooy  oo','      r '];
  function glass(g,x,y,tilt){
    const spec=sin(t*2.7+tilt*.9),glint=sin(t*2.4+tag*4);
    // Inky outline, double rim, compressed sky and reflected sea.
    ellipse(g,x,y,30,27,'#193956');
    ellipse(g,x,y,29,26,'#d4f6ff');
    ellipse(g,x,y,27,24,'#3f9ed9');
    const shine=g.createLinearGradient(0,y-22,0,y+23);
    shine.addColorStop(0,glassInk[0]);shine.addColorStop(.42,glassInk[1]);shine.addColorStop(1,glassInk[2]);
    ellipse(g,x,y,26,23,shine);
    for(let j=-14;j<=15;j++){
      const half=round(26*sqrt(1-(j/23)**2));
      dot(g,x-half,y+j,'#dbf7ff88',2,1);
      if(j>0)dot(g,x+half-2,y+j,'#ffefdbaa',2,1);
    }
    for(let i=0;i<6;i++){
      const off=i*4;
      line(g,x-17+off,y+17-((i*5)%4),x-15+off,y+12-((i*7)%4),i%2?'#47b3be':'#2ab29d',2);
    }
    const fishAt=(fx,fy,dir,size)=>{
      for(let r=0;r<fish.length;r++)for(let j=0;j<fish[r].length;j++){
        const part=fish[r][j];
        if(part===' ')continue;
        const c={o:'#ff682a',r:'#e43723',y:'#ffdf7b',g:'#ffad32'}[part];
        dot(g,fx+dir*j*size,fy+(r-3)*size+tilt*dir*j*size,c,size);
      }
      dot(g,fx+dir*1.35*size,fy-size,'#512240',size);
    };
    fishAt(x-4+spec*2,y-2,1,3);fishAt(x-11+spec*2,y+5,-1,2);
    dot(g,x+5,y+10,'#fffacc',2,3);dot(g,x+13,y+8,'#fffcf9');
    ellipse(g,x,y+22,18,5,'#e5f8ff');ellipse(g,x,y+22,16,3,'#247498');
    ellipse(g,x,y+23,11,1,'#68d9e7');
    line(g,x-23,y-9,x-13,y-20,'#fffefa',3);
    line(g,x-17,y-15,x-10,y-19,'#e3fdff',4);
    dot(g,x-18+spec*2,y-15,'#ffffff',6,6);
    dot(g,x+14+spec*1.6,y-15,'#ffffff',5,4);
    dot(g,x+19,y-10,'#fffddb',3);dot(g,x+22,y-5,'#e8fdff',2,3);
    dot(g,x-5+glint*2,y-20,'#f4ffff',3,6);
    dot(g,x-20,y+10,'#fff8db',2,4);
    if(glint>.3){
      g.globalAlpha=(glint-.3)*1.2;
      dot(g,x-23,y-13,'#fffed5',13,2);dot(g,x-17,y-19,'#ffffff',2,13);g.globalAlpha=1;
    }
  }
  function paper(g,x,y,phase){
    // The paper is an articulated strip. Its tip bends late, and the
    // apparent width and painted flowers follow the torsion of each row.
    const rows=[],spring=sin(t*4.1),ripple=wind*.65+.2;
    let px=x,py=y;
    for(let j=0;j<=68;j++){
      const u=j/68,theta=tag+(tag-tongue)*u*.53+u*ripple*(sin(t*5-3*u)*.21-.18);
      const angle=twine+.38*u*sin(t*2.4-2.2*u)+.11*spring;
      const half=12.3*(.19+.81*abs(cos(angle)));
      rows.push([round(px),round(py),half,theta]);
      px+=sin(theta);py+=cos(theta);
    }
    const floral=(dx,v,s,c)=>{
      const [a,b,half,theta]=rows[v],xx=a+dx*half,yy=b-dx*half*sin(theta);
      for(let j=0;j<5;j++){
        const m=2*PI*j/5+v*.1;
        ellipse(g,xx+cos(m)*s*.7*half/12,yy+sin(m)*s*.7,max(1,round(.41*s*half/12)),round(s*.46),c);
      }
      dot(g,xx-1,yy-1,'#e79b33',3,3);
    };
    for(let pass=0;pass<2;pass++)for(let j=0;j<rows.length;j++){
      const [a,b,h,theta]=rows[j],sx=h*cos(theta),sy=h*sin(theta);
      if(!pass){line(g,a-sx,b+sy,a+sx,b-sy,'#663439',4);continue;}
      if(j<1||j>67)continue;
      const bg=glassInk[3];
      line(g,a-sx+1,b+sy,a+sx-1,b-sy,bg,3);
      line(g,a-sx+1,b+sy,a-sx+2,b+sy,'#e0a277',2);
      if(phase!==2)line(g,a+sx-2,b-sy,a+sx-1,b-sy,'#fffdd9',2);
    }
    floral(.34,32,5,'#e13936');floral(-.34,45,6,'#e02934');
    floral(.24,54,5,'#eb4541');floral(-.45,61,4,'#cf2824');
    const top=rows[4];ellipse(g,top[0],top[1],2,2,thread);
  }
  function drawBell(from,phase,f){
    const g=air;g.clearRect(896,0,208,250);
    g.drawImage(patches[from],960,0);
    if(phase!==from&&f>0){g.globalAlpha=f;g.drawImage(patches[phase],960,0);g.globalAlpha=1}
    const x=1006+sin(bowl)*94,y=7+cos(bowl)*94;
    const ax=x-sin(bowl)*29,ay=y-cos(bowl)*29;
    line(g,1006,7,ax,ay,thread,3);line(g,1007,8,ax+1,ay,'#ee9b53');
    ellipse(g,ax,ay,6,4,'#713531');ellipse(g,ax,ay-1,4,2,'#ffbd46');
    glassPalette(from,phase,f);
    glass(g,x,y,bowl);
    const bobX=x+sin(tongue)*22,bobY=y+21;
    const endX=bobX+sin(tongue)*23,endY=bobY+cos(tongue)*22;
    ellipse(g,bobX,bobY-1,3,4,'#973629');dot(g,bobX-1,bobY-4,'#ffbd57',2,5);
    paper(g,endX,endY,f>.55?phase:from);
    line(g,bobX,bobY,endX,endY+4,thread,3);line(g,bobX+1,bobY+1,endX+1,endY+3,'#f16234');
  }


  let last=0,nextGust=3.12,level=1.1,span=1.14,impact=false,quietUntil=0;
  function physics(dt) {
    t+=dt;
    if(t>nextGust+span*2.6){
      nextGust=t+4.5+Math.random()*6.8;
      span=1.03+Math.random()*.78;
      level=.74+Math.random()*.49;
      impact=false;
    }
    const goal=[1,.8,.56][Number(room.dataset.phase)||0];
    seaAir+=(goal-seaAir)*dt*1.2;
    const gust=level*exp(-(((t-nextGust)/span)**2));
    wind=seaAir*max(0,.16+.10*sin(t*1.13)+.058*sin(t*2.1+.5)+.038*sin(t*4.7-1)+gust*(.82+.17*sin(3.15*t)));
    for(let i=0;i<sections.length;i++){
      const part=sections[i],up=i?sections[i-1].x:wind;
      const force=(wind+.22*sin(t*2.6-i*.47))*i/14;
      const k=43-i*.84;
      part.v+=(k*(.61*up+.39*force-part.x)-8.6*part.v)*dt;
      part.x=clamp(part.x+dt*part.v,-.04,1.14);
    }
    // Two coupled pendulums plus the much lighter twisting tail.
    bv+=(-31*sin(bowl)-1.62*bv-2.77*wind+.87*tv)*dt;
    bowl=clamp(bowl+bv*dt,-.28,.22);
    tv+=(-59*sin(tongue)-3.6*tv-15*wind-1.3*bv+3.7*sin(3.21*t+.74)*wind)*dt;
    tongue=clamp(tongue+tv*dt,-.64,.55);
    tagV+=(-29*(tag-tongue*.77+.45*wind+.055)+.9*tv-3.4*tagV+1.85*sin(4.2*t-1)*wind)*dt;
    tag=clamp(tag+tagV*dt,-.89,.62);
    wv+=(-17*twine+17*wind*sin(t*2.6+.3)+1.12*sin(t*4.1)-2.3*wv)*dt;
    twine=clamp(twine+dt*wv,-1.18,1.18);
    if(!impact&&gust>.61&&abs(tongue-bowl)>.104&&t>quietUntil){
      impact=true;quietUntil=t+4;bv-=.115;tv+=.34;
      room.dispatchEvent(new CustomEvent('breezechime',{detail:{strength:clamp(gust)}}));
    }
  }
  chime?.addEventListener('click',()=>{
    if(still.matches)return;
    bv+=.74;tv-=1.98;tagV-=1.44;wv+=3.2;quietUntil=t+3;
  });
  let previous=0,frameId=0,ready=false;
  function hidden(){return document.hidden||still.matches||panel?.open}
  function tick(now){
    frameId=0;
    if(hidden()||!ready)return;
    frameId=requestAnimationFrame(tick);
    const delta=last?now-last:0;
    if(last&&delta<1000/30-1)return;
    last=now;
    const steps=clamp(Math.ceil(delta/12),1,6),dt=min(delta*.001,.067)/steps;
    for(let i=0;i<steps;i++)physics(dt);
    const phase=Number(room.dataset.phase)||0;
    let f=1;
    if(room.classList.contains('passing'))f=Number(plates[phase].style.opacity)||0;else previous=phase;
    palette(previous,phase,f);
    drawCurtain();
    room.curtainShift=sections[13].x;
    drawBell(previous,phase,f);
  }
  function sync(){
    if(frameId)cancelAnimationFrame(frameId);
    frameId=0;last=0;
    for(const g of [air,fabric])g.canvas.hidden=still.matches;
    if(ready&&!hidden())frameId=requestAnimationFrame(tick);
  }
  if(panel)new MutationObserver(sync).observe(panel,{attributes:true,attributeFilter:['open']});
  still.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  Promise.all(plates.map(img=>img.decode().then(()=>cleanSky(img)))).then(list=>{
    patches.push(...list);ready=true;sync();
  }).catch(()=>{fabric.canvas.remove();air.canvas.remove()});
})();
