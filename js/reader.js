import { collection, inSection, itemForHash, labels, loopShift, pad, singular, stepIn, wrap } from "./book.js";
import { fitTitle, illustratedStage } from "./scenes.js";
import { readNote } from "./markdown.js";

const $ = s => document.querySelector(s);
const root = document.documentElement;
const cover = $("#cover"), gallery = $("#gallery"), track = $(".track");
const viewer = $("#focus"), piece = $("#piece"), contents = $("#contents");
const reduced = matchMedia("(prefers-reduced-motion:reduce)");
const compact = matchMedia("(max-width:760px) and (min-height:551px), (max-aspect-ratio:4/5)");
const stage = illustratedStage();
const clamp = x => Math.min(1, Math.max(0, x));
const ease = x => x*x*(3-2*x);
const words = ["LOVE","TIDE","WORK","HAND","JOY","TIME"];
const pigments = ["#ff5038","#f4b255","#b9cfc0","#ff6847","#98aed6","#ff8972"];
let items = collection, section = "", nodes = [], top = 0, unit = 0;
let position = 0, target = 0, frameId = 0, clock = 0, previous = 0;
let mx = 0, my = 0, tx = 0, ty = 0, stopped = reduced.matches;
let selected = null, request = 0, lastPointer = 0;
let lastActive = -1, lastShow = false, rebasing = false;
const buttonFor = (title, action) => {
  const b = document.createElement("button");
  b.type = "button"; b.setAttribute("aria-label", title); b.onclick = action;
  return b;
};
function imageFor(item, lazy=false) {
  const img = new Image();
  img.alt = item.alt;
  img.decoding = "async";
  if (lazy) img.loading = "lazy";
  if (item.inverted) img.classList.add("reversed");
  img.src = "assets/plates/" + item.id + ".jpg";
  return img;
}

function mount(item) {
  const title = item.en || item.title;
  const b = buttonFor(singular[item.kind] + " — " + title, () => openItem(item));
  b.className = "item " + item.kind;
  const card = document.createElement("span"), surface = document.createElement("span"), stamp = document.createElement("span");
  card.className = "card"; surface.className = "surface"; stamp.className = "stamp";
  if (item.alt) surface.append(imageFor(item));
  else surface.textContent = title;
  const left = document.createElement("span"), right = document.createElement("span");
  left.textContent = item.chapter || singular[item.kind];
  right.textContent = pad(item.n);
  stamp.append(left,right);
  card.append(surface,stamp); b.append(card);
  b.tabIndex = -1;
  return b;
}
function setSection(kind) {
  section = kind;
  items = inSection(kind);
  // A full ring of DOM nodes also keeps the short three-item sections seamless.
  nodes = items.map(mount);
  track.replaceChildren(...nodes);
  for (const b of document.querySelectorAll("[data-kind]"))
    b.setAttribute("aria-pressed",String(kind === b.dataset.kind));
  lastActive = -1;
  measure();
}

function measure() {
  top = Math.round(Math.max(280,innerHeight*.89));
  unit = Math.round(Math.max(260,Math.min(innerHeight*.65,innerWidth*.68)));
  $("#travel").style.height = (top + unit * items.length * 9 + innerHeight) + "px";
  for (const node of nodes) node.hidden = false;
  for (const node of nodes) {
    node.w = node.offsetWidth; node.h = node.offsetHeight;
  }
  fitTitle();
}

function scrollToPosition(pos, instant=false) {
  clearTimeout(resting);
  const y = Math.max(0,Math.round(top+pos*unit));
  // Instant native scroll, followed by a single interpolation shared by every layer.
  scrollTo(0,y);
  target = (scrollY-top)/unit;
  if (instant || stopped || Math.abs(target-position)>2.25) position=target;
  wake();
}
function start(kind = "", index = 0, instant = false) {
  if (section !== kind || !nodes.length) setSection(kind);
  scrollToPosition(index,instant);
  scheduleRest();
}
function home() {
  if (section) setSection("");
  scrollToPosition(-top/unit,true);
}
function next(delta) {
  const upcoming = Math.round(target) + delta;
  if (upcoming < 0) {
    position += items.length*3;
    scrollToPosition(upcoming+items.length*3);
  } else scrollToPosition(upcoming);
}

// Only rebase by whole cycles. The cover remains reachable through the ship emblem.
function rebase() {
  if (rebasing || selected || contents.open || touch) return;
  if (position < -.002 && target >= 0) { scheduleRest(); return }
  const drift = loopShift(target,items.length);
  const snap = compact.matches && target >= 0 ? Math.round(target)-target : 0;
  if (!drift && !snap) return;
  rebasing=true;
  position += drift;
  scrollToPosition(target+drift+snap);
  requestAnimationFrame(()=>{rebasing=false});
}
let resting;
function scheduleRest() {
  clearTimeout(resting);
  resting=setTimeout(rebase,220);
}
function updateScroll() {
  if (rebasing) return;
  target=(scrollY-top)/unit;
  wake();
  scheduleRest();
  if (target > items.length*8.2) rebase();
}

function render() {
  const travel=clamp(1+position*unit/top);
  const open = reduced.matches ? +(travel>.6) : ease(clamp((travel-.12)/.88));
  const show = open > .78;
  if (lastShow !== show) {
    cover.inert=show;
    gallery.inert=!show;
    lastShow=show;
  }
  cover.style.visibility = open>=1 ? "hidden" : "visible";
  gallery.style.visibility = open<=0 ? "hidden" : "visible";
  if (open<1) {
    cover.style.setProperty("--turn", Math.round(travel*180)+"deg");
    stage.voyage(clock + (reduced.matches?0:travel*4), travel, mx, my);
  }
  if(open<=0) return;
  gallery.style.clipPath = open>=1 ? "none" : "inset("+(1-open)*9+"% "+(1-open)*49.9+"% round "+(1-open)*116+"px)";
  const count=items.length;
  const p=wrap(Math.max(0,position),count);
  const nearest=wrap(Math.round(p),count);
  const item=items[nearest];
  const group=section?item.n-1:Math.floor(nearest/3);
  const pigment=root.classList.contains("inverted")?"#efdfc0":pigments[group%pigments.length];
  const wordIndex = section==="passages" ? 2*group : section==="experiments" ? 2*group+1 : group;
  const word=words[wordIndex%words.length];
  if(lastActive!==nearest) {
    lastActive=nearest;
    $("#position").textContent = pad(nearest+1)+" / "+pad(count);
    gallery.style.setProperty("--dist",(nearest+1)/count);
    $("#all").textContent=section?"Show all":"↑ Cover";
  }
  const spread=ease(clamp((open-.35)/.65));
  stage.typefield(clock,p,count,spread,word,pigment,mx,my);
  const alpha=clamp((open-.68)/.32);
  gallery.style.setProperty("--opacity",alpha);
  const w=track.clientWidth, h=track.clientHeight;
  if (!h || !w) return;
  const mobile=compact.matches;
  const depth=stopped?0:Math.min(.12,Math.max(-.12,(target-position)*.13));
  const spacing=mobile ? .92 : section==="drawings" ? .405 : section ? .54 : .475;
  const shift=mobile || section ? 0 : -.19;
  for(let i=0;i<count;i++){
    const el=nodes[i];
    const dist=wrap(i-p+count/2,count)-count/2;
    const cx=(.5+spacing*dist+shift)*w;
    const hidden=cx+el.w*.6<0 || cx-el.w*.6>w;
    if (el.hidden!==hidden) el.hidden=hidden;
    el.tabIndex=nearest===i?0:-1;
    if (hidden) continue;
    const lower=(i%2)*2-1;
    const bob=stopped?0:Math.sin(clock*.81+i*3.7)*.012;
    const distance=Math.min(1,Math.abs(dist));
    const drift=mobile?0:Math.min(.19,Math.max(.02,(h-el.h)/(2*h)-.045));
    const cy=h*(.5+lower*drift+distance*lower*.018+bob);
    const tilt=mobile?0:lower*1.05+dist*1.7+depth*28;
    const scale=(1-.078*distance)*(.84+alpha*.16);
    const left=cx-el.w/2+mx*lower*8;
    const y=cy-el.h/2+my*lower*7+(1-alpha)*lower*h*.48;
    el.style.transform="translate3d("+left+"px,"+y+"px,0) rotateY("+(-dist*6)+"deg) rotate("+tilt+"deg) scale("+scale+")";
    el.style.opacity=alpha;
  }
}

function wake() {
  if (!frameId && !document.hidden && !viewer.open && !contents.open) frameId=requestAnimationFrame(draw);
}
function draw(now) {
  frameId=0;
  if (document.hidden || viewer.open || contents.open) return;
  const dt=previous?Math.min(50,now-previous):16;
  const moving=Math.abs(target-position)>.001;
  if (!moving && dt<30 && !stopped) {wake();return}
  previous=now;
  position=moving && !stopped ? position+(target-position)*(1-Math.exp(-dt/96)):target;
  if (!stopped) clock+=dt/1000;
  mx=stopped?0:mx+(tx-mx)*.065;
  my=stopped?0:my+(ty-my)*.065;
  render();
  if(!stopped || position!==target) wake();
}

function setStill(value) {
  stopped=value; root.classList.toggle("still",value);
  const b=$("#motion");b.classList.toggle("paused",value);
  b.title=value?"Play motion":"Pause motion";
  b.setAttribute("aria-label",b.title);
  wake();
}
function setBookmark(item) {
  history.replaceState(null,"",item?"#"+item.id:location.pathname+location.search);
}
async function openItem(item) {
  if(contents.open) contents.close();
  const generation=++request;
  selected=item;
  setBookmark(item);
  $("#label").textContent=singular[item.kind]+" / "+pad(item.n);
  piece.className=item.alt?"art":"";
  piece.replaceChildren();
  if (item.alt) piece.append(imageFor(item));
  else if (item.en) {
    const f=document.createElement("figure");
    const quote=document.createElement("blockquote");
    quote.textContent=item.en;
    const credit=document.createElement("figcaption");
    credit.textContent=item.chapter+" — Kahlil Gibran";
    f.append(quote,credit);piece.append(f);
  } else {
    const article=document.createElement("article");
    article.textContent=item.title;
    piece.append(article);
    readNote(item.id).then(html=>{
      if (generation===request) article.innerHTML=html;
    }).catch(()=>{
      if (generation!==request) return;
      const retry=buttonFor("Retry",()=>openItem(item));
      retry.textContent="Try again";
      article.replaceChildren("Unable to load this text. ",retry);
    });
  }
  if(!viewer.open) viewer.showModal();
  piece.scrollTop=0;
  piece.focus({preventScroll:true});
}
function browse(delta) {
  const list=inSection(selected.kind);
  openItem(stepIn(list,selected.id,delta));
}
function dismiss() {
  selected=null;
  request++;
  setBookmark(null);
  wake();
}
function fillIndex() {
  const catalogue = $(".catalogue");
  for (const kind of Object.keys(labels)) {
    const h=document.createElement("h3");
    h.className="section-name"; h.textContent=labels[kind];catalogue.append(h);
    const section=document.createElement("div");
    if(kind==="drawings")section.className="plates";
    for(const entry of inSection(kind)){
      const b=buttonFor(entry.title || entry.en,()=>openItem(entry));
      if(entry.alt) b.append(imageFor(entry,true),entry.title);
      else {
        const n=document.createElement("span");n.textContent=pad(entry.n);
        b.className="index-row";b.append(n,entry.en || entry.title);
      }
      section.append(b);
    }
    catalogue.append(section);
  }
}

$("#home").onclick=home;
$("#enter").onclick=()=>start();
$("#all").onclick=()=>section?start():home();
$("#theme").onclick=e=>{
  e.currentTarget.setAttribute("aria-pressed",String(root.classList.toggle("inverted")));
  stage.resize();wake();
};
$("#motion").onclick=()=>setStill(!stopped);
$("#index").onclick=()=>contents.showModal();
for(const b of document.querySelectorAll("[data-kind]")) b.onclick=()=>start(b.dataset.kind);
for(const b of document.querySelectorAll(".close")) b.onclick=()=>b.closest("dialog").close();
$("#prev").onclick=()=>next(-1);
$("#next").onclick=()=>next(1);
$("#before").onclick=()=>browse(-1);
$("#after").onclick=()=>browse(1);
contents.addEventListener("close",wake);
viewer.addEventListener("close",dismiss);
reduced.addEventListener("change",()=>setStill(reduced.matches));
addEventListener("scroll",updateScroll,{passive:true});
document.addEventListener("visibilitychange",wake);
addEventListener("pointermove",e=>{
  if(e.pointerType!=="mouse" || stopped || performance.now()-lastPointer<15) return;
  lastPointer=performance.now();tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5;
});
addEventListener("keydown",e=>{
  if (e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||contents.open) return;
  const dir=e.key==="ArrowLeft"?-1:e.key==="ArrowRight"?1:0;
  if(viewer.open) { if(dir) browse(dir);return }
  if(e.key==="Home"){e.preventDefault();home()}
  else if(dir) {
    e.preventDefault();
    if(!lastShow) start("",dir<0?items.length-1:0,true);
    else next(dir);
  }
});
let touch;
document.addEventListener("touchstart",e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true});
document.addEventListener("touchcancel",()=>{touch=null},{passive:true});
document.addEventListener("touchend",e=>{
  if(!touch)return;
  const dx=touch.clientX-e.changedTouches[0].clientX,dy=touch.clientY-e.changedTouches[0].clientY;
  touch=null;
  if(contents.open)return;
  if (!viewer.open) scheduleRest();
  if(Math.abs(dx)<42||Math.abs(dx)<Math.abs(dy)*1.75)return;
  if(viewer.open) browse(Math.sign(dx));
  else if(!lastShow) start();
  else next(Math.sign(dx));
},{passive:true});
function resize(){
  const ratio=target<0?scrollY/top:1;
  const before=target;
  measure();stage.resize();
  scrollToPosition(before<0?(ratio-1)*top/unit:before,true);
}
let queued;
addEventListener("resize",()=>{clearTimeout(queued);queued=setTimeout(resize,125)});
function route(){
  const item=itemForHash(location.hash);
  if(!item) { if(viewer.open)viewer.close(); return }
  openItem(item);
}
addEventListener("hashchange",route);
history.scrollRestoration="manual";
fitTitle();
setSection("");
setStill(reduced.matches);
fillIndex();
home();
render();
route();
document.fonts.ready.then(()=>{measure();wake()});
