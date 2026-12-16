import { passages } from "./passages.js";
import { citation, fromHash, step } from "./book.js";
import { stage } from "./scenes.js";

const $ = selector => document.querySelector(selector);
const number = n => String(n).padStart(2, "0");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const art = stage($("#sky"));
const menu = $("#index");
let current = fromHash(passages, location.hash);
let paused = reduced.matches;

function motion(stop) {
  paused = stop;
  art.pause(stop);
  const button = $("#motion");
  button.classList.toggle("paused", stop);
  button.title = stop ? "播放画面" : "暂停画面";
  button.setAttribute("aria-label", button.title);
}
motion(paused);
reduced.addEventListener("change", () => motion(reduced.matches));
$("#motion").onclick = () => motion(!paused);

const items = passages.map((passage, index) => {
  const li = document.createElement("li");
  const button = document.createElement("button");
  button.innerHTML = '<small></small><span></span><i lang="en"></i>';
  button.children[0].textContent = number(index + 1);
  button.children[1].textContent = passage.zh;
  button.children[2].textContent = passage.en;
  button.onclick = e => { menu.close(); go(index, e.detail > 0); };
  li.append(button);
  menu.querySelector("ol").append(li);
  return button;
});

function display(direction = 0) {
  const passage = passages[current];
  const credit = citation(passage.page);
  const text = $("#english");
  const leaf = $("#leaf");
  // The words remain plain text in the collection. Emphasize only the last word.
  const end = passage.en.lastIndexOf(" ") + 1;
  const emphasis = document.createElement("i");
  emphasis.textContent = passage.en.slice(end);
  text.replaceChildren(passage.en.slice(0,end), emphasis);
  leaf.classList.toggle("short", passage.en.length < 40);
  $("#chinese").textContent = passage.zh;
  $("#chapter").textContent = credit.zh;
  $("#origin").textContent = credit.en;
  const source = $("#source");
  source.href = credit.url;
  source.title = "《先知》英文原版 · PDF 第 " + passage.page + " 页";
  source.setAttribute("aria-label", credit.zh + " · " + source.title + "，在新标签页打开");
  $("#number").textContent = number(current + 1);
  $("#total").textContent = number(passages.length);
  $(".rail").style.setProperty("--progress", (current + 1) / passages.length);
  items.forEach((button, i) => button.setAttribute("aria-current", i === current));
  const animate = !!direction && !reduced.matches && !paused;
  leaf.getAnimations().forEach(a => a.cancel());
  if (animate) leaf.animate([
    { opacity: 0, transform: "translateY(" + direction * 10 + "px)" },
    { opacity: 1, transform: "none" }
  ], { duration: 245, easing: "cubic-bezier(.2,.75,.2,1)" });
  art.show(current, animate);
}

function go(index, animate = true, direction = Math.sign(index - current)) {
  if (current === index) return;
  current = index;
  history.replaceState(null, "", "#" + passages[current].id);
  display(animate ? direction : 0);
}
function turn(delta, animate = true) {
  go(step(current, delta, passages.length), animate, delta);
}
$("#open").onclick = $("#counter").onclick = () => {
  menu.showModal();
  items[current].scrollIntoView({ block: "nearest" });
};
$("#close").onclick = () => menu.close();
menu.addEventListener("click", event => {
  if (event.target === menu && event.clientX < menu.getBoundingClientRect().left) menu.close();
});
$("#prev").onclick = e => turn(-1, e.detail > 0);
$("#next").onclick = e => turn(1, e.detail > 0);
window.addEventListener("hashchange", () => {
  current = fromHash(passages, location.hash);
  display();
});
document.addEventListener("keydown", event => {
  if (menu.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  if (event.key === "ArrowLeft") turn(-1, false);
  if (event.key === "ArrowRight") turn(1, false);
});
let start;
document.addEventListener("touchstart", e => {
  start = !menu.open && e.touches.length === 1 && !e.target.closest("button,a") ? e.touches[0] : null;
}, { passive: true });
document.addEventListener("touchcancel", () => { start = null; });
document.addEventListener("touchend", e => {
  if (!start || menu.open || !getSelection().isCollapsed) return;
  const dx = start.clientX - e.changedTouches[0].clientX;
  const dy = start.clientY - e.changedTouches[0].clientY;
  start = null;
  if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.6) turn(Math.sign(dx));
}, { passive: true });

// A trackpad gesture emits many events. Wait for a quiet interval before turning again.
let last = 0, moved = 0, latched = false;
window.addEventListener("wheel", e => {
  if (menu.open || e.ctrlKey || document.documentElement.scrollHeight > innerHeight + 2) return;
  const now = performance.now();
  if (now - last > 195) { moved = 0; latched = false; }
  last = now;
  if (latched) return;
  moved += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 20 : 1);
  if (Math.abs(moved) > 43) { latched = true; turn(Math.sign(moved)); }
}, { passive:true });
display();

