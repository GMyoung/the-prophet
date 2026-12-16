import { passages } from "./passages.js";

export const experiments = [
  { id: "the-last-ferry", title: "The Last Ferry" },
  { id: "the-unseen-seam", title: "The Unseen Seam" },
  { id: "a-borrowed-day", title: "A Borrowed Day" },
];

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

export const labels = { passages: "Passages", drawings: "Drawings", experiments: "Experiments" };
export const singular = { passages: "Passage", drawings: "Drawing", experiments: "Thought experiment" };
function tag(list, kind) {
  return list.map((item, i) => ({ ...item, kind, n: i + 1 }));
}

export function sequence(quotes, drawings, notes) {
  const words = tag(quotes, "passages");
  const pictures = tag(drawings, "drawings");
  const thoughts = tag(notes, "experiments");
  const items = [];
  // Interleave without a fixed count, so new writing and drawings are never lost.
  for (let i = 0; i < Math.max(words.length, thoughts.length, pictures.length / 4); i++) {
    items.push(words[i], pictures[i*4+1], pictures[i*4], thoughts[i], pictures[i*4+2], pictures[i*4+3]);
  }
  return items.filter(Boolean);
}
export const collection = sequence(passages, plates, experiments);
export const wrap = (index, count) => ((index % count) + count) % count;
// The virtual runway spans nine tours. Return to its middle without changing
// the visible item or the fractional part of the scroll position.
export function loopShift(position, count) {
  if (position < 0 || (position >= count*2 && position < count*7)) return 0;
  return (4 - Math.floor(position/count)) * count;
}
export const itemForHash = (hash) => collection.find(item => "#" + item.id === hash);

export function stepIn(list, id, delta) {
  return list[wrap(list.findIndex(item => item.id === id) + delta, list.length)];
}
export function inSection(kind) {
  if (!kind) return collection;
  return collection.filter(item => item.kind === kind).sort((a,b) => a.n-b.n);
}
