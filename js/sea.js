import { canvas, drawShip, random } from "./ship.js";

const {sin,cos,PI,round,pow,min,max} = Math;
const tau=2*PI;
export const clamp=x=>max(0,min(1,x));
export const ease=x=>clamp(x)**2*(3-2*clamp(x));
const ink="#081e40";
const colors = {
  // Sky, haze, ink, far water, middle water, near water, foam, sunlight, sea level.
  cover:   "f7f2e4 f9e5be 092958 709eac 195595 06204b d1ede0 f4ac42 .605",
  love:    "071632 244675 f5ecd3 365a8a 122e56 050e27 a6d8eb fac578 .840",
  eclipse: "e4c389 f5dc9c 0d3553 8e9c91 255574 0b2643 f5e5b8 fff2bf .875",
  children:   "f3e8d2 f8d196 1a3652 7ca1a0 24667b 092b49 c1e0cd f99b48 .696",
  giving:  "fbf1dc ecc9bc 392745 96788d 664d78 272047 fde4cb f1aa55 .737",
  boundless:    "f7e0a5 ffd178 112b48 59879d 104f71 08233b ead39d fff4cc .794",
  pleats:  "9abcbc caddbb 102c48 659699 193e5c 091931 dce5cc fbd891 .892",
  friendship:    "101f38 2f4c60 f0e8ce 50788a 214866 091a2b a1dace ffb469 .739",
  joy:     "f4f0de d4e7e1 0a3366 7dafb4 1a5581 082849 d2f4ed f3be58 .695",
  twin:    "afaed0 eebea1 1c2851 837fa5 373a70 101d40 c7c1e2 fbc98d .868",
  time:    "0d1634 3e456a f5edd5 545b7f 27345b 070f27 b1c2dc fdf3cb .731",
  portrait:"f5edd7 c8dccd 1a3652 6695a1 265173 0a2343 cbe4d5 efb55a .861",
};
const rgb=hex=>hex.match(/../g).map(x=>parseInt(x,16));
const schemes=Object.fromEntries(Object.entries(colors).map(([k,v])=>{
  const tokens=v.split(" ");
  const water=Number(tokens.pop());
  return [k,{water,swatches:tokens.map(rgb)}];
}));
const lerp=(a,b,u)=>a+(b-a)*u;
const tint=(a,b,u)=>a.map((v,j)=>lerp(v,b[j],u));
const css=c=>"rgb("+c.map(round).join(",")+")";
const disc=(c,x,y,r)=>{c.beginPath();c.arc(x,y,max(0,r),0,tau);c.fill()};
const path=(c,x1,y1,x2,y2)=>{c.moveTo(x1,y1);c.lineTo(x2,y2)};

function prepare(el,w,h,dpr){
  el.width=round(w*dpr);el.height=round(h*dpr);
  const c=el.getContext("2d");c.scale(dpr,dpr);
  return c;
}

function printTexture(){
  const noise=canvas(200,200,1);
  const img=noise.createImageData(200,200);
  const rng=random(1125);
  for(let i=0;i<img.data.length;i+=4){
    img.data[i]=img.data[i+1]=img.data[i+2]=rng()>.5?255:0;
    img.data[i+3]=round(19*rng());
  }
  noise.putImageData(img,0,0);
  document.querySelector("#paper").style.backgroundImage="url("+noise.canvas.toDataURL()+")";
}

export function sea(){
  let w,h,sky,c,ship,levels;
  const back=document.querySelector("#sky"), front=document.querySelector("#ocean");
  const root=document.documentElement;
  printTexture();
  function resize(){
    w=max(1,front.clientWidth);h=max(1,front.clientHeight);
    const density=min(devicePixelRatio,2,2300/w);
    sky=prepare(back,w,h,density);
    c=prepare(front,w,h,density);
    const s=canvas(430,302,2);
    s.translate(229,279);
    drawShip(s,ink,"#ffe2a3");
    ship=s.canvas;
    levels=w<600?14:19;
  }
  resize();

  function heavens(t,p,horizon,shipX,visible,dx,dy,night){
    const [top,mist,fg,,,,,light]=p;
    const bg=sky.createLinearGradient(0,0,0,horizon);
    bg.addColorStop(0,css(top));bg.addColorStop(.58,css(tint(top,mist,.34)));bg.addColorStop(1,css(mist));
    sky.fillStyle=bg;sky.fillRect(0,0,w,h);
    const orb=min(w*.207,h*.151);
    const x=shipX+dx*w*.022;
    const y=horizon-orb*.36 + dy*orb*.09;
    const rng=random(718);
    if(night>.005){
      sky.fillStyle=css(light);
      for(let k=0;k<220;k++){
        const u=rng()*w, v=rng()*horizon;
        sky.globalAlpha=(.42+.28*sin(t*.84+k))*night;
        const r=.3+rng()**4*1.2;
        disc(sky,u+sin(t*.2+k)*2,v,r);
        if(k%21===0){
          sky.fillRect(u-.5,v-4,1,8);
          sky.fillRect(u-3,v-.45,6,.9);
        }
      }
    }
    if(visible<.001){sky.globalAlpha=1;return}
    sky.globalAlpha=visible;
    sky.fillStyle=css(light);disc(sky,x,y,orb);
    sky.strokeStyle=css(light);
    sky.lineWidth=.7;
    sky.beginPath();
    for(let j=0;j<118;j++){
      const a=j*tau/118;
      const r=orb*(j%2===0?1.26:1.155)+sin(t+j)*1.8;
      path(sky,x+cos(a)*orb*1.045,y+sin(a)*orb*1.045,x+r*cos(a),y+r*sin(a));
    }
    sky.stroke();
    // Wind-streaked clouds, composed of tapered, broken lines.
    sky.lineCap="round";
    for(let i=0;i<12;i++){
      const u=w*((i%2?.77:.16)+.41*(rng()-.5)) + sin(t*.056+i)*w*.035;
      const v=horizon-h*(.015+.175*rng());
      sky.strokeStyle=css(i%3?fg:light);
      sky.globalAlpha=visible*(i%3?.125:.48);
      sky.beginPath();
      for(let j=0;j<13;j++){
        const s=(rng()-.5)*w*.19;
        const b=v+(rng()-.5)*min(18,h*.024);
        const len=(.007+rng()*.107)*w;
        path(sky,u+s,b,u+s+len,b+sin(i)*.75);
      }
      sky.stroke();
    }
    // Hazy headlands. The far coast moves more slowly than the nearby swell.
    for(let n=0;n<3;n++){
      sky.globalAlpha=visible*(.22+n*.12);
      sky.fillStyle=css(tint(fg,p[3],.76-n*.22));
      for(let side=0;side<2;side++){
        const len=w*(.39-.077*n-.042*side);
        sky.beginPath();sky.moveTo(side*w,horizon+2);
        for(let j=0;j<=130;j++){
          const u=j/130,f=u*18+n*7+side*2;
          const v=(1-u)**1.35*(.75+.19*sin(f)+.143*cos(f*2.3)+.06*sin(8*f)+.06*rng());
          sky.lineTo(side*w+(side?-1:1)*u*len+dx*n*5,horizon-v*(.092-.022*n)*h);
        }
        sky.lineTo(side?w-len:len,horizon+2);
        sky.closePath();sky.fill();
      }
    }
    sky.globalAlpha=visible;sky.strokeStyle=ink;sky.lineWidth=1.45;
    for(let j=0;j<7;j++){
      const bx=shipX+(j<4?-1:1)*(min(w*.24,h*.31)*(1+.25*cos(j*2.4))+w*.031*sin(t*.22+j));
      const by=horizon-h*(.092+.083*sin(j*1.59)+.013*sin(j*4.3+t*.61));
      const len=min(h,w)*(.005+.007*(.5+.5*cos(j*5.3)));
      const wing=len*(.33+.4*sin(j+t*(2.4+j*.12)));
      sky.beginPath();sky.moveTo(bx-len,by-wing);
      sky.quadraticCurveTo(bx-len*.43,by-wing,bx,by);
      sky.quadraticCurveTo(bx+len*.53,by-wing-len*.23,bx+len,by-wing-len*.19);sky.stroke();
    }
    sky.globalAlpha=1;
  }

  function paint(t,from,to,f,dx,dy,scroll,ripples,still){
    const v=ease(f);
    const a=schemes[from],b=schemes[to];
    const p=a.swatches.map((swatch,k)=>tint(swatch,b.swatches[k],v));
    const tide=lerp(a.water,b.water,v);
    const cover=from==="cover"?1-v:to==="cover"?v:0;
    const dusk=clamp((145-p[0][0])/100);
    const surge=still?0:sin(PI*f)**4;
    const horizon=h*(tide-.125*surge);
    const departure=from==="cover"?v:to==="cover"?v-1:0;
    const shipX=w*(.5+departure*.31+sin(t*.34)*.009-dx*.025);
    const controls=f<.5?a:b;
    root.style.setProperty("--ink",css(controls.swatches[2]));
    root.style.setProperty("--sky",css(controls.swatches[0]));
    if(!still && f>.005 && f<.995 && (from==="cover"||to==="cover")){
      // The sun opens into the first night. On the return, the eye in the
      // last drawing expands to reveal the ship, closing the loop.
      const outward=from==="cover";
      const x=w*(outward?.5:w<h*.8?.5:.27);
      const y=outward?horizon*.89:h*(w<h*.8?.21:.315);
      const reveal=ease((f-.07)/.78);
      const rx=outward?w*.92*reveal**1.74:Math.hypot(w,h)*reveal;
      const ry=outward?h*(.04+reveal*.95):rx;
      const daylight=outward?a.swatches:b.swatches;
      const night=outward?b.swatches:a.swatches;
      const day=()=>heavens(t,daylight,horizon,shipX,1,dx,dy,0);
      const dark=()=>heavens(t,night,horizon,shipX,0,dx,dy,1);
      if(outward)day();else dark();
      sky.save();
      sky.beginPath();sky.ellipse(x,y,rx,ry,0,0,tau);sky.clip();
      if(outward)dark();else day();
      sky.restore();
      if(rx>2){
        sky.strokeStyle="#ebc98a";sky.lineWidth=1;
        for(const add of [1,6,10]){
          sky.beginPath();sky.ellipse(x,y,rx+add,ry+add,0,0,tau);sky.stroke();
        }
      }
    }else heavens(t,p,horizon,shipX,cover,dx,dy,dusk);
    c.clearRect(0,0,w,h);
    const [,,,far,middle,near,foam,light]=p;
    const R=random(31);
    const breadth=min(w*1.68,h*1.9);
    const seaDepth=h-horizon;
    const span=round(min(590,max(195,w*.35)));
    const shipAt=round(levels*.48);
    const arr=new Float32Array(span+1);
    for(let layer=0;layer<=levels;layer++){
      const d=layer/levels;
      const depth=pow(d,2.16);
      const y=horizon+depth*seaDepth*1.18;
      const amp=(.7+(seaDepth*(.185+.11*surge))*pow(d,1.93));
      const size=(1.15-.86*d)*w/breadth;
      const time=t*(.41+.23*d)+scroll*.36;
      const phase=layer*2.38;
      const freq=13.2*size;
      const offset=phase+time*(layer%4===0?-.82:1);
      const hue=d<.5?tint(far,middle,d*2):tint(middle,near,2*d-1);
      const body=css(tint(hue,near,layer%2===0?.035:.155));
      const shine=css(tint(hue,foam,.32+.15*(1-d)));
      // Several crossing wave trains, fine wind ripples and stronger near crests.
      // Spacing and height both increase from the horizon towards the viewer.
      for(let j=0;j<=span;j++){
        const u=j/span-.5;
        const k=freq*u;
        const a=k+offset+sin(1.34*k+time+phase)*.35;
        const b=2.56*k-time*1.36+phase*1.81;
        const s=.55*sin(a)+.14*sin(2*a+.45)+.255*sin(b)+.13*sin(5.4*k+phase+.84*time);
        const ripples=.052*sin(12*k+phase-2*time)+.026*sin(26*k+2.83*time);
        const calm=1-.55*cover*Math.exp(-u*u*39);
        arr[j]=y+amp*calm*(s+ripples);
      }
      if(layer===shipAt&&cover>.002){
        const center=round(clamp(shipX/w)*span);
        const scale=min(w*.69,h*.54)/430*(.78+.22*cover);
        const end=max(2,round(95*scale/w*span));
        const bow=arr[max(0,center-end)],stern=arr[min(span,center+end)];
        const shipY=(arr[center]*.54+(bow+stern)*.23)+2;
        c.save();c.globalAlpha=ease(cover*1.3);
        c.translate(shipX,shipY);
        c.rotate(Math.atan2(stern-bow,end*2*w/span)*.72);
        c.scale(scale,scale);
        c.drawImage(ship,-229,-279,430,302);c.restore();
      }
      const pixel=w/span;
      for(const pt of ripples){
        const age=t-pt.t;
        const yy=(y-pt.y)*1.7;
        const radius=age*124;
        if(Math.abs(yy)>radius+74)continue;
        const pulse=(1-age/1.6)*(pt.strong?12:4);
        const start=max(0,round((pt.x-radius-80)/pixel));
        const end=min(span,round((pt.x+radius+80)/pixel));
        for(let j=start;j<=end;j++){
          const dist=Math.sqrt((j*pixel-pt.x)**2+yy*yy)-radius;
          arr[j]+=pulse*sin(dist*.092)*Math.exp(-dist*dist/1390);
        }
      }
      c.beginPath();c.moveTo(0,h+1);
      for(let j=0;j<=span;j++)c.lineTo(j*pixel,arr[j]);
      c.lineTo(w,h+1);c.closePath();
      c.fillStyle=body;c.fill();
      c.lineWidth=max(.55,1.3*d);
      c.strokeStyle=shine;c.stroke();

      // Follow the contours with broken parallel cuts, like ink on an engraving.
      const lines=2+round(depth*11);
      c.strokeStyle=shine;c.lineWidth=.53+d*.33;
      c.beginPath();
      for(let l=1;l<=lines;l++){
        const gap=l*(1.1+depth*seaDepth*.016);
        const drift=l/lines;
        let move=true;
        for(let j=0;j<=span;j+=2){
          const z=j/span;
          const yy=arr[j]+gap+(y-arr[j])*drift*.37+sin(z*36+phase+time+l*.33)*drift*amp*.09;
          if(sin(z*56+l*1.3+phase+time)+.56*cos(z*119-l)>.4-drift*.7){
            if(move)c.moveTo(j*pixel,yy);else c.lineTo(j*pixel,yy);
            move=false;
          }else move=true;
        }
      }
      c.stroke();
      c.fillStyle=css(foam);c.strokeStyle=css(foam);
      c.lineWidth=.62+depth*1.41;
      c.beginPath();
      for(let j=0;j<span;j++){
        const value=(y-arr[j])/amp;
        if(value>.37+sin(j*.075+time)*.16)path(c,j*pixel,arr[j],(j+1)*pixel,arr[j+1]);
      }
      c.stroke();
      for(let j=0;j<span;j++){
        const salt=R(),hiss=R();
        const value=(y-arr[j])/amp;
        if(value>.32&&salt<value*.72){
          c.globalAlpha=.42+.54*hiss;
          c.fillRect(j*pixel,arr[j]-salt*depth*12*hiss,1+depth*1.4,1.1+depth*1.1);
          c.fillRect(j*pixel+hiss*4,arr[j]+salt*depth*12,1+salt*6,1);
        }
      }
      c.globalAlpha=1;
      // A path of light widens and breaks into glints across the swells.
      c.fillStyle=css(tint(light,foam,.43));
      for(let n=0;n<35;n++){
        const z=shipX/w+(R()-.5)*(.12+depth*.29)+sin(n*4.1+time)*.014;
        const j=round(clamp(z)*span);
        const yy=arr[j]+R()*(3+depth*28);
        c.globalAlpha=cover*(.28+.28*sin(n+phase+2*time));
        c.fillRect(w*z,yy,w*(.002+R()*.026),.6+d*1.4);
      }
      c.globalAlpha=1;
    }
  }
  return {resize,paint};
}
