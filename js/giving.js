import { clamp, ease } from "./sea.js";

const { sin, cos, min, max, PI } = Math;
const plum = "#733877", gold = "#bc7943";

// One pen stroke, then a drop and the rings it sets in motion. The same
// clock drives the waves, so a modal or a hidden tab suspends both together.
export function inkPhase(seconds, still) {
  if (still) return { progress:1, fall:0, rings:0 };
  const time = max(0, seconds) % 7;
  return {
    progress:ease((time-.18)/1.18) * (1-ease((time-5.6)/1.3)),
    fall:clamp((time-1.36)/1.1),
    rings:clamp((time-2.46)/3.3),
  };
}

function jewel(c,x,y,r){
  c.save();
  c.translate(x,y);
  c.beginPath();
  c.moveTo(0,-r);
  for(let i=0;i<4;i++){
    c.quadraticCurveTo(r*.14,-r*.14,r,0);
    c.rotate(PI/2);
  }
  c.fill();c.restore();
}

// Mirrored, growing sprays echo the floral decoration on the printed page.
function sprig(c, length, spread, age, t){
  const bend = .047*sin(t*.7);
  function point(u){
    return [
      spread*(.21+.48*u+.26*sin(7*u-1.12)+bend*sin(4*u)),
      -length*u
    ];
  }
  const tip = .1+.9*ease(age/1.65);
  c.lineWidth=1.1;
  c.beginPath();
  for(let i=0;i<=68;i++) c.lineTo(...point(tip*i/68));
  c.stroke();
  for(let i=0;i<15;i++){
    const u=.12+i*.058;
    if(u>tip)break;
    const [x,y]=point(u),[nx,ny]=point(u+.005);
    const side=i%2?1:-1;
    const size=min(length*.117,spread*.45)*(.55+.45*sin(PI*u))*ease((tip-u)*11);
    c.save();
    c.translate(x,y);
    c.rotate(Math.atan2(ny-y,nx-x)+side*(.89+.19*sin(4*u+t*.67)));
    c.scale(size,size);
    c.fillStyle=i%4===0?gold:plum;
    c.beginPath();
    c.moveTo(0,0);
    c.bezierCurveTo(.24,-.34,.56,-.04,1,-.18);
    c.bezierCurveTo(.67,.12,.3,.31,0,0);
    c.fill();
    c.strokeStyle="#f7e8ce";c.lineWidth=.018;
    c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(.43,.01,.82,-.12);c.stroke();
    c.restore();
  }
  c.fillStyle=gold;
  jewel(c,...point(tip),min(spread*.094,10));
}

function ornaments(c,w,h,t,age,dx,dy){
  const small=w<h*.8;
  const r=min(w,h);
  c.save();
  c.strokeStyle=plum;
  for(const side of [-1,1]){
    c.save();
    c.translate(side>0?0:w,h*.739);
    c.scale(side,1);
    c.globalAlpha*=.65;
    sprig(c,h*(small?.148:.5),min(w*(small?.23:.153),h*.32),age,t+side*dx);
    c.restore();
  }
  c.translate(w*.5,h*(small?.194:.114)+dy*r*.012);
  const size=r*.024;
  for(const side of [-1,1]){
    c.save();c.scale(side,1);
    c.strokeStyle=gold;
    c.beginPath();c.moveTo(size*.62,0);
    c.bezierCurveTo(3*size,.4*size,4*size,-size,6*size,0);
    c.bezierCurveTo(5*size,-.22*size,4*size,.14*size,3*size,0);
    c.stroke();
    c.fillStyle=gold;
    jewel(c,size*6.72,0,size*.24);
    c.restore();
  }
  c.fillStyle=plum;
  jewel(c,0,0,size*(1+.09*sin(2*t)));
  c.fillStyle="#fff2cf";jewel(c,0,0,size*.34);
  c.restore();
}

function drawInk(c,w,h,t,phase,metrics){
  const {progress,fall,rings}=phase;
  const {width,y,outer}=metrics;
  const r=min(w,h);
  const weight=max(1.65,r*.0036);
  const x0=(w-width)*.5;
  const wave=u=>y+weight*(.54*sin(7*u+.45)+.22*sin(19*u)+
      1.1*sin(10*u-t*3)*sin(PI*u)*fall);
  c.save();
  c.fillStyle=plum;c.strokeStyle=plum;c.lineCap="round";
  c.beginPath();
  for(let j=0;j<=96;j++){
    const u=progress*j/96;
    c.lineTo(x0+width*u,wave(u)-weight*(.25+.34*sin(PI*u)));
  }
  for(let j=96;j>=0;j--){
    const u=progress*j/96;
    c.lineTo(x0+width*u,wave(u)+weight*(.26+.19*cos(9*u)));
  }
  c.fill();
  // Let the ink clear the final line of type before gravity takes over.
  const end=x0+width,edge=min(w*.953,max(end+r*.045,(w+outer)*.5+r*.036));
  const water=h*.806;
  // Keep a narrow screen's falling drop just inside the right-hand spray.
  const drift=w<h*.8 ? min(0,w*.735-edge) : 0;
  const landing=edge+drift;
  if(fall>0&&fall<1){
    const px=end+(edge-end)*ease(fall*2.55)+drift*ease((fall-.665)/.335);
    const py=wave(1)+(water-wave(1))*fall**2.9;
    const radius=weight*(1.75+.6*sin(fall*PI));
    c.save();c.translate(px,py);c.rotate(-.84*(1-ease(fall*2.6)));
    c.beginPath();c.moveTo(0,-radius*2.4);
    c.bezierCurveTo(radius*.15,-radius,radius*2,radius*.69,0,radius);
    c.bezierCurveTo(-radius*2,radius*.69,-radius*.15,-radius,0,-radius*2.4);
    c.fill();c.restore();
  }
  if(rings>0&&rings<1){
    for(let i=0;i<5;i++){
      const u=clamp((rings-i*.056)/.78);
      if(u<=0||u>=1) continue;
      const radius=r*(1-(1-u)**2)*.37;
      c.save();c.globalAlpha*=(1-u)**1.3;
      c.strokeStyle=i%2?"#ffbb79":"#fff5d4";c.lineWidth=weight*(1-u)*.9;
      c.beginPath();c.ellipse(landing,water,radius,radius*.152,0,0,PI*2);c.stroke();
      c.restore();
    }
    c.fillStyle="#fff0cc";
    for(let j=0;j<7;j++){
      const u=clamp(rings*(3+j%3));
      const x=landing+(j-3)*r*.038*u;
      jewel(c,x,water-r*(.062+.053*(j%2))*sin(u*PI),weight*1.8*(1-u));
    }
  }
  c.restore();
}

export function givingScene(node){
  const canvas=document.createElement("canvas");
  canvas.setAttribute("aria-hidden","true");
  canvas.hidden=true;
  document.querySelector("#ocean").after(canvas);
  const c=canvas.getContext("2d");
  let w,h,start,metrics;
  function resize(){
    metrics=null;
  }
  function paint(t,d,still,dx,dy){
    const away=Math.abs(d);
    if(away>=.52){
      canvas.hidden=true;
      start=undefined;
      return;
    }
    canvas.hidden=false;
    start??=t;
    if(!metrics){
      w=canvas.clientWidth;h=canvas.clientHeight;
      const density=min(2,devicePixelRatio,2400/w);
      canvas.width=Math.round(w*density);canvas.height=Math.round(h*density);
      c.scale(density,density);
      const row=node.rows[1];
      const em=row.querySelector("em");
      metrics={
        width:em.offsetWidth*1.025,
        outer:node.text.offsetWidth,
        y:node.text.offsetTop-node.text.offsetHeight*.5+row.offsetTop+row.offsetHeight*1.11,
      };
    }
    const age=still?3:t-start;
    c.clearRect(0,0,w,h);
    c.save();
    c.globalAlpha=1-ease((away-.11)/.41);
    ornaments(c,w,h,t,age,dx,dy);
    c.globalAlpha*=1-ease((away-.055)/.2);
    drawInk(c,w,h,t,inkPhase(age,still),metrics);
    c.restore();
  }
  return {resize,paint};
}
