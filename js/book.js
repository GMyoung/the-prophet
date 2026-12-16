export const source = "https://www.kahlilgibran.com/images/The%20Prophet%20Ebook%20by%20Kahlil%20Gibran.pdf";
const chapters = [
  [10, "船来时", "The Coming of the Ship"],
  [19, "论爱", "On Love"],
  [24, "论婚姻", "On Marriage"],
  [27, "论孩子", "On Children"],
  [30, "论给予", "On Giving"],
  [35, "论饮食", "On Eating and Drinking"],
  [38, "论工作", "On Work"],
  [43, "论喜与悲", "On Joy and Sorrow"],
  [45, "论居所", "On Houses"],
  [49, "论衣裳", "On Clothes"],
  [51, "论买与卖", "On Buying and Selling"],
  [53, "论罪与罚", "On Crime and Punishment"],
  [60, "论法律", "On Laws"],
  [63, "论自由", "On Freedom"],
  [66, "论理性与激情", "On Reason and Passion"],
  [69, "论痛苦", "On Pain"],
  [72, "论自知", "On Self-Knowledge"],
  [74, "论教导", "On Teaching"],
  [76, "论友谊", "On Friendship"],
  [78, "论言谈", "On Talking"],
  [80, "论时间", "On Time"],
  [82, "论善与恶", "On Good and Evil"],
  [86, "论祈祷", "On Prayer"],
  [90, "论欢愉", "On Pleasure"],
  [94, "论美", "On Beauty"],
  [98, "论宗教", "On Religion"],
  [101, "论死亡", "On Death"],
  [104, "告别", "The Farewell"],
];

export function citation(page) {
  if (!Number.isInteger(page) || page < 10 || page > 121) throw RangeError("Invalid PDF page");
  const [, zh, en] = chapters.filter(([start]) => page >= start).pop();
  return { zh, en, url: source + "#page=" + page };
}

export function fromHash(entries, hash) {
  return Math.max(0, entries.findIndex(entry => "#" + entry.id === hash));
}

export function step(index, delta, length) {
  return ((index + delta) % length + length) % length;
}
