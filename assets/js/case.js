/* Maple veneer, brass catches and felt, drawn once on a fixed pixel grid. */
function drawRecordCase(){
 let ctx,seed=805;
 function rng(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const ink='#28192b',wood='#b7552a',dark='#602536';
 function r(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x|0,y|0,w|0,h|0)}
 function cut(x,y,w,h,c,k=2){r(x+k,y,w-2*k,h,c);r(x,y+k,w,h-2*k,c);if(k>1)r(x+1,y+1,w-2,h-2,c)}
 function timber(x,y,w,h,base){
  r(x,y,w,h,base);
  for(let j=0;j<h;j++){
   r(x,y+j,w,1,rng()<.45?'#ffffb509':'#4112270c');
   let a=x+Math.floor(rng()*19);
   while(a<x+w-3){
    const len=Math.min(x+w-a,3+rng()*44);
    r(a,y+j,len,1,rng()<.53?'#4b14251c':'#ffdf7b22');
    if(rng()<.35)r(a+2,y+j+1,Math.max(1,len-5),1,'#51233626');
    a+=len+2+rng()*20;
   }
  }
 }
 function rivet(x,y){cut(x-2,y-2,5,5,'#452336',1);r(x-1,y-1,3,3,'#c67b36');r(x-1,y-1,2,1,'#fff1a5');r(x-1,y,1,1,'#ffdc68')}
 function metal(x,y,w,h){
  cut(x,y,w,h,ink);cut(x+1,y+1,w-2,h-2,'#8c4933',1);r(x+2,y+2,w-4,h-5,'#d18942');
  r(x+2,y+2,w-4,Math.max(1,h*.28),'#ffcb69');r(x+3,y+1,w-6,1,'#fff0aa');r(x+2,y+3,1,h-7,'#ffda77');r(x+w-3,y+3,1,h-5,'#ad5d37');
  r(x+3,y+h-3,w-6,1,'#f5ae4d')
 }
 function clasp(x,y){
  cut(x-1,y+2,22,35,'#35152a75');metal(x,y,20,32);
  rivet(x+4,y+5);rivet(x+15,y+5);
  cut(x+3,y+10,14,18,'#502439');r(x+4,y+11,12,15,'#9c5639');
  metal(x+5,y+11,10,14);r(x+8,y+16,4,5,'#713634');r(x+8,y+16,4,1,'#381b29');
  metal(x+1,y+7,18,6);r(x+4,y+9,11,1,'#fff8b5')
 }
 function side(x,dir){
  for(let j=0;j<76;j++){
   let a=(j*.24)|0;const bx=x+dir*a;
   r(bx-7,161+j,15,1,ink);r(bx-5,161+j,11,1,dark);r(bx-3,161+j,7,1,wood);r(bx-3,161+j,3,1,'#ffb55a');
  }
 }
 ctx=document.querySelector('#case-back').getContext('2d');
 for(let j=0;j<7;j++)cut(46+6*j,300+j,288-12*j,18-j*2,'#100c2023',5);
 cut(68,42,244,177,ink,5);cut(70,44,240,172,'#83402c',4);cut(72,45,236,161,'#ffc877',3);
 timber(73,47,234,154,'#ad522e');cut(78,51,224,148,ink,3);cut(80,53,220,144,'#77323a');
 cut(82,55,216,138,'#411e32');r(86,59,208,134,'#35213a');
 for(let i=0;i<8;i++){r(86+i,58+i,208-i*2,1,'#170d2226')}
 for(const x of [80,276]){metal(x,39,24,9);rivet(x+5,43);rivet(x+18,43)}
 cut(68,160,244,100,ink);r(70,163,240,90,'#351d2d');r(70,162,240,3,'#b4673c');
 for(let y=0;y<76;y++)r(70-y*.23,163+y,240+y*.46,1,'#462334');
 for(let i=0;i<12;i++)r(75-i,172+i*5,230+i*2,2,'#30172e');
 side(69,-1);side(311,1);
 ctx=document.querySelector('#case-front').getContext('2d');
 for(let x of [69,272]){cut(x,299,40,13,ink,3);cut(x+2,301,36,8,'#743532');r(x+4,305,31,2,'#3e1b29')}
 cut(47,228,286,78,ink,4);cut(49,230,282,74,'#6d2a26',3);timber(51,234,278,65,'#b2542e');
 r(51,238,278,4,'#803329');r(51,291,278,1,'#7e322a');r(51,292,278,1,'#e6873f');r(51,300,278,1,'#ea9448');
 r(50,231,280,2,'#ffdd89');r(51,233,278,3,'#e3873e');r(52,237,276,1,'#ffa452');
 r(52,242,276,1,'#ff9850');r(52,296,276,3,'#842f2d64');
 for(let x of [68,287]){
  const sign=x===68?1:-1;
  r(x-1,230,27,73,'#3019296e');r(x,230,25,73,'#4a2330');r(x+2,231,21,69,'#77362c');
  r(x+3,231,17,8,'#bc6035');r(x+3,240,17,1,'#2a1927');r(x+5,274,13,23,'#64302c');
  for(let i=0;i<2;i++)for(let y=233;y<298;y+=4)r(x+4+15*i,y,1,2,'#ebab65');
  clasp(x+2,236);rivet(x+12,287);
  const left=sign>0?48:314;
  metal(left,229,18,12);metal(left,289,18,15);
  r(left+2,232,14,1,'#ffe38a');rivet(left+8,235);rivet(left+8,297);
  r(left+(sign>0?2:13),241,3,48,sign>0?'#ee8e4b':'#79352e')
 }
 cut(101,242,178,55,'#4b2025a1',3);metal(101,240,178,54);
 cut(105,244,170,46,'#623328');r(107,246,166,42,'#edd2a4');r(108,248,164,38,'#ffedc6');
 r(108,248,164,1,'#fff9de');r(110,285,160,1,'#e4bb80');
 for(const x of [111,268]){rivet(x,267)}
 for(let i=0;i<16;i++)r(115+rng()*148,250+rng()*33,1+rng()*2,1,'#94493019');
 ctx=document.querySelector('#case-lid').getContext('2d');
 cut(49,40,282,192,ink,5);cut(51,42,278,188,'#74352c',4);
 timber(53,44,274,184,'#bb5e31');
 for(let x of [68,287]){r(x,44,25,184,'#4b2232');r(x+2,44,21,184,'#7a392e');metal(x+2,204,21,22);rivet(x+12,211)}
 cut(133,96,114,69,'#422337');cut(136,99,108,63,'#f4cd7b');cut(139,102,102,57,'#542634');
 for(let j=-20;j<=20;j++){let w=Math.round(Math.sqrt(400-j*j));r(190-w,130+j,2*w+1,1,'#181424');if(Math.abs(j)<7)r(184,130+j,13,1,'#eb9f45')}
 r(188,128,4,4,'#361e2d');r(173,121,5,2,'#70526c');r(175,117,6,2,'#70526c');
}
