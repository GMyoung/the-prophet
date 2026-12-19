import { sea, ease, clamp } from "./sea.js";
import { scenes, wrap, distance } from "./book.js";
import { givingScene } from "./giving.js";

const $=q=>document.querySelector(q);
const svgNS="http://www.w3.org/2000/svg";
const tau=Math.PI*2;
const {sin,cos,abs,min,max,round}=Math;
// Optional words per line and italic line indices. Copy lives only in the book.
const directions={
  separation:[[5,4,3,3,2],[2,4]],
  giving:[[4,3,4],[1]],
  "self-knowledge":[[3,2,1,2],[]],
  joy:[[2,3,1],[0,2]],
};

export function imageFor(item){
  const img=new Image();
  img.alt=item.alt;
  if(item.inverted)img.className="reversed";
  img.decoding="async";
  img.src="assets/plates/"+item.id+".jpg";
  return img;
}

function fitTitle(){
  const ctx=document.createElement("canvas").getContext("2d");
  ctx.font="100px Ant,Impact,sans-serif";
  const h=$(".cover h1");
  for(let el of [...h.children]){
    const word=el.textContent.toUpperCase();
    if(el.tagName==="SPAN"){
      const svg=document.createElementNS(svgNS,"svg");
      const text=document.createElementNS(svgNS,"text");
      text.textContent=word;
      svg.setAttribute("preserveAspectRatio","none");
      svg.append(text);el.replaceWith(svg);el=svg;
    }
    const m=ctx.measureText(word);
    el.setAttribute("viewBox",[-m.actualBoundingBoxLeft,-m.actualBoundingBoxAscent,
      m.actualBoundingBoxLeft+m.actualBoundingBoxRight,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent].join(" "));
  }
}
function lettering(button,item){
  const copy=item.en||item.title;
  const [counts,stress]=directions[item.id]||(item.en?[[],[]]:[[1,1],[1]]);
  const words=copy.split(" ");
  const lines=counts.map(n=>words.splice(0,n).join(" "));
  // Unknown lengths use normal text wrapping instead of an editorial line break.
  if(lines.join(" ")!==copy||lines.some(line=>line.length>22)){
    button.textContent=copy;button.classList.add("flow");
  }else{
    lines.forEach((line,i)=>{
      const row=document.createElement("span");
      if(item.id==="self-knowledge"){
        // Animate only the letters already in this line of the printed passage.
        for (const ch of line) {
          const glyph=document.createElement("bdi");
          glyph.textContent=ch;
          row.append(glyph);
        }
      }else if(stress.includes(i)){
        const italic=document.createElement("em");italic.textContent=line;row.append(italic);
      }else row.textContent=line;
      button.append(row," ");
    });
  }
  if(!item.en){
    const svg=document.createElementNS(svgNS,"svg");
    svg.setAttribute("viewBox","0 0 92 38");svg.setAttribute("aria-hidden","true");
    const path=document.createElementNS(svgNS,"path");
    path.setAttribute("d","M1 19H89M72 2Q77 16 89 19Q77 22 72 36");
    path.setAttribute("stroke","currentColor");path.setAttribute("stroke-width",2);path.setAttribute("fill","none");svg.append(path);
    button.append(svg);
  }
}
function mount(scene,open){
  const el=document.createElement("section");
  el.className="scene "+scene.mode;
  const art=[];
  let text;
  for(const item of scene.items){
    const b=document.createElement("button");
    b.setAttribute("aria-label",item.en||item.alt||item.title);
    b.onclick=()=>open(item);
    if(item.alt){
      b.className="illustration"+(art.length?" second":"");
      art.push(b);b.append(imageFor(item));el.prepend(b);
    }else{
      text=b;b.className=item.en?"verse":"note";lettering(b,item);el.append(b);
    }
  }
  if(art.length===2)el.insertBefore(art[0],art[1]);
  $("#voyage").append(el);
  const rows=text?[...text.children]:[];
  return {el,art,text,rows,letters:rows.map(row=>[...row.querySelectorAll("bdi")])};
}

function screenEffects(c,w,h,m,t,d,a,dx,dy){
  const r=min(w,h);
  const x=w*(.5+.015*dx), y=h*(.46-.1*d);
  c.save();c.globalAlpha=a;c.lineWidth=.85;
  const arc=(x,y,r,ratio=1,angle=0)=>{
    c.beginPath();c.ellipse(x,y,r,r*ratio,angle,0,tau);c.stroke();
  };
  const stroke=(u,v,s,b)=>{c.moveTo(u,v);c.lineTo(s,b)};
  if(m==="eclipse"||m==="twin"){
    c.strokeStyle=m==="eclipse"?"#67461e":"#fce8c4";
    c.translate(x,y);
    c.rotate(t*.055-d*1.2);
    for(let k=0;k<4;k++)arc(0,0,r*(.55+.039*k),.58+k*.075,(k-1)*.15);
    c.fillStyle="#ffe6a2";
    for(let i=0;i<9;i++){
      c.rotate(tau/9);
      const l=i%3===0?8:3;
      c.beginPath();c.arc(0,r*.62,l,0,tau);c.fill();
    }
  }else if(m==="boundless"){
    const vanY=h*(.116-d*.46+dy*.045);
    c.strokeStyle="#4b46368a";
    c.beginPath();
    for(let i=-46;i<=46;i++){
      const u=i*.078;
      const far=h*(1.8+.16*sin(t*.41));
      stroke(x,vanY,x+sin(u)*far*max(1,w/h),vanY+cos(u)*far);
    }
    c.stroke();
    c.fillStyle="#f8bb47";c.beginPath();c.arc(x,vanY,r*.064,0,tau);c.fill();
    c.strokeStyle="#fff2b4";arc(x,vanY,r*.073);
  }else if(m==="love"||m==="joy"){
    const left=m==="love"?.76:.22;
    const rx=w<h*.8?x:w*left;
    const ry=h*((m==="love"?(w<h*.8?.403:.755):(w<h*.8?.35:.53))+d*.16);
    c.strokeStyle=m==="love"?"#ccebe7":"#225680";
    for(let j=0;j<14;j++){
      const f=wrap(j/14+t*.056-d*.58,1);
      c.globalAlpha=a*.56*sin(f*Math.PI);
      arc(rx,ry,f*r*.56,.08+f*.17,sin(t*.21)*.025);
    }
  }else if(m==="friendship"){
    c.strokeStyle="#fbc579";c.lineWidth=1.5;
    c.beginPath();c.setLineDash([8,7]);c.lineDashOffset=-t*8+d*420;
    if(w<h*.8){
      c.moveTo(0,h*.33);
      c.bezierCurveTo(w*.5,h*(.43+d*.19),w*.51,h*.15,w,h*(.12+.045*sin(t*.5)));
    }else{
      c.moveTo(0,h*.69);
      c.bezierCurveTo(w*.72,h*(.87+d),w*.36,h*.2,w,h*.09+sin(t*.5)*h*.09);
    }
    c.stroke();
  }else if(m==="children"||m==="time"){
    const cx=w*(w<h*.8?.49:.27);
    const cy=h*(w<h*.8?.21:.315)-d*h*.16;
    c.strokeStyle=m==="time"?"#ffedc2":"#ac622c";
    for(let j=0;j<3;j++)arc(cx,cy,r*(.206+.012*j+sin(t*.52+j)*.005+d*d*.5));
    for(let j=0;j<58;j++){
      const u=j/58*tau+t*.05;
      c.beginPath();
      stroke(cx+cos(u)*r*.25,cy+sin(u)*r*.25,cx+cos(u)*r*.257,cy+sin(u)*r*.257);c.stroke();
    }
  }
  c.restore();
}

// A weft of curved threads drifts between the pleated drawings and On Friendship.
// A touch displaces neighbouring threads, then the disturbance travels outward.
function threads(c,w,h,f,t,live,dx){
  if(f<=.04||f>=.95)return;
  const open=sin((f-.04)/.91*Math.PI);
  const step=max(7,w/118);
  c.save();c.beginPath();c.globalAlpha=open*.8;
  c.strokeStyle="#f9dfad";c.lineWidth=.85;
  for(let x=-w*.13;x<w*1.14;x+=step){
    for(let n=0;n<=34;n++){
      const v=n/34,y=h*v;
      const a=t*.78+f*5.3+x/w*9;
      const bend=sin(v*7+a)+.58*sin(v*11-a*1.42)+dx;
      let px=x+open*w*.065*bend*sin(v*Math.PI);
      for(const r of live){
        const age=t-r.t;
        const dst=Math.hypot(px-r.x,y-r.y)-age*210;
        px+=open*24*sin(dst*.024)*Math.exp(-dst*dst/13000)*(1-age/1.6);
      }
      if(n===0)c.moveTo(px,y);else c.lineTo(px,y);
    }
  }
  c.stroke();c.restore();
}

// A continuous strip of sea crosses all the scenes. Only the material above
// the waterline changes its path through space.
export function stage(open){
  const ocean=sea();
  let last=0;
  const ripples=[];
  function disturb(x,y,t,strong=false){
    if(!strong && t-last<.23)return;
    last=t;
    ripples.push({x,y,t,strong});
    if(ripples.length>7)ripples.shift();
  }
  const elements=scenes.map((scene,i)=>i?mount(scene,open):{el:$(".cover")});
  const givingIndex=scenes.findIndex(scene=>scene.mode==="giving");
  const giving=givingIndex<0 ? null : givingScene(elements[givingIndex]);
  const ornament=document.createElement("canvas");
  ornament.className="ornament";ornament.setAttribute("aria-hidden","true");
  $("#voyage").append(ornament);
  // Place line work in front of the drawings and behind live text.
  const context=ornament.getContext("2d");
  const writer=$(".cover p");
  const title=$(".cover h1");
  let w,h;
  function resize(){
    w=innerWidth;h=innerHeight;
    const scale=min(2,devicePixelRatio);
    ornament.width=w*scale;ornament.height=h*scale;
    context.scale(scale,scale);
    ocean.resize();
    fitTitle();
    giving?.resize();
  }
  resize();
  function paint(position,t,dx,dy,still){
    const count=scenes.length;
    const curr=Math.floor(position);
    const f=position-curr;
    const p=wrap(curr,count);
    const n=wrap(curr+1,count);
    const active=wrap(round(position),count);
    const phase=tau*(p+f)/count;
    const live=still?[]:ripples.filter(pt=>t-pt.t<1.6);
    ocean.paint(t,scenes[p].mode,scenes[n].mode,f,dx,dy,still?0:sin(phase)*3,live,still);
    context.clearRect(0,0,w,h);
    $("#home").style.setProperty("--spin",(position*360/count)+"deg");
    for(let i=0;i<count;i++){
      const node=elements[i],el=node.el,mode=scenes[i].mode;
      const delta=distance(i,position,count);
      const away=abs(delta);
      const visible=away<.98;
      if(el.hidden===visible)el.hidden=!visible;
      if(!visible)continue;
      if(el.inert!==(active!==i))el.inert=active!==i;
      const d=still?0:delta;
      const alpha=1-ease((away-.24)/.54);
      if(!i){
        writer.style.opacity=alpha;
        writer.style.transform="translateY("+(-d*h*.24)+"px)";
        for(let j=0;j<2;j++){
          const side=j===0?-1:1;
          const child=title.children[j];
          child.style.opacity=alpha;
          child.style.transform="translate3d("+(side*d*d*w*.71)+"px,"+(-d*h*.42)+"px,0) rotate("+(side*6*d)+"deg) scale("+(1+d*d*.38)+")";
        }
        continue;
      }
      const returning=mode==="time"&&d>0;
      const artAlpha=1-ease((away-.16)/(returning?.32:.68));
      screenEffects(context,w,h,mode,t,d,artAlpha,dx,dy);
      for(const [j,b] of node.art.entries()){
        const side=j?1:-1;
        let x=side*dx*.027*w,y=-d*h*.39+dy*h*.02;
        let s=1+.035*sin(t*.22+i)+d*.19,turn=0;
        let strength=mode==="boundless"?.47:mode==="joy"?.67:mode==="friendship"?.84:1;
        if(mode==="eclipse"){
          x+=side*w*.2*d;
          y=dy*h*.02+side*d*h*.15;
          s=j?1+d*.74+sin(t*.3)*.044:1-d*.28;
          turn=side*d*11;
        }else if(mode==="pleats"){
          s=1.04+.029*cos(t*.31);
          y=side*d*h*.53;
          const folds=14,segments=[];
          const open=1-ease((away-.08)/.76);
          for(let k=0;k<folds;k++){
            const u=k*100/folds;
            const v=u+100/folds*clamp(open*1.35+sin(t*.39+k*.5)*.23);
            segments.push(u+"% 0",u+"% 100%",v+"% 100%",v+"% 0");
          }
          b.style.clipPath="polygon("+segments.join(",")+")";
        }else if(mode==="twin"){
          y+=side*h*(d*.86+.038*sin(t*.47));
          x+=-side*w*.19*sin(d*3.3);
          turn=side*(3+d*14);
        }else if(mode==="time"){
          s=1+d*.36+max(d,0)**2*4;
          turn=-d*27+sin(t*.24)*2;
        }else if(mode==="boundless"){
          s=1+d*d*1.2;y=-d*h*.35;
        }else if(mode==="love"){
          s=1-d*.44;y+=h*.08*cos(d*4);
        }else if(mode==="joy"){
          x+=w*d*.36;
        }
        b.style.opacity=artAlpha*strength;
        b.style.transform="translate3d("+x+"px,"+y+"px,0) rotate("+turn+"deg) scale("+s+")";
      }
      if(!node.text)continue;
      const recede=mode==="boundless"&&d>0;
      node.text.style.opacity=1-ease((away-(recede?.35:.15))/(recede?.37:.39));
      const travel=d*abs(d)*2.2;
      for(let j=0;j<node.rows.length;j++){
        const line=node.rows[j],sign=j%2?1:-1;
        let x=0,y=-travel*h*(.52+j*.16),turn=0,scale=1;
        if(mode==="giving"){
          y=-travel*h*(.19+j*.11);
          scale=1-travel*(j+1)*.052;
        }else if(mode==="love"){
          x=travel*(j+1)*w*.26;
          y=travel*h*sign*.075;
        }else if(mode==="boundless"){
          const swell=ease(d*2.3);
          scale=(.88+.072*j)*(1+.14*swell);
          turn=22-24*swell;
          y=-travel*h*.09;
          node.letters[j].forEach((glyph,k)=>{
            const u=k/node.letters[j].length;
            const wave=sin(t*1.1+u*tau+j*.66+d*6);
            const lift=swell*(.055*wave-.38*ease((d-.28)*2.6-u*.38));
            glyph.style.transform="translateY("+lift*h+"px) rotate("+wave*swell*12+"deg)";
          });
        }else if(mode==="joy"){
          x=sign*travel*w*.85;
          y=-travel*h*.15;
        }else if(mode==="time"){
          x=-travel*w*.4;
          scale=1+travel*.45;
        }else if(mode==="friendship"){
          x=travel*w*.55*sign;
        }
        line.style.transform="translate3d("+x+"px,"+y+"px,0) rotateX("+turn+"deg) scale("+scale+")";
      }
    }
    // Measure the underline only once the scene's text is laid out.
    giving?.paint(t,distance(givingIndex,position,count),still,dx,dy);
    if(!still&&scenes[p].mode==="pleats")threads(context,w,h,f,t,live,dx);
  }
  return {resize,paint,disturb};
}
