import { scenes, itemForHash, loopShift, sceneFor, sceneForHash, distance, restingPosition } from "./book.js";
import { imageFor, stage } from "./scenes.js";
import { readExcerpt } from "./markdown.js";

const $ = q=>document.querySelector(q);
const viewer=$("#focus"),piece=$("#piece");
const reduced=matchMedia("(prefers-reduced-motion:reduce)");
const total=scenes.length;
let unit=0,layoutWidth=0,position=total*4,target=position,frame=0,t=0,previous=0;
let paused=reduced.matches, selected=null, request=0, pointer=null;
let dx=0,dy=0,mx=0,my=0;
let settle=0,resizeTimer,origin=position,gliding=false;
const view=stage(openItem);
history.scrollRestoration="manual";

function wake(){
  if(!frame && !document.hidden && !viewer.open)frame=requestAnimationFrame(draw);
}
function draw(now){
  frame=0;
  if(document.hidden||viewer.open)return;
  const dt=previous?Math.min(now-previous,56):16;
  const moving=Math.abs(position-target)>.0008;
  if(previous&&!moving&&!paused&&dt<32){wake();return}
  previous=now;
  if(!paused)t+=dt/1000;
  const span=gliding?214:100;
  position=moving&&!paused ? position+(target-position)*(1-Math.exp(-dt/span)):target;
  if(!moving)gliding=false;
  dx=paused?0:dx+(mx-dx)*.074;dy=paused?0:dy+(my-dy)*.074;
  view.paint(position,t,dx,dy,paused);
  if(!paused||position!==target)wake();
}
function move(pos,jump=false){
  const y=Math.round(pos*unit);
  target=y/unit;
  origin=Math.round(target);
  gliding=!jump;
  if(jump)position=target;
  scrollTo(0,y);wake();
}
function shift(delta){
  move(Math.round(target)+delta);
}
function measure(){
  // Mobile browser controls change the height mid-swipe. Keep the current
  // scroll distance until a new width is available, e.g. on rotation.
  const old=unit;
  if(!unit||layoutWidth!==innerWidth||!matchMedia("(pointer:coarse)").matches)
    unit=Math.round(Math.max(450,Math.min(1120,innerHeight*.94)));
  layoutWidth=innerWidth;
  $("#distance").style.height=(total*unit*9+innerHeight)+"px";
  view.resize();
  if(unit!==old)move(target,true);
  else wake();
}
// Native wheel and touch inertia stay in charge. Only move the scroll origin
// by whole voyages, and only after the scrolling gesture has come to rest.
function rest(){
  if(pointer||viewer.open)return;
  const shift=loopShift(target,total);
  const nearest=restingPosition(origin,target,unit);
  const linkedScene=sceneForHash(location.hash);
  if(linkedScene>=0 && distance(nearest,linkedScene,total)!==0)bookmark(null);
  const offset=Math.abs(target-nearest);
  if(shift)position+=shift;
  origin=shift+nearest;
  if(shift||offset>.002)move(shift+nearest);
}
function schedule(){
  clearTimeout(settle);
  settle=setTimeout(rest,310);
}
addEventListener("scroll",()=>{
  if(viewer.open)return;
  const incoming=scrollY/unit;
  if(Math.abs(incoming-target)>.002)gliding=false;
  target=incoming;
  if(target<total||target>=total*8){
    const shift=loopShift(target,total);
    position+=shift;move(target+shift);
  }
  wake();schedule();
},{passive:true});
addEventListener("resize",()=>{
  clearTimeout(resizeTimer);resizeTimer=setTimeout(measure,110);
});
document.addEventListener("visibilitychange",wake);
document.addEventListener("pointermove",e=>{
  if(paused||viewer.open)return;
  mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5;
  view.disturb(e.clientX,e.clientY,t);
},{passive:true});
document.addEventListener("pointerdown",e=>{
  if(!viewer.open&&!paused)view.disturb(e.clientX,e.clientY,t,true);
},{passive:true});

function motion(value){
  paused=value;
  document.documentElement.classList.toggle("still",value);
  $("#motion").classList.toggle("paused",value);
  $("#motion").setAttribute("aria-label",value?"Play motion":"Pause motion");
  wake();
}
function bookmark(item){
  history.replaceState(null,"",item?"#"+item.id:location.pathname+location.search);
}
function openItem(item){
  clearTimeout(settle);
  selected=item;bookmark(item);
  const generation=++request;
  piece.replaceChildren();
  viewer.classList.toggle("art",!!item.alt);
  viewer.setAttribute("aria-label",item.alt||item.title||item.chapter);
  if(item.alt)piece.append(imageFor(item));
  else if(item.en){
    const figure=document.createElement("figure"),quote=document.createElement("blockquote");
    const source=document.createElement("figcaption");
    quote.textContent=item.en;
    source.textContent=item.chapter;
    figure.append(quote,source);piece.append(figure);
  }else{
    const article=document.createElement("article");article.textContent=item.title;piece.append(article);
    readExcerpt(item.id).then(html=>{
      if(request===generation)article.innerHTML=html;
    }).catch(()=>{
      if(request!==generation)return;
      const retry=document.createElement("button");
      retry.textContent="Try again";retry.onclick=()=>openItem(item);
      article.replaceChildren(retry);
    });
  }
  if(!viewer.open)viewer.showModal();
  piece.scrollTop=0;piece.focus({preventScroll:true});
}
function route(){
  const scene=sceneForHash(location.hash);
  if(scene>=0){
    if(viewer.open){selected=null;viewer.close()}
    move(4*total+scene,true);
    return;
  }
  const item=itemForHash(location.hash);
  if(!item){if(viewer.open)viewer.close();return}
  move(4*total+sceneFor(item),true);
  openItem(item);
}
function home(){
  const delta=distance(target,0,total);
  move(target+delta,Math.abs(delta)>1.6);
}
viewer.addEventListener("close",()=>{
  request++;
  if(selected){
    const i=sceneFor(selected);
    move(target+distance(target,i,total),true);
    bookmark(null);
  }
  selected=null;wake();
});
$("#close").onclick=()=>viewer.close();
$("#home").onclick=home;
$("#motion").onclick=()=>motion(!paused);
$("#forward").onclick=()=>shift(1);
reduced.addEventListener("change",()=>motion(reduced.matches));
addEventListener("hashchange",route);
addEventListener("keydown",e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||viewer.open)return;
  if(e.key==="Home"){e.preventDefault();home();return}
  const inc=["ArrowDown","ArrowRight","PageDown"].includes(e.key)?1:
    ["ArrowUp","ArrowLeft","PageUp"].includes(e.key)?-1:0;
  if(inc){e.preventDefault();shift(inc)}
});
document.addEventListener("touchstart",e=>{
  if(!viewer.open)pointer=e.touches.length===1?e.touches[0]:null;
},{passive:true});
document.addEventListener("touchcancel",()=>{pointer=null;schedule()},{passive:true});
document.addEventListener("touchend",e=>{
  if(!pointer)return;
  const dx=pointer.clientX-e.changedTouches[0].clientX;
  const dy=pointer.clientY-e.changedTouches[0].clientY;
  pointer=null;
  if(viewer.open)return;
  if(Math.abs(dx)>42&&Math.abs(dx)>1.75*Math.abs(dy))shift(Math.sign(dx));
  schedule();
},{passive:true});
measure();motion(reduced.matches);
route();
view.paint(position,0,0,0,paused);
document.fonts.ready.then(measure);
