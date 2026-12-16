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


function prepare(element) {
  const width = element.clientWidth, height = element.clientHeight;
  const ratio = Math.min(devicePixelRatio, 2, 3000 / width);
  element.width = Math.round(width * ratio);
  element.height = Math.round(height * ratio);
  const ctx = element.getContext("2d");
  ctx.scale(ratio, ratio);
  return {ctx, width, height, ratio};
}

export function fitTitle() {
  // SVG font boxes include leading. Fit the actual capitals to the cover instead.
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = "100px Ant,Impact,sans-serif";
  for (const original of document.querySelectorAll("#cover h1 .type")) {
    let svg = original;
    if (original.tagName === "SPAN") {
      svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const text = document.createElementNS(svg.namespaceURI, "text");
      text.textContent = original.textContent;
      svg.append(text);
      svg.setAttribute("class","type");
      svg.setAttribute("preserveAspectRatio","none");
      original.replaceWith(svg);
    }
    const m = ctx.measureText(svg.textContent);
    const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
    const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
    if (height) svg.setAttribute("viewBox", [-m.actualBoundingBoxLeft,-m.actualBoundingBoxAscent,width,height].join(" "));
  }
}

export function illustratedStage() {
  let ocean, wall, paper, ink, ship, size;
  const sea = document.querySelector("#sea canvas");
  const letters = document.querySelector("#gallery canvas");
  function resize() {
    ocean = prepare(sea);
    wall = prepare(letters);
    const style = getComputedStyle(document.documentElement);
    ink = style.getPropertyValue("--ink").trim();
    paper = style.getPropertyValue("--paper").trim();
    size = Math.min(ocean.height * 1.025, ocean.width * .83);
    const surface = canvas(size, size*.74, 2);
    surface.translate(size*.545,size*.70);
    surface.scale(size/420,size/420);
    drawShip(surface,ink,paper);
    ship=surface.canvas;
  }
  resize();

  function voyage(t, scroll, mx, my) {
    const {ctx:c,width:w,height:h} = ocean;
    const x=w*.5+Math.sin(t*.42)*w*.011 - mx*size*.025 + scroll*.14*w;
    const y=h*(w<h ? .61 : .68) + h*.009*Math.sin(t*1.25)+my*h*.012;
    c.clearRect(0,0,w,h);
    c.strokeStyle=ink;
    c.lineWidth=1;
    // A meridian and two arcs follow the mast.
    const radius = Math.min(size*.337,h*.43);
    const cy=y-size*.246;
    c.save();
    c.translate(x,cy);
    c.globalAlpha=.72;
    c.beginPath();c.arc(0,0,radius,0,tau);c.stroke();
    c.beginPath();c.arc(0,0,radius*1.045,0,tau);c.stroke();
    for(let i=0;i<120;i++){
      c.rotate(tau/120);
      c.beginPath();c.moveTo(0,radius*1.046);c.lineTo(0,radius*(i%5?1.062:1.102));c.stroke();
    }
    c.restore();

    // Lines share an oscillating crest. The two outer swells fold toward the pointer.
    const narrow=w<h*1.55, step=narrow?6.1:Math.max(8,w/145);
    const crest = (u) => {
      const d=(u-x)/w;
      const curl=.32+.105*Math.sin(d*18+t*.64)+.091*Math.cos(d*27-t+my*.7)+.073*Math.sin(8*d+t*.71);
      return y+(1-Math.exp(-d*d*23))*(curl-.66)*h;
    };
    c.lineWidth=narrow?.9:1.13;
    c.beginPath();
    for(let px=-w*.11;px<w*1.12;px+=step){
      const u=(px-x)/w;
      const high=crest(px);
      const slope=(high-y)/h;
      c.moveTo(px,high);
      for(let j=1;j<=30;j++){
        const v=j/30;
        const wave=Math.sin(12*u+4*v+t)+.65*Math.sin(18*u-7*v+t*.72)+.63*Math.sin(28*u+4*v-.8*t);
        const bend=(wave*(.041-.04*slope)+mx*.046)*Math.sin(Math.PI*v)*Math.min(w,2*h);
        c.lineTo(px+bend,high+(h-high)*v);
      }
    }
    c.stroke();
    // Keep the hull on the central crest while it rocks.
    c.save();
    c.translate(x,y);
    c.rotate(Math.sin(t*.88)*.016+mx*.018);
    c.drawImage(ship,-size*.545,-size*.70,size,size*.74);
    c.restore();
    for(let j=0;j<5;j++){
      const k=t*.32+j*25.6;
      const bx=x+Math.cos(k*.42+j)*size*.05 + (j>1?1:-1)*size*(.43+.085*(j%3));
      const by=cy-radius*(.22+Math.sin(k*.56)*.38);
      const v=size*(.012+j*.0018),wing=(Math.sin(k*5)*.42+.34)*v;
      c.beginPath();c.moveTo(bx-v,by-wing);
      c.quadraticCurveTo(bx-v*.46,by-wing,bx,by);
      c.quadraticCurveTo(bx+v*.46,by-wing,bx+v,by-wing*1.3);
      c.stroke();
    }
  }
  function typefield(t, position, count, open, word, color, mx, my) {
    const {ctx:c,width:w,height:h}=wall;
    if (!w || h<=68) return;
    c.clearRect(0,0,w,h);
    const height=h-(Math.min(68,Math.max(42,innerHeight*.068)));
    const cellH=height/word.length;
    const cellW=Math.min(w<650 ? w/5.1:w/9.2,cellH*1.26);
    const columns=Math.ceil(w/cellW/2)+3;
    // A complete tour always travels an integer number of columns and waves.
    const laps = position/count;
    const shift=laps*Math.round(count*.48) + t*.057;
    const spread=.034+open*.966;
    const pulse=tau*laps*Math.max(1,Math.round(count/12))+t*.41;
    c.font="100px Ant,Impact,sans-serif";c.textBaseline="alphabetic";
    const metrics=[...word].map(v=>c.measureText(v));
    c.fillStyle=color;
    for(let col=-columns;col<=columns;col++) {
      const s=(col-(shift%1))*cellW;
      const x=w*.5 + s*spread + mx*cellW*.18;
      if(x<-cellW||x>w+cellW) continue;
      const a=Math.sin(s*.006+pulse+my*.8);
      const b=Math.sin(s*.013-pulse);
      for(let row=0;row<word.length;row++){
        const f=(row+.5)/word.length;
        const y=height*f+cellH*.17*(a*(1-2*f)+.41*b)*open;
        const m=metrics[row];
        const cap=m.actualBoundingBoxAscent||88;
        c.save();
        c.translate(x+cellW*.08*a*Math.sin(f*Math.PI),y);
        c.rotate(.081*a*open);
        c.scale((cellW*.69/m.width)*(1+.11*b),cellH*.89/cap*(1-.055*a));
        c.lineWidth=3;c.strokeStyle="#151210";
        c.strokeText(word[row],-m.width/2,cap/2);
        c.fillText(word[row],-m.width/2,cap/2);
        c.restore();
      }
    }
  }
  return { resize, voyage, typefield };
}
