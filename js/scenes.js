// One continuous voyage. Each entry visits a moment in a repeating sky.
const skies = [
  ["#06171c","#14353c","#497074","#ffdfa0","#ed8845","#ffb655","#081b21"],
  ["#1c1721","#492937","#af6751","#ffedbc","#f69b51","#ffc16c","#291823"],
  ["#090f20","#162c4d","#536789","#fffbe2","#8cbad9","#b4d9f9","#0b172a"]
];
const portrait = matchMedia("(max-width:760px) and (orientation:portrait), (max-aspect-ratio:9/10)");
const tau = 2 * Math.PI;
function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}
function canvas(w, h, scale) {
  const surface = document.createElement("canvas");
  surface.width = Math.round(w * scale);
  surface.height = Math.round(h * scale);
  const c = surface.getContext("2d");
  c.scale(scale, scale);
  return c;
}
function line(c, color, width, ...coords) {
  c.beginPath();
  c.moveTo(coords[0], coords[1]);
  for (let k = 2; k < coords.length; k += 2) c.lineTo(coords[k], coords[k+1]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.stroke();
}
function dot(c,x,y,r,tint) {
  c.fillStyle = tint;
  c.beginPath();
  c.arc(x,y,r,0,tau);
  c.fill();
}
function gradient(g, ...stops) {
  stops.forEach(([at,tint]) => g.addColorStop(at,tint));
  return g;
}
function drawShip(c, dark, gold) {
  c.save();
  c.lineJoin="round";
  const rng=random(77);
  const rope=(...points) => line(c,dark,.87,...points);
  const hull = new Path2D("M-160 -38 Q-128 -19 -80 -20 L60 -21 88 -33 136 -34 129 -3 Q115 3 90 4 L-108 3 Q-139 -6 -160 -38Z");
  c.fillStyle=dark; c.fill(hull);
  for(let x=-117;x<=117;x+=8){
    c.fillStyle=gold+(rng()<.4?"a8":"42");
    c.fillRect(x,-11,3,1.6);
    if(x>82)c.fillRect(x,-24,3,2);
  }
  rope(-212,-60,-109,-20,101,-22,140,-36);
  rope(-210,-59,-130,-10);
  rope(-192,-52,-82,-169,10,-220,98,-153,145,-31);
  rope(-204,-57,10,-212,127,-20);
  rope(-123,-15,10,-218,64,-18);
  rope(-150,-37,10,-188,94,-137,178,-47);
  function sail(path){
    c.save();
    const p = new Path2D(path);
    c.fillStyle=dark; c.fill(p);
    c.strokeStyle=gold+"9c";c.lineWidth=.8;c.stroke(p);
    c.clip(p);
    for(let i=-210;i<180;i+=3.6){
      c.beginPath();c.moveTo(i,-230);c.quadraticCurveTo(i-35,-81,i-9,0);
      c.lineWidth=rng()*.85+.15;
      c.strokeStyle=gold+(rng()>.4?"21":"45");c.stroke();
    }
    c.restore();
  }
  for(let i=0;i<3;i++){
    const p=i*27;
    sail("M"+(-203+p)+" -59 Q"+(-151+p)+" -92 -81 "+(-168+i*8)+" L"+(-169+p)+" -55Z");
  }
  for(const [x,height,span,count] of [[-80,179,83,4],[10,225,112,5],[96,157,66,4]]){
    line(c,dark,3,x,-height,x,-14);
    for(let j=-3;j<=3;j++) rope(x,-height*.64,x+9*j,-19);
    for(let y=0;y<18;y++){
      const dy=height*.63-y*5;
      const w=1.6*y;
      if(dy>19)line(c,dark,.55,x-w,-dy,x+w,-dy);
    }
    const flag=-height+2;
    c.fillStyle=dark;
    c.fill(new Path2D("M"+x+" "+flag+" q-16 -6 -36 2 q13 0 36 5Z"));
    let y=-height+22;
    for(let j=0;j<count;j++){
      const half=span*(.19+.30*(j+1)/count);
      const h=(height-56)/count*(.68+.53*(j+1)/count);
      line(c,dark,1.8,x-half-5,y+1,x+half+4,y-2);
      sail("M"+(x-half+4)+" "+y+" l"+(2*half-6)+" -2 q-6 "+(h*.42)+" 8 "+h+
        " q"+(-half)+" "+(-h*.35)+" "+(-half*2-12)+" 4 q-5 "+(-h*.5)+" 10 "+(-h-2)+"Z");
      if(j===1)line(c,dark,3.7,x-7,y-5,x+7,y-5);
      y+=h+1;
    }
  }
  sail("M106 -97L159 -78 Q150 -66 162 -45L106 -51Z");
  line(c,dark,2,99,-48,172,-44);
  line(c,gold+"5f",1.5,-147,-27,-80,-16,68,-17,126,-30);
  c.restore();
}

function landscape(w,h,dpr,index) {
  const [base,sky,haze,light,rim,gold,dark]=skies[index%skies.length];
  const small=portrait.matches;
  const rng=random(439);
  const x=w*(small?.5:.744);
  const r=small? Math.min(.252*w,.139*h) : Math.min(w*.179,h*.282);
  const y=h*(small?.256:.425);
  const water=y+r*.83;
  const c=canvas(w,h,dpr);
  c.fillStyle=gradient(c.createLinearGradient(0,0,0,h),[0,base],[water*.7/h,sky],[water/h,haze],[1,base]);
  c.fillRect(0,0,w,h);
  const glow=gradient(c.createRadialGradient(x,y,0,x,y,r*2.1),[0,rim+"b0"],[.48,rim+"53"],[.62,rim+"1a"],[1,rim+"00"]);
  c.fillStyle=glow;c.fillRect(0,0,w,h);
  for(let i=0;i<w*h/1650;i++){
    const px=rng()*w,py=rng()*water;
    c.globalAlpha=.08+rng()*.64;
    dot(c,px,py,rng()**4*1.2+.3,light);
  }
  c.globalAlpha=1;
  for(const radius of [1.07,1.098,1.31]){
    c.strokeStyle=light+(radius>1.1?"34":"6c");c.lineWidth=.65;
    c.beginPath();c.arc(x,y,r*radius,0,tau);c.stroke();
  }
  for(let i=0;i<180;i++){
    const a=i/180*tau,co=Math.cos(a),si=Math.sin(a),l=i%5===0?1.14:1.114;
    line(c,light+"70",.65,x+r*1.098*co,y+r*1.098*si,x+r*l*co,y+r*l*si);
  }
  dot(c,x,y,r,gradient(c.createLinearGradient(0,y-r,0,y+r),[0,light],[.49,gold],[1,rim]));
  c.save();
  c.clip();
  for(let j=0;j<r*50;j++){
    const a=rng()*tau,t=Math.sqrt(rng())*r;
    c.fillStyle=rng()>.7?light+"52":dark+"1e";
    c.fillRect(x+Math.cos(a)*t,y+Math.sin(a)*t,rng()**5*7+.4,rng()*.85);
  }
  c.restore();
  // Long filaments of engraved cloud, broken at the edges.
  for(let i=0;i<36;i++){
    const bx=x+(rng()-.5)*r*3.7,by=y+(rng()-.36)*r*1.34;
    const len=(.15+rng()**2)*r;
    for(let j=0;j<16;j++){
      const dx=rng()-.5;
      c.fillStyle=(i%3?sky:light)+"22";
      c.fillRect(bx+dx*len,by+(rng()-.5)*len*.06,rng()*len*.6,.4+rng());
    }
  }
  // Distant coasts descend into a channel of open sea.
  for(let k=0;k<4;k++){
    c.fillStyle=[haze+"af",sky+"b0",sky,dark][k];
    c.beginPath(); c.moveTo(0,water);
    for(let px=0;px<=w+2;px+=2){
      const u=(px-x)/r;
      const edge=Math.max(0,Math.abs(u+.07)-.27-k*.225);
      const rock=Math.sin(u*5+k*2.3)*.072+Math.cos(u*13+k)*.025+Math.sin(u*29)*.009;
      const height=Math.min(1,edge)*(.28+.14*Math.cos(u*2+k)+rock+rng()*.016);
      c.lineTo(px,water-r*height);
    }
    c.lineTo(w,water+1);c.closePath();c.fill();
  }
  c.fillStyle=gradient(c.createLinearGradient(0,water,0,h),[0,sky],[.45,dark],[1,base]);
  c.fillRect(0,water,w,h-water);
  line(c,light+"ac",1,x-r*.87,water,x+r*.87,water);
  const sparks=[];
  for(let i=0;i<6800;i++){
    const depth=rng()**1.55;
    const py=water+depth*(h-water);
    const dx=(rng()-.5)*(1.42+depth)*r;
    const len=(.003+rng()**3*.082)*r*(.6+depth*2.1);
    const alpha=Math.exp(-Math.abs(dx)/(r*.22))*(1-depth)*rng()*.92;
    if(alpha<.045) continue;
    c.globalAlpha=alpha;
    c.fillStyle=i%2?gold:light;
    c.fillRect(x+dx,py,len,.5+rng()*(1+depth*3));
    if(i%7===0)sparks.push([x+dx,py,len,alpha,i]);
  }
  c.globalAlpha=1;
  // Each contour is a crest. Thin parallel strokes turn a wave into an engraving.
  for(let k=0;k<42;k++){
    const d=(k/42)**1.5;
    const baseLine=water+(h-water)*d;
    const amp=r*(.002+.09*d);
    const phase=rng()*tau;
    for(let j=0;j<5;j++){
      c.beginPath();
      for(let px=0;px<=w+4;px+=4){
        const vx=(px-x)/r;
        const z=vx*(13-d*8)+phase;
        const dy=amp*(Math.sin(z*.53)+.5*Math.sin(z)+.18*Math.sin(z*2.4)+.06*Math.sin(z*6)+rng()*.06);
        c.lineTo(px,baseLine+j*(.45+d*1.9)+dy*(1-j*.048));
      }
      c.strokeStyle=j===0?light+"30":j===1?dark+"c0":haze+"40";
      c.lineWidth=j===1?1+d*2:.6;c.stroke();
    }
  }
  const tint=small?
    gradient(c.createLinearGradient(0,0,0,h),[0,base+"77"],[.14,base+"00"],[.36,base+"00"],[.51,base+"ef"],[.86,base],[1,base]):
    gradient(c.createLinearGradient(0,0,w,0),[0,base+"ed"],[.30,base+"da"],[.48,base+"a1"],[.64,base+"00"],[.9,base+"00"],[1,base+"29"]);
  c.fillStyle=tint;c.fillRect(0,0,w,h);
  c.fillStyle=gradient(c.createLinearGradient(0,h*.7,0,h),[0,base+"00"],[1,base+"ed"]);
  c.fillRect(0,h*.7,w,h*.3);
  // The ship is drawn once into its own high-resolution plate.
  const size=r*1.6, ship=canvas(size,size*.75,dpr);
  ship.translate(size*.54,size*.718);
  ship.scale(size/427,size/427);
  drawShip(ship,dark,light);
  return {back:c.canvas,ship:ship.canvas,x,y,r,size,water,light,dark,sparks,small};
}

export function stage(host){
  let plate, frame, paused=true, index=0, elapsed=0, last=0, resizeTimer;
  const front=document.createElement("canvas");
  const c=front.getContext("2d");
  function draw(now) {
    if(!plate) return;
    if(last) elapsed+=Math.min(60,now-last)/1000;
    last=now;
    const {x,y,r,water,size,ship,light,sparks,small}=plate;
    c.clearRect(0,0,innerWidth,innerHeight);
    c.save();
    c.translate(x+r*.045*Math.sin(elapsed*.19),water+.009*r*Math.sin(elapsed*1.25));
    c.rotate(.014*Math.sin(elapsed*.94));
    c.drawImage(ship,-size*.54,-size*.718,size,size*.75);
    c.restore();
    c.fillStyle=light;
    for(const [sx,sy,len,a,n] of sparks){
      if(small && sy>innerHeight*.425) continue;
      const fade=1-(sy-water)/(innerHeight-water);
      c.globalAlpha=a*fade*(.58+.4*Math.cos(n+elapsed*(n%4+1)));
      c.fillRect(sx+Math.sin(elapsed*.8+n)*6,sy,len,1.3);
    }
    c.globalAlpha=1;
    for(let i=0;i<9;i++){
      const t=elapsed*.48+i*13.18;
      const bx=x+r*(i%2?-.96:1.12)+r*.23*Math.sin(t*.28);
      const by=y-r*(.25+.27*Math.sin(i*18.5))+.05*r*Math.cos(t*.45);
      const v=r*(.012+.018*(i%4)/3);
      const wing=(Math.sin(t*4.2)*.48+.31)*v;
      c.beginPath();c.moveTo(bx-v,by-wing);
      c.quadraticCurveTo(bx-v*.55,by-wing*.96,bx,by);
      c.quadraticCurveTo(bx+.42*v,by-wing*.82,bx+v,by-wing-.15*v);
      c.strokeStyle=i%2?light+"ca":plate.dark;
      c.lineWidth=Math.max(.7,v*.2);c.stroke();
    }
  }
  function loop(now){
    if(now-last>38) draw(now);
    frame=requestAnimationFrame(loop);
  }
  function sync() {
    cancelAnimationFrame(frame);
    last=0;
    if(!paused && !document.hidden) frame=requestAnimationFrame(loop);
  }
  function paint(animate=false) {
    const scale=Math.min(devicePixelRatio||1,2,3200/innerWidth);
    const old=plate?.back;
    plate=landscape(innerWidth,innerHeight,scale,index);
    front.width=plate.back.width;
    front.height=plate.back.height;
    c.scale(scale,scale);
    host.replaceChildren(plate.back,front);
    if(animate && old) {
      host.insertBefore(old,front);
      old.animate({opacity:[1,0]},{duration:275,easing:"ease-out"}).onfinish=()=>old.remove();
    }
    draw(performance.now());
  }
  addEventListener("resize",()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>paint(),100)});
  document.addEventListener("visibilitychange",sync);
  return {
    pause(stop){paused=stop;sync()},
    show(next,animate){index=next;paint(animate)}
  };
}
