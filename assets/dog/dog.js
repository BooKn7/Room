/* Natsu Room • milk-tea miniature dachshund. Drawn on a 96 × 72 design grid.
 * The default coat uses two-tone cel shading, round contours and tiny highlights.
 * Rendered locally, without fonts, image requests or external libraries. */
(() => {
  'use strict';
  const W=96, H=72, R=2, TAU=2*Math.PI;
  const mounts=new WeakMap(), memo=new Map();
  const styles={
    book:{line:'#673f35',light:'#ffe9b3',coat:'#f5be7a',mid:'#e89c58',shade:'#c97541',ear:'#ce804c',earTop:'#e69954',earLow:'#ac5c3b',milk:'#fff0cd',pink:'#f59787',face:1,eye:2.06,ink:'#412728',weight:1.45},
    chibi:{line:'#6b3b2f',light:'#ffe3a1',coat:'#f1a556',mid:'#de7e41',shade:'#b96139',ear:'#ac5737',earTop:'#d5753c',earLow:'#91442f',milk:'#fff2d8',pink:'#ff998f',face:1.12,eye:2.52,ink:'#3d2523',weight:1.65},
    bean:{line:'#765343',light:'#ffe7bf',coat:'#ffdaa0',mid:'#eab776',shade:'#d89c62',ear:'#d39563',earTop:'#efa96f',earLow:'#be784d',milk:'#fff2d8',pink:'#ffa594',face:.96,eye:1.56,ink:'#57362c',weight:1.85}
  };
  function styleName(s) { return Object.hasOwn(styles,s) ? s : 'book'; }
  function drawPose(state,frame,blink=false,style='book') {
    style=styleName(style);
    const key=[style,state,frame,+blink].join('/');
    if (memo.has(key)) return memo.get(key);
    const p=styles[style], bean=style==='bean', chibi=style==='chibi';
    const sheet=document.createElement('canvas');
    sheet.width=W*R;sheet.height=H*R;
    const c=sheet.getContext('2d');
    c.scale(R,R);c.lineJoin=c.lineCap='round';
    function scope(x,y,r,sx,sy,f) {
      c.save(); c.translate(x,y); c.rotate(r); c.scale(sx,sy); f(); c.restore();
    }
    function shape(path,fill,edge,thick=p.weight) {
      const o=typeof path==='string'?new Path2D(path):path;
      if (fill) {c.fillStyle=fill; c.fill(o);}
      if (edge) {c.lineWidth=thick;c.strokeStyle=edge;c.stroke(o);}
      return o;
    }
    function cut(path,f) { c.save(); c.clip(path); f(); c.restore(); }
    const stroke=(d,col,w)=>shape(d,null,col,w);
    function oval(x,y,rx,ry,col,edge,thick,rot=0) {
      const o=new Path2D();o.ellipse(x,y,rx,ry,rot,0,TAU);
      return shape(o,col,edge,thick);
    }
    const a=TAU*frame/16, s=Math.sin(a), co=Math.cos(a);
    const walk=state==='walk', sleep=state==='sleep', rest=state==='rest'||sleep, happy=state==='pet';
    const front=state==='portrait'||state==='sit'||happy||state==='curious';
    const breathe=(1-co)*.48, bounce=walk?(-.85+.85*Math.cos(a*2)):-breathe;
    const earSwing=walk?.095*Math.sin(a*2-.75):happy?.16*Math.sin(a*2):.028*s;
    function tail() {
      if(rest) {
        const d='M68 63 Q83 69 89 '+(59+2*s)+' Q86 68 73 67';
        shape(d,p.coat,p.line,1.4);
        return;
      }
      const endX=91+2*s, endY=33+7*s+bounce*.35;
      const d='M73 46 Q86 50 '+(endX-2)+' '+(endY+2)+' Q'+endX+' '+(endY-3)+' '+(endX+1)+' '+endY+' Q'+(endX+2)+' '+(endY+14)+' 80 50 L75 51 Z';
      shape(d,p.coat,p.line);
      if(!bean)stroke('M80 47 Q88 46 '+endX+' '+(endY+1),p.light,1.05);
    }
    function paw(x,y,near,phase,rot=0) {
      const u=(frame/16+phase)%1,t=(u-.61)/.39;
      const shift=walk?5.45*(u<.61?u/.305-1:Math.cos(t*Math.PI)):0;
      const rise=walk&&u>.61?3.6*Math.sin(t*Math.PI):0;
      scope(x,y+bounce*.58,rot,1,1,()=>{
        const q=shift, b=9-rise-bounce*.58;
        const d='M-4 -3 C-3 0 '+(q-6)+' '+(b-4)+' '+(q-5)+' '+(b-2)+' Q'+(q-5)+' '+(b+1)+' '+q+' '+(b+1)+' Q'+(q+5)+' '+(b+1)+' '+(q+4.5)+' '+(b-2)+' L4 -3 Z';
        const path=shape(d,near?p.coat:p.shade,p.line);
        cut(path,()=>{
          oval(q-1,b,6,3.8,near?p.milk:p.mid);
          if(!bean&&near){
            stroke('M'+(q-2)+' '+(b-.6)+'v1',p.mid,.73);
            stroke('M'+q+' '+(b-.6)+'v1',p.mid,.73);
          }
        });
        shape(path,null,p.line);
      });
    }
    function body() {
      tail();
      if(rest) {
        scope(0,bounce,0,1,1,()=>{
          const b=shape('M18 64 Q13 47 32 46 C47 46 49 43 63 43 C78 42 85 50 83 62 Q82 69 71 68 H33 Z',p.coat,p.line);
          cut(b,()=>{
            shape('M18 64 Q50 63 67 60 T84 53 V70 H10Z',p.mid);
            if(!bean) stroke('M39 48 Q68 40 77 49',p.light,2.4);
          });
          shape('M74 62 Q69 61 65 63 Q61 67 67 68 H76',p.mid,p.line,1.15);
        });
        oval(19,65.8,6.1,3.2,p.milk,p.line);
        oval(36,65.8,6.1,3.2,p.milk,p.line);
        return;
      }
      paw(43,57.1,false,.5);paw(63,57.1,false,.76);
      scope(0,bounce,0,1,1,()=>{
        const body=shape('M20 40 Q25 34 35 35 C49 38 57 36 67 36 C78 35 84 41 83 50 Q83 60 75 62 C68 64 61 59 54 60 C42 60 33 66 25 61 Q15 55 20 40Z',p.coat,p.line);
        cut(body,()=>{
          if(!bean){
            shape('M16 40 Q30 51 49 54 Q70 58 85 44 L85 68 H15Z',p.mid);
            shape('M15 39 Q25 44 41 46 Q38 55 26 58 L12 52Z',p.shade);
            shape('M17 42 Q22 48 28 50 Q28 58 43 60 Q30 66 19 58Z',p.milk);
            stroke('M34 38 Q45 40 58 38.5 T76 40',p.light,2.15);
            stroke('M57 41 Q60 40.5 62 40.5',p.light,.94);
            stroke('M77 40 Q80 42 80 44',p.light,1.25);
          }
        });
      });
      paw(32,59,true,0);paw(74,59,true,.26);
      scope(0,bounce,0,1,1,()=>{
        oval(31.8,56.4,4.4,3.7,p.coat);
        oval(74,55.7,5.6,4.7,bean?p.coat:p.mid);
        if(!bean) stroke('M69 58 Q69 52 74 51',p.shade,.75);
      });
    }
    function seated() {
      scope(48,0,0,1,1,()=>{
        const d='M11 62 Q21 68 25 '+(59+s*4)+' Q26 '+(55+s*4)+' 27 '+(58+s*4)+' Q28 68 17 68 L9 66Z';
        shape(d,p.coat,p.line);
        oval(-11,59,6.2,8,p.mid,p.line);oval(11,59,6.2,8,p.mid,p.line);
        const t=shape('M-11 41 Q0 38 11 41 C13 50 17 61 9 65 Q0 69 -9 65 Q-17 61 -11 41Z',p.coat,p.line);
        cut(t,()=>{
          oval(0,53,9.7,13,p.milk);
          if(!bean)shape('M-10 44 Q0 58 10 44 L13 40 H-13Z',p.mid);
        });
        for(const side of [-1,1])scope(7.3*side,60,side*.06,side,1,()=>{
          const d=shape('M-3.6 -2 Q-6 9 0 9 Q6.8 9 4 -5',p.coat,p.line,1.25);
          cut(d,()=>oval(.1,8,5.5,4,p.milk));
          if(!bean)stroke('M-1 8v.5 M1.4 8v.5',p.mid,1);
        });
      });
    }
    function collar(cx,cy,tilt) {
      scope(cx,cy,tilt,1,1,()=>{
        shape('M-12 -4 Q-3 0 12 -5 L12 -1 Q0 5 -12 0Z','#4caa78','#38634e',1.25);
        stroke('M-10 -2 Q-4 .2 8 -2','#9de5a3',1);
        oval(-1,2.7,2.5,2.4,'#f8bc47','#97562c',1);
        oval(-1.6,2.2,.85,.7,'#ffefac');
      });
    }
    function ear(x,y,rot,wide) {
      scope(x,y,rot,wide,1,()=>{
        const e=shape('M-3 -3 C2 -6 6 -2 8 5 C10 12 10 19 6 21 C2 24 -4 22 -5 17 C-6 11 -5 1 -3 -3Z',p.ear,p.line);
        cut(e,()=>{
          if(bean)return;
          shape('M-6 0 Q6 -9 8 7 Q7 16 1 17 Q-6 18 -5 9Z',p.earTop);
          shape('M-6 14 Q1 24 9 13 L11 25 H-7Z',p.earLow);
          stroke('M-1 -1 Q3 -2 5 3',p.coat,1.4);
          stroke('M6 6 L6.2 7.3',p.coat,1);
          stroke('M-2 11 Q-2 14 -1 15',p.ear,1);
          stroke('M6 17 Q5 19 3 19',p.earTop,1.15);
        });
        shape(e,null,p.line);
      });
    }
    function face() {
      const tilt=state==='curious'?-.18+.035*s : happy?.11*s : state==='portrait'?-.105 : rest?.025 : walk?.03*Math.cos(a*2) : .02*s;
      const mult=p.face*(front?1.17:rest?.98:1);
      const x=front?48:rest?27:(chibi?29.4:26.8);
      const y=front?28.1:bounce+(rest?47.5:31.6);
      const headY=front?y+bounce+(happy?1.8*Math.sin(a*2):0):y+(walk?.56*Math.cos(a*2):0);
      scope(x,headY,tilt,mult,mult,()=>{
        const turn=front?0:rest?-2.1:-3.65;
        const swing=earSwing+(rest?-.2:0);
        if(!front) ear(-14,-8,.085+swing*.74,-.86);
        const h=shape('M-18 4 C-19 -7 -13 -16 -2 -16.5 C10 -17 18 -10 18 .5 C21 11 13 16 1 16.3 C-11 16.7 -20 13 -18 4Z',p.coat,p.line);
        cut(h,()=>{
          if(!bean) {
            shape('M-21 -4 Q-16 10 -5 11 Q10 12 19 2 L22 19 H-21Z',p.mid);
            shape('M-14 -9 Q-1 -20 12 -11 Q4 -14 -5 -12Z',p.light);
            stroke('M-12 -10 Q-7 -15 0 -15',p.light,1.65);
            stroke('M3 -14.5 L4.5 -14.2',p.light,1.15);
          }
          if(chibi)shape('M-7 8 Q-2 4 -3 -6 Q0 -10 2 -6 Q3 3 6 9Z',p.milk);
          const fx=turn;
          scope(fx,0,0,1,1,()=>{
            if(!bean) {
              shape('M-14 13 Q-15 7 -7 7 Q-1 2 5 7 Q13 6 14 12 Q12 18 1 18 Q-10 18 -14 13Z',p.milk);
              if(!chibi) {
                stroke('M-10 -3.2 Q-8 -4.6 -6.6 -3.8',p.light,1.75);
                stroke('M6.8 -3.8 Q8.5 -4.6 10.1 -3.2',p.light,1.75);
              }
            } else oval(0,9.4,7,5,p.milk);
            for(const side of [-1,1]) {
              const ex=side*(chibi?8.7:bean?8:8.25);
              const eyeY=chibi?2.45:2.6;
              oval(ex*1.25,6.8,bean?2.4:3.1,bean?1.21:1.59,p.pink);
              if(!bean) {
                stroke('M'+(ex*1.25-1)+' 6.7l.3 -.5 M'+(ex*1.25+.6)+' 6.7l.3 -.5','#ffcbc1',.75);
              }
              if(happy) {
                stroke('M'+(ex-2.25)+' 3.5 q2.1 -3.4 4.45 -.1',p.ink,1.35);
              } else if(sleep||blink) {
                stroke('M'+(ex-2.2)+' 2.6 q2.2 2.1 4.4 0',p.ink,1.28);
              } else {
                oval(ex,eyeY,p.eye,p.eye*1.13,p.ink);
                if(!bean)oval(ex-.67,eyeY-.91,chibi?.69:.57,chibi?.69:.57,'#fff9dc');
              }
            }
            const nose=bean?1.75:2.2;
            scope(0,6.25,0,nose/2.2,nose/2.2,()=>{
              shape('M-2.2 -.2 C-2.4 -2 2.4 -2 2.2 -.2 Q2.1 1 .1 1.5 Q-1.5 1.2 -2.2 -.2Z',p.ink);
              if(!bean)oval(-.75,-.59,.65,.28,'#a47766');
            });
            if(happy||chibi&&!sleep&&!bean) {
              shape('M-2.2 9 Q0 8 2.2 9 Q2.1 12.7 0 12.7 Q-2.1 12.7 -2.2 9Z','#fe9b92','#754237',.79);
              stroke('M0 10.6v-1.1','#d76b64',.6);
            }
            stroke('M0 7.4 V8.4 M-3.9 8.6 Q-2.3 10.7 0 8.4 Q2.3 10.7 3.9 8.6',p.ink,bean?1.15:1.04);
          });
        });
        shape(h,null,p.line);
        if(front)ear(-16.9,-8,.12+swing,-.96);
        ear(front?16.9:14.5,-8,-.135-swing,front?.96:1.02);
      });
    }
    if(front)seated();else body();
    if(!rest)collar(front?48:29,front?49.6+bounce+(chibi?1.9:0):48.8+bounce+(chibi?1.9:0),front?0:.08);
    face();
    if(memo.size>285)memo.clear();
    memo.set(key,sheet);
    return sheet;
  }


  function canvas() {
    const el = document.createElement('canvas');
    el.width = W*R; el.height = H*R;
    el.style.cssText = 'display:block;position:absolute;inset:0;width:100%;height:100%;image-rendering:auto;pointer-events:none;';
    return el;
  }
  function show(el, state, frame, blink = false, style = 'book') {
    const ctx=el.getContext('2d');
    ctx.clearRect(0,0,W*R,H*R);
    ctx.drawImage(drawPose(state,frame,blink,style),0,0);
  }
  window.mountDachshundPortrait = function(el, style = 'book') {
    if (!el) return;
    const picture = canvas();
    picture.setAttribute('role','img');
    picture.setAttribute('aria-label','緑の首輪をつけたダックスフント');
    el.style.backgroundImage='none';
    el.replaceChildren(picture);
    show(picture, 'portrait', 0, false, style);
    return picture;
  };
  window.mountDachshund = function mountDachshund(floor, style = 'book') {
    if (!floor) return;
    if (mounts.has(floor)) return mounts.get(floor);
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'ダックスフントをなでる');
    button.style.cssText = 'all:unset;display:block;box-sizing:border-box;cursor:pointer;touch-action:manipulation;pointer-events:auto;position:absolute;left:0;bottom:0;max-width:100%;aspect-ratio:4/3;width:var(--dog-size,var(--dog-fit));outline-offset:2px;user-select:none;-webkit-tap-highlight-color:transparent;';
    const shadow = document.createElement('span');
    shadow.style.cssText = 'position:absolute;bottom:0;left:10%;width:80%;height:11%;border-radius:50%;background:rgba(74,31,29,.28);pointer-events:none;';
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
    let hover = false, focus = false, near = false, lastFrame = '', last = performance.now(), raf;

    const draw = (mode, frame, direction=1) => {
      const blink = !media.matches && performance.now()%3720 > 3590;
      const key = mode + ':' + frame + ':' + direction + ':' + blink;
      if (lastFrame === key) return;
      lastFrame = key;
      show(sprite, mode, frame, blink, style);
      sprite.style.transform = 'scaleX(' + direction + ')';
      shadow.style.transform = (mode==='sit'||mode==='pet'||mode==='curious') ? 'scaleX(.57)' : 'none';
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
        const s = ['sit','rest','stand','sleep','stand','rest'][step++ % 6];
        change(s, s === 'sleep' ? 6800 : 2300 + Math.random() * 2300);
      } else {
        target = step%6===3 ? .615 : x > .5 ? .16 + Math.random() * .14 : .65 + Math.random()*.15;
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
      } else if (hover || focus || near) {
        draw('curious', Math.floor(now/150) % 16);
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
    function nearby(event) {
      if (event.pointerType !== 'mouse' || media.matches) { near = false; return; }
      const r=button.getBoundingClientRect(), pad = Math.min(r.width*.19, 28);
      near = event.clientX > r.left-pad && event.clientX < r.right+pad &&
             event.clientY > r.top-pad && event.clientY < r.bottom+pad;
    }
    function away() { near = hover = false; }
    window.addEventListener('pointermove', nearby, {passive:true});
    window.addEventListener('blur',away);
    document.documentElement.addEventListener('pointerleave', away);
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
    const api = { button,
      setStyle(nextStyle) {
        style=styleName(nextStyle); lastFrame='';
        draw(media.matches ? 'stand' : state, 0, state==='sit'?1:facing);
      },
      destroy() {
      window.removeEventListener('pointermove', nearby);
      window.removeEventListener('blur',away);
      document.documentElement.removeEventListener('pointerleave',away);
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
