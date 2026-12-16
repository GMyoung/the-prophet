
export function random(seed) {
  return () => ((seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296);
}
export function canvas(w, h, scale) {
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
export function drawShip(c, dark, gold) {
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
