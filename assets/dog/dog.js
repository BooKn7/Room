/* Natsu Room • a 96 × 72, hand-plotted pixel dachshund. All poses are drawn
   on a fixed pixel grid. No network calls, external textures or dependencies. */
(() => {
  'use strict';
  const W = 96, H = 72, TAU = 2 * Math.PI;
  const round = Math.round, sin = Math.sin, cos = Math.cos;
  const colors = {
    ink:'#331b2a', dark:'#4a2025', deep:'#632529', shade:'#802e25',
    auburn:'#9e3920', rust:'#b74a24', coat:'#d15824', ginger:'#e6752e',
    light:'#f59943', honey:'#ffbd60', rim:'#ffdc88', cream:'#ffecb3',
    belly:'#ed9044', toe:'#ffe0a1', tan:'#f5aa5e', fur:'#ffd186',
    blush:'#f37b56', lip:'#a33639', pink:'#ff8080', candy:'#ffb49b',
    nose:'#281a27', berry:'#563039', sheen:'#96615e', white:'#fff8df',
    moss:'#163c38', jade:'#126050', green:'#249a6b', mint:'#75d18c',
    brass:'#bf691b', gold:'#ffc245', gleam:'#ffef91'
  };
  const memo = new Map(), mounts = new WeakMap();
  function drawPose(state, index, blink) {
    const key = state + '/' + index + '/' + Number(blink);
    if (memo.has(key)) return memo.get(key);
    const paper = document.createElement('canvas');
    paper.width = W; paper.height = H;
    const c = paper.getContext('2d');
    c.imageSmoothingEnabled = false;
    // Integer scan lines keep the silhouette and the single-pixel outlines crisp.
    function paint(color) { c.fillStyle = colors[color] || color; }
    function dot(col,x,y,w=1,h=1) {
      paint(col); c.fillRect(round(x),round(y),round(w),round(h));
    }
    function line(col,...pts) {
      paint(col);
      let x = round(pts[0]), y = round(pts[1]);
      for(let i = 2; i < pts.length; i += 2) {
        const xx = round(pts[i]), yy = round(pts[i+1]);
        const dx = Math.abs(xx-x), dy = -Math.abs(yy-y);
        const sx = x < xx ? 1 : -1, sy = y < yy ? 1 : -1;
        let e = dx + dy;
        for (;;) {
          c.fillRect(x,y,1,1);
          if (x === xx && y === yy) break;
          const e2 = e*2;
          if (e2 >= dy) { e += dy; x += sx; }
          if (e2 <= dx) { e += dx; y += sy; }
        }
      }
    }
    function poly(col,...pts) {
      paint(col);
      let y0 = H, y1 = -H;
      for (let i=1; i<pts.length; i+=2) {
        pts[i-1]=round(pts[i-1]); pts[i]=round(pts[i]);
        y0=Math.min(y0,pts[i]); y1=Math.max(y1,pts[i]);
      }
      for (let y=y0; y<=y1; y++) {
        const xs=[];
        for (let i=0, j=pts.length-2; i<pts.length; j=i,i+=2) {
          const a=pts[i+1], b=pts[j+1];
          if ((a>y)!==(b>y)) xs.push(pts[i]+(y-a)*(pts[j]-pts[i])/(b-a));
        }
        xs.sort((a,b)=>a-b);
        for(let i=0;i<xs.length;i+=2) {
          const x=round(xs[i]);
          c.fillRect(x,y,round(xs[i+1])-x+1,1);
        }
      }
      line(col,...pts,pts[0],pts[1]);
    }
    function offset(x,y,fn) { c.save(); c.translate(round(x),round(y)); fn(); c.restore(); }
    const a = TAU * index/16;
    const walking = state==='walk', pet = state==='pet', lying = state==='rest' || state==='sleep';
    const bob = walking ? -round(1-cos(a*2)) : -round(.6-.6*cos(a));
    function medal(x,y) {
      offset(x,y,()=>{
        dot('ink',-1,-2,3,3); dot('gleam',0,-2,1,2);
        poly('dark',-3,1,-1,-1,1,-1,3,1,3,3,1,5,-1,5,-3,3);
        poly('brass',-2,1,0,0,2,1,2,3,0,4,-2,3);
        dot('gold',-1,1,3,3); dot('gleam',-1,1,2); dot('white',-1,1);
        dot('brass',0,2);
      });
    }
    function tail(x,y,wave) {
      // A curved, progressively thinner tail. The root stays attached to the hip.
      const tip = [];
      for (let n=0; n<=48; n++) {
        const f=n/48, t=f*f, s=1-f;
        const u = x + (18 + 2*wave)*f - (2-2*wave)*t*t;
        const v = y + 12*f*s - (15-8*wave)*t;
        tip.push([round(u),round(v),round(2.6-f*1.7)]);
      }
      for (const [col,inset] of [['ink',0],['rust',1]]) {
        for(const [u,v,k] of tip) {
          const r=k-inset;
          if (r>=0) dot(col,u-r,v-r,r*2+1,r*2+1);
        }
      }
      for (const [u,v,k] of tip) dot(k===1?'light':'ginger',u,v-k+1);
      const t = tip.at(-1);
      dot('honey',t[0],t[1]);
    }
    function paw(x,y,far,flip=0) {
      offset(x, y, () => {
        if(flip) c.scale(-1,1);
        poly('ink',-3,-5,3,-5,4,-1,3,0,-6,0,-6,-3);
        poly(far?'auburn':'belly',-3,-5,2,-5,3,-2,2,-1,-5,-1,-5,-3);
        line(far?'rust':'fur',-5,-2,-4,-3,-2,-3);
        dot(far?'deep':'shade',-3,-2,1,2);
        dot(far?'deep':'shade',0,-2,1,2);
        dot(far?'coat':'toe',-4,-3);
      });
    }
    function leg(x, phase, rear, far) {
      // A walk has four staggered steps with a grounded stance and a lifted swing.
      const cycle = (index/16+phase)%1, stance = .61;
      const t=(cycle-stance)/(1-stance);
      const z=walking ? cycle<stance ? 2*cycle/stance-1 : cos(Math.PI*t) : 0;
      const lift=walking&&cycle>stance ? round(4*sin(Math.PI*t)) : 0;
      const dx=round((rear?6.3:6)*z);
      const fy=(far?67:69)-lift, foot=x+dx;
      const joint=x+round(dx*.53)+(rear?2:-1), bend=fy-8;
      const d=far?'deep':'auburn', m=far?'shade':'rust';
      const hi=far?'auburn':'ginger';
      const y = 48+bob;
      poly('ink',x-4,y,x+5,y,joint+4,bend,foot+3,fy-3,foot-3,fy-3,joint-3,bend,x-5,y+6);
      poly(d,x-3,y,x+4,y,joint+3,bend,foot+2,fy-3,foot-2,fy-3,joint-2,bend,x-4,y+6);
      poly(m,x-3,y,x+1,y+3,joint+1,bend,foot+1,fy-3,foot-2,fy-3,joint-2,bend,x-4,y+6);
      line(hi,x-4,y+5,joint-2,bend,foot-2,fy-4);
      paw(foot,fy,far);
    }
    function sideHead(earSwing, asleep) {
      // Profile, warm crown and a long tapered muzzle.
      poly('ink',3,29,6,27,11,26,13,23,14,19,18,15,23,13,29,13,34,15,37,18,38,23,37,29,34,34,30,39,24,42,14,42,8,40,5,36);
      poly('coat',4,30,11,27,14,23,15,19,19,16,23,14,29,14,34,16,36,19,37,24,35,29,32,34,28,38,22,41,14,41,9,39,6,36);
      poly('ginger',11,28,14,23,15,19,19,16,23,14,30,14,33,16,26,17,23,20,21,22,19,26,16,29,17,32,10,33);
      poly('light',14,23,16,19,20,16,26,15,23,17,20,18,18,21,17,23);
      line('rim',15,20,18,17,23,14,29,14,33,16);
      line('honey',20,17,23,16,26,16);
      line('honey',13,25,14,23,16,22);
      poly('auburn',23,29,30,23,35,23,34,32,28,38,21,41,15,41,15,36,20,34);
      poly('tan',5,30,11,28,16,29,20,33,23,33,21,37,16,40,11,40,7,37);
      poly('fur',6,30,11,28,15,29,18,32,14,31,9,32,6,34);
      line('rim',8,29,12,28,15,29);
      line('shade',9,36,13,37,18,36,20,34);
      line('dark',9,36,13,36,17,35,19,34);
      if (!asleep && !walking) {
        poly('lip',11,37,16,36,16,39,14,41,12,40);
        dot('pink',12,37,3,3); dot('candy',12,38);
      }
      poly('nose',2,30,3,28,7,28,9,30,8,33,6,35,4,34,2,32);
      dot('berry',3,29,5,2); dot('sheen',4,29,3); dot('cream',4,29);
      dot('dark',14,32);dot('rust',12,33);dot('rust',16,33);
      poly('honey',15,22,16,20,19,19,21,20,20,21,18,21);
      if (asleep || blink) {
        line('deep',15,25,17,27,20,27,22,25);
        line('ink',16,25,17,26,20,26,21,25);
      } else {
        poly('shade',15,25,16,23,18,22,21,23,22,26,20,29,17,29,15,27);
        poly('nose',16,25,17,23,20,23,21,25,21,27,19,28,17,28,16,27);
        dot('sheen',18,27,2);dot('white',17,24,2,2);dot('rim',20,26);
      }
      line('blush',19,31,21,30,23,30);
      line('light',20,32,22,31);
      const k = earSwing;
      poly('dark',26,19,30,17,35,17,38,20,39,24,39+k,31,38+k,38,35+k,42,31+k,44,27+k,43,24+k,40,23+k,35,24,30,24,23);
      poly('shade',26,20,30,18,35,18,37,20,38,24,38+k,32,37+k,38,34+k,41,31+k,43,27+k,42,25+k,39,24+k,35,25,30,25,23);
      poly('auburn',27,20,31,18,35,19,37,22,37+k,32,36+k,37,33+k,40,29+k,41,26+k,39,25+k,34,26,26);
      poly('rust',26,23,28,20,32,19,35,21,33,24,32+k,31,30+k,36,27+k,38,26+k,34);
      line('coat',26,27,27,22,30,20,34,20);
      line('ginger',28,22,30,21,32,21);
      line('deep',36+k,34,34+k,38,32+k,39);
      line('coat',27+k,35,28+k,37,29+k,37);
      line('ginger',33+k,41,36+k,38,37+k,35);
      line('light',34,18,37,20,38,23);
      dot('honey',36,19);
    }
    function profile() {
      tail(75,39+bob,sin(a)*(walking?.86:.63));
      leg(34,.5,false,true); leg(64,.76,true,true);
      offset(0,bob,()=>{
        poly('ink',19,35,26,28,33,25,40,30,51,31,66,30,73,31,78,34,81,40,80,48,77,53,75,57,68,58,62,55,56,54,45,56,35,59,28,59,23,56,20,51);
        poly('coat',20,35,26,29,33,26,40,31,51,32,66,31,73,32,77,35,80,40,79,48,76,53,74,56,68,57,62,54,56,53,43,55,35,58,28,58,24,55,21,51);
        poly('rust',20,38,26,30,35,32,40,39,49,44,59,43,67,40,73,42,78,46,76,53,74,56,68,57,62,54,56,53,43,55,35,58,28,58,24,55,21,51);
        poly('auburn',23,39,32,37,40,46,52,49,63,46,62,52,55,53,45,54,34,58,28,58,24,55);
        poly('belly',20,39,23,40,26,44,29,48,34,53,41,54,34,56,28,57,24,54,21,50);
        line('fur',20,40,21,47,23,51,26,53);
        poly('ginger',33,28,40,31,53,32,67,31,73,32,77,35,78,39,72,36,67,35,60,36,52,38,45,37,39,34,34,35);
        poly('light',36,30,40,31,51,32,66,31,73,32,76,34,69,33,63,33,59,34,50,35,41,33);
        line('rim',39,31,49,32,65,31,71,32,74,33,77,35);
        line('honey',43,33,51,34,57,33);dot('honey',64,33,5);
        line('ginger',43,41,45,42,51,42);
        dot('ginger',53,41,3);dot('ginger',56,40,2);
        line('auburn',55,52,61,50,64,47,65,43);
        line('shade',74,55,77,50,79,45);
        line('light',77,35,79,39,79,43);
      });
      leg(27,0,false,false);leg(72,.26,true,false);
      offset(0,bob,()=>{
        poly('rust',65,44,69,41,74,42,76,46,76,51,74,56,68,55,65,52);
        poly('coat',64,46,67,43,72,42,75,44,71,45,69,49,68,53,65,51);
        line('ginger',66,44,70,42,73,43);
        line('auburn',64,46,64,50,67,54);
        poly('belly',23,46,26,46,28,49,28,55,25,58,24,54);
        line('shade',32,51,32,55,30,58);
        line('light',22,46,23,51,25,54);
        poly('moss',18,36,23,38,30,35,34,30,36,31,35,38,31,42,26,45,20,46,18,44);
        poly('green',19,38,24,40,29,37,34,32,35,36,31,41,26,44,20,45,19,44);
        line('mint',19,43,23,43,29,40,34,34);
        medal(21,46);
        offset(0,walking?round(sin(a*2)):0,()=>sideHead(walking?round(1.7*sin(a*2)):0,false));
      });
    }
    function resting() {
      offset(0,bob,()=>{
        poly('ink',24,57,33,47,46,47,57,46,67,44,76,46,81,50,84,55,85,61,89,60,92,56,94,56,94,60,90,65,84,68,73,68,66,66,55,68,35,68);
        poly('rust',25,57,33,48,46,48,57,47,67,45,76,47,80,51,83,56,84,63,90,61,93,57,93,60,89,65,84,67,73,67,66,65,55,67,35,67);
        poly('coat',28,56,34,49,46,48,57,47,67,45,76,47,80,51,82,58,79,56,69,52,61,53,51,57,42,59,32,59);
        poly('ginger',36,50,50,48,67,45,76,47,80,51,72,49,61,49,53,52,39,54);
        line('rim',37,49,53,48,67,45,74,47,78,49);
        line('light',41,51,50,50,56,49);
        poly('auburn',36,62,45,62,59,57,69,54,79,59,82,63,75,66,65,65,57,66,37,67);
        line('deep',64,58,60,61,59,65,52,65);
        line('shade',58,64,62,62,67,61,72,62);
        poly('coat',62,59,67,56,73,56,78,58,71,58,65,60,61,64);
        line('ginger',64,58,67,56,72,56);
        line('honey',83,63,89,62,93,57);
        poly('moss',25,49,31,45,38,47,41,53,39,60,35,63,29,61);
        line('green',37,48,39,53,37,59,35,60);
        line('mint',38,50,39,54);
      });
      poly('ink',8,67,12,63,26,60,38,63,38,68,35,69,9,69);
      poly('belly',10,67,13,64,25,61,37,64,36,68,10,68);
      line('fur',10,67,13,65,20,65);dot('auburn',14,67,1,2);dot('auburn',17,67,1,2);
      paw(31,69,false);
      offset(2,22+bob,()=>sideHead(0,state==='sleep'));
    }
    function front() {
      const sway = pet ? round(2*sin(a)) : 0;
      const blinkNow = pet || blink;
      // Tucked haunches, chest fur, short forelegs and paws.
      poly('ink',34,41,40,35,54,35,61,41,63,49,67,54,69,61,68,66,64,68,32,68,28,66,27,61,29,54,33,49);
      poly('rust',35,41,40,36,54,36,60,41,62,49,66,55,68,61,67,65,63,67,33,67,29,65,28,61,30,55,34,49);
      poly('auburn',34,46,39,41,57,41,62,47,63,54,64,61,61,66,36,66,31,63,32,55);
      line('light',29,59,31,54,34,51);line('light',66,58,65,55,62,52);
      poly('ink',36,49,45,55,52,55,60,49,59,63,55,67,41,67,37,63);
      poly('rust',37,49,44,52,51,52,59,49,58,62,55,65,41,65,38,62);
      poly('tan',37,43,47,39,59,43,55,51,52,53,49,59,48,57,46,59,43,54,41,54);
      poly('fur',39,44,48,42,56,44,51,52,49,51,47,56,44,51,43,52);
      dot('honey',46,52,2);
      for (const mirror of [false,true]) {
        c.save();
        if (mirror) {c.translate(95,0);c.scale(-1,1);}
        poly('shade',35,51,39,53,43,56,45,63,45,67,37,67,36,61);
        poly('ginger',36,50,39,53,42,56,43,64,38,64,37,58);
        line('light',37,54,39,56,40,62);
        paw(41,69,false);
        line('shade',32,61,31,64,30,65);
        c.restore();
      }
      offset(0,bob,()=>{
        poly('moss',31,36,41,38,55,38,64,36,62,43,55,46,47,48,39,46,33,43);
        poly('green',33,38,43,40,54,40,62,38,61,42,55,45,47,47,40,45,34,42);
        line('mint',34,41,42,44,48,45,55,44,61,41);
        medal(48,47);
        offset(sway,pet?-1:0,()=>{
          poly('ink',26,22,28,15,34,9,42,6,53,6,61,9,67,15,69,22,67,32,62,38,55,42,48,44,40,42,33,38,28,32);
          poly('coat',27,22,29,15,35,10,42,7,53,7,60,10,66,15,68,22,66,32,61,37,55,41,48,43,40,41,34,37,29,32);
          poly('ginger',29,20,33,13,40,9,47,8,55,9,62,12,66,18,58,16,54,18,49,23,45,22,40,17,36,16);
          line('rim',30,15,35,10,42,7,53,7,59,9,63,12,65,15);
          line('light',36,12,43,9,50,9,55,10);line('honey',39,11,43,10,46,10);
          line('honey',48,11,51,11);line('light',43,14,46,13);
          for (const mirror of [false,true]) {
            c.save();
            if(mirror) {c.translate(95,0);c.scale(-1,1);}
            const a = pet ? round(1+sin(TAU*index/8)) : 0;
            poly('dark',33,14,29,13,24,16,21,21,19-a,29,19-a,38,22-a,43,26-a,46,31-a,46,34,43,35,37,34,30,35,19);
            poly('shade',32,15,29,14,25,17,22,21,20-a,29,20-a,38,23-a,43,26-a,45,30-a,45,33,42,34,36,33,29,34,20);
            poly('auburn',31,15,27,16,23,21,21-a,29,22-a,37,25-a,41,29-a,43,32,41,33,36,31,32,32,23);
            poly('rust',30,16,26,18,23,23,22-a,29,24-a,36,27-a,39,29-a,39,27-a,33,28,26);
            line('coat',24,25,25,21,28,18,31,17);
            line('honey',21-a,26,22,22,25,17,29,14,31,14);
            line('ginger',21-a,34,22-a,39,25-a,42);
            line('shade',30,29,31,36,29,40);
            line('deep',34,23,34,32,35,36);
            poly('honey',35,20,36,17,39,16,42,17,42,19,39,18);
            line('rim',36,18,38,17,40,17);
            if(blinkNow) {
              line('dark',35,26,37,24,41,24,43,26);
              line('ink',36,26,38,25,41,25,42,26);
            } else {
              poly('auburn',35,23,37,21,41,21,44,24,43,29,40,31,37,30,35,28);
              poly('nose',36,24,38,22,41,22,43,24,43,28,41,30,38,30,36,28);
              dot('berry',37,25,5,4);dot('nose',38,24,4,4);dot('sheen',38,28,3);
              dot('rim',41,28);dot('white',37,23,3,2);dot('white',37,25);dot('white',41,26);
            }
            line('blush',35,32,38,32,40,33);dot('pink',36,32,2);
            c.restore();
          }
          poly('belly',38,34,43,30,45,25,47,27,50,25,52,30,57,33,58,37,54,41,48,43,41,40);
          poly('fur',38,35,41,32,45,31,48,32,52,31,56,33,57,37,52,40,43,40,39,38);
          line('rim',40,34,44,32,46,33);line('rim',50,32,54,33,55,34);
          poly('nose',42,37,47,35,53,37,51,41,48,42,45,41);
          poly('lip',44,38,47,37,51,38,51,42,49,44,46,44,44,42);
          poly('pink',45,39,47,38,50,39,50,42,49,43,46,43,45,42);
          dot('candy',45,40,1,2);dot('lip',48,39,1,2);
          line('deep',39,36,41,37,45,37,47,35,50,37,54,37,56,35);
          dot('rust',42,34);dot('rust',44,35);dot('rust',53,34);dot('rust',51,35);
          poly('nose',43,31,45,29,50,29,52,31,51,34,48,36,44,34);
          poly('berry',44,31,46,30,49,30,51,31,50,32,45,32);
          dot('sheen',45,30,4);dot('white',45,30,2);
        });
      });
    }
    if(state==='sit'||state==='pet'||state==='portrait') front();
    else if (lying) resting();
    else profile();
    memo.set(key,paper);
    return paper;
  }

  function canvas() {
    const el = document.createElement('canvas');
    el.width = W; el.height = H;
    el.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;';
    return el;
  }
  function show(el, state, frame, blink = false) {
    const ctx=el.getContext('2d');
    ctx.clearRect(0,0,W,H);
    ctx.drawImage(drawPose(state,frame,blink),0,0);
  }
  window.mountDachshundPortrait = function(el) {
    if (!el) return;
    const picture = canvas();
    picture.setAttribute('role','img');
    picture.setAttribute('aria-label','緑の首輪をつけたダックスフント');
    el.style.backgroundImage='none';
    el.replaceChildren(picture);
    show(picture, 'portrait', 0);
    return picture;
  };
  window.mountDachshund = function mountDachshund(floor) {
    if (!floor) return;
    if (mounts.has(floor)) return mounts.get(floor);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'ダックスフントをなでる');
    button.style.cssText = 'all:unset;display:block;box-sizing:border-box;cursor:pointer;touch-action:manipulation;pointer-events:auto;position:absolute;left:0;bottom:0;max-width:100%;aspect-ratio:4/3;width:var(--dog-size,var(--dog-fit));outline-offset:2px;user-select:none;-webkit-tap-highlight-color:transparent;';
    const shadow = document.createElement('span');
    shadow.style.cssText = 'position:absolute;bottom:0;left:10%;width:80%;height:10%;background:rgba(44,14,34,.28);clip-path:polygon(0 35%,15% 35%,15% 0,85% 0,85% 35%,100% 35%,100% 72%,85% 72%,85% 100%,15% 100%,15% 72%,0 72%);pointer-events:none;';
    const sprite = canvas();
    const heart = document.createElement('span');
    heart.setAttribute('aria-hidden', 'true');
    heart.style.cssText = 'pointer-events:none;position:absolute;width:21%;bottom:93%;left:39.5%;opacity:0;line-height:0;filter:drop-shadow(0 2px 0 #501d3899)';
    heart.innerHTML = '<svg viewBox="0 0 11 10" width="100%" shape-rendering="crispEdges"><path fill="#713348" d="M1 0h3v1h1v1h1V1h1V0h3v1h1v4h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V6H1V5H0V1h1Z"/><path fill="#ff7384" d="M1 2h1V1h2v1h1v1h1V2h1V1h2v1h1v3H9v1H8v1H7v1H6v1H5V8H4V7H3V6H2V5H1Z"/><path fill="#fff2cd" d="M2 2h2v1H3v1H2z"/></svg>';
    button.append(shadow, sprite, heart);
    floor.append(button);
    const start = parseFloat(getComputedStyle(floor).getPropertyValue('--dog-start'));
    let x = Number.isFinite(start) ? Math.max(0, Math.min(1, start)) : .58;
    let facing = x >= .5 ? 1 : -1;
    let track = 0, speed = 0, target = 0;
    let state = 'stand', elapsed = 0, duration = 2600, step = 0;
    let hover = false, focus = false, lastFrame = '', last = performance.now(), raf;

    const draw = (mode, frame, direction=1) => {
      const blink = !media.matches && performance.now()%3860 > 3720;
      const key = mode + ':' + frame + ':' + direction + ':' + blink;
      if (lastFrame === key) return;
      lastFrame = key;
      show(sprite, mode, frame, blink);
      sprite.style.transform = 'scaleX(' + direction + ')';
      shadow.style.transform = (mode==='sit'||mode==='pet') ? 'scaleX(.57)' : 'none';
    };
    const position = () => {
      button.style.transform = 'translateX(' + Math.round(x * track) + 'px)';
    };
    function fit() {
      const h = floor.clientHeight || 84;
      button.style.setProperty('--dog-fit', Math.round(h * W / H) + 'px');
      track = Math.max(0, floor.clientWidth - button.offsetWidth);
      speed = Math.max(24, button.offsetWidth * .405) / (1000 * (track || 1));
      position();
    }
    const resize = new ResizeObserver(fit);
    resize.observe(floor);
    resize.observe(button);
    fit();
    function change(mode, ms) {
      state = mode;
      duration = ms;
      elapsed = 0;
    }
    function next() {
      if (state === 'walk') {
        const s = ['sit','rest','stand','rest','sleep','stand'][step++ % 6];
        change(s, s === 'sleep' ? 6800 : 2300 + Math.random() * 2300);
      } else {
        target = x > .5 ? .08 + Math.random() * .24 : .68 + Math.random() * .24;
        facing = target > x ? -1 : 1;
        change('walk', Infinity);
      }
    }
    function tick(now) {
      const dt = Math.max(0,Math.min(70, now - last));
      last = now;
      if (state === 'pet') {
        elapsed += dt;
        draw('pet', Math.floor(elapsed / 54) % 16);
        if (elapsed >= duration) change('sit', 1900);
      } else if (hover || focus) {
        draw('sit', Math.floor(now/150) % 16);
      } else {
        elapsed += dt;
        if (state === 'walk') {
          const dist = dt * speed;
          x = Math.abs(target - x) <= dist || !track ? target : x - facing * dist;
          position();
          draw('walk', Math.floor(elapsed / 32) % 16, facing);
          if (x === target) next();
        } else {
          draw(state, Math.floor(elapsed / (state==='stand'?95:160)) % 16, state==='sit'?1:facing);
          if (elapsed >= duration) next();
        }
      }
      raf = requestAnimationFrame(tick);
    }
    let fade;
    button.addEventListener('click', ev => {
      ev.stopPropagation();
      change('pet', 1100);
      draw('pet', 0);
      clearTimeout(fade);
      for (const el of [sprite, heart]) for (const a of el.getAnimations()) a.cancel();
      if (media.matches) {
        heart.style.opacity = 1;
        fade = setTimeout(() => { heart.style.opacity = 0; draw('stand', 0, facing); }, 1000);
      } else {
        heart.animate([
          {opacity:0, transform:'translateY(20%) scale(.55)'},
          {opacity:1, transform:'translateY(-20%) scale(1.12)', offset:.18},
          {opacity:1, transform:'translateY(-46%) scale(1)', offset:.64},
          {opacity:0, transform:'translateY(-95%) scale(.9)'}
        ], {duration:1070, easing:'ease-out'});
        sprite.animate([{translate:'0 0'},{translate:'0 -10%'},{translate:'0 0'}], {duration:320,easing:'ease-out'});
      }
      floor.dispatchEvent(new CustomEvent('dogpet', {bubbles:true}));
    });
    button.addEventListener('pointerenter', e => { hover = e.pointerType === 'mouse'; });
    button.addEventListener('pointerleave', () => { hover = false; });
    button.addEventListener('focus', () => {
      focus = button.matches(':focus-visible');
      if (focus) button.style.outline = '2px dashed #ffeab1';
    });
    button.addEventListener('blur', () => { focus = false; button.style.outline = ''; });
    function motion() {
      cancelAnimationFrame(raf);
      clearTimeout(fade);
      heart.style.opacity = 0;
      for (const el of [sprite, heart]) for (const a of el.getAnimations()) a.cancel();
      draw('stand', 0, facing);
      change('stand', 2600);
      if (!media.matches) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }
    media.addEventListener('change', motion);
    motion();
    const api = { button, destroy() {
      cancelAnimationFrame(raf);
      clearTimeout(fade);
      media.removeEventListener('change', motion);
      resize.disconnect();
      button.remove();
      mounts.delete(floor);
    }};
    mounts.set(floor, api);
    return api;
  };
})();
