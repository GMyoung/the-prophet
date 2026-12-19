import { passages, excerpts } from "./passages.js";

const descriptions = [
  "A face emerging from pale paper",
  "A figure reaching down to touch a ring of water",
  "Two figures suspended in an embrace",
  "A reclining figure reaching toward two standing figures",
  "Two figures reaching toward one another over a landscape",
  "A figure with open palms in front of flowing water",
  "A standing figure rising above a kneeling one",
  "Three figures joined by outstretched arms",
  "Hands meeting above a reclining figure",
  "One body rising over another at rest",
  "Two figures facing away from one another above the hills",
  "An eye in the palm of a hand encircled by figures",
];

export const pad = n => String(n).padStart(2, "0");
export const plates = descriptions.map((alt, i) => ({
  id: "plate-" + pad(i + 1), title: "Plate " + pad(i + 1), alt,
  inverted: [5, 8].includes(i + 1),
}));

function tag(list, kind) {
  return list.map((item, i) => ({ ...item, kind, n: i + 1 }));
}

// Each movement shares a horizon with the next. A new passage or chapter also
// works on its own, without waiting for a matching group of four drawings.
export function compose(quotes, drawings, chapters) {
  const passages = tag(quotes, "passages");
  const words = passages.filter(item => !item.scene);
  const pictures = tag(drawings, "drawings");
  const readings = tag(chapters, "excerpts");
  const scenes = [{mode:"cover", items:[]}];
  function add(mode, ...entries) {
    const items = entries.filter(Boolean);
    if(!items.length) return;
    if(items.every(x => x.alt)) mode = items.length === 2 ? mode : "portrait";
    scenes.push({mode,items});
  }
  for (let i = 0; i < Math.max(words.length, readings.length, pictures.length / 4); i++) {
    const k = i % 3;
    const [a,b,c,d] = pictures.slice(4*i,4*i+4);
    add(["love","boundless","joy"][k], words[i], i === 0 ? b : a);
    add(["eclipse","pleats","twin"][k], i === 0 ? a : b, c);
    add(["children","friendship","time"][k], readings[i], d);
  }
  // Standalone passages keep the surrounding text and plate pairings intact.
  for (const item of passages.filter(entry => entry.scene)) {
    const anchor=scenes.findIndex(scene=>scene.items.some(x=>x.id===item.after));
    scenes.splice(anchor<0?scenes.length:anchor+1,0,{mode:item.scene,items:[item]});
  }
  return scenes;
}
export const sequence = (...args) => compose(...args).flatMap(scene => scene.items);
export const scenes = compose(passages,plates,excerpts);
export const collection = scenes.flatMap(scene => scene.items);
export const wrap = (index, count) => ((index % count) + count) % count;
// Resolve previously shared links without displaying the retired content.
const previousLinks = new Map([
  ["#work", "#self-knowledge"],
  ["#the-last-ferry", "#on-children"],
  ["#the-unseen-seam", "#on-friendship"],
  ["#a-borrowed-day", "#on-time"],
]);
export const itemForHash = hash => collection.find(item => "#" + item.id === (previousLinks.get(hash) || hash));
export function sceneForHash(hash) {
  if (!hash.startsWith("#scene/")) return -1;
  return sceneFor(itemForHash("#" + hash.slice(7)));
}
export const sceneFor = item => scenes.findIndex(scene => scene.items.includes(item));
export const distance = (from,to,count) => wrap(to-from+count/2,count)-count/2;

// A single wheel notch should be enough to continue in either direction.
// A tiny trackpad drift should leave the sentence in place.
export function restingPosition(origin, target, unit) {
  const delta=target-origin;
  if(Math.abs(delta)<.5 && Math.abs(delta*unit)>=65)
    return origin+Math.sign(delta);
  return Math.round(target);
}

export function loopShift(position, count) {
  if (position >= count*2 && position < count*7) return 0;
  return (4 - Math.floor(position/count)) * count;
}
