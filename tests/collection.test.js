import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { passages, excerpts } from "../js/passages.js";
import {
  collection, compose, distance, itemForHash, loopShift,
  plates, restingPosition, sceneFor, sceneForHash, scenes, sequence, wrap,
} from "../js/book.js";
import { formatExcerpt, readExcerpt } from "../js/markdown.js";
import { inkPhase } from "../js/giving.js";

const here = path => new URL("../" + path, import.meta.url);

test("every published piece has a stable bookmark in the voyage", () => {
  assert.equal(new Set(collection.map(x => x.id)).size, collection.length);
  assert.equal(collection.length, passages.length + plates.length + excerpts.length);
  for (const item of collection) {
    assert.match(item.id, /^[a-z0-9-]+$/);
    assert.equal(itemForHash("#" + item.id), item);
    const origin=sceneFor(item);
    assert.ok(origin>0);
    assert.ok(scenes[origin].items.includes(item));
  }
  assert.equal(itemForHash("#separation").chapter, "The Coming of the Ship");
  assert.equal(itemForHash("#self-knowledge").chapter, "On Self-Knowledge");
  assert.equal(itemForHash("#joy").chapter, "On Joy and Sorrow");
  assert.equal(itemForHash("#unknown"), undefined);
});

test("old links retain the same book selections and companion drawings", () => {
  for(const [previous,id,plate,position] of [
    ["the-last-ferry","on-children","plate-04",3],
    ["work","self-knowledge","plate-05",5],
    ["the-unseen-seam","on-friendship","plate-08",7],
    ["a-borrowed-day","on-time","plate-12",10],
  ]) {
    const item=itemForHash("#"+previous);
    assert.equal(item,itemForHash("#"+id));
    assert.equal(sceneFor(item),position);
    assert.equal(sceneFor(item),sceneFor(itemForHash("#"+plate)));
    assert.ok(!collection.some(entry=>entry.id===previous));
  }
});

test("On Giving opens in place between Children and Self-Knowledge, with its own reading link",()=>{
  const item=itemForHash("#giving");
  const i=sceneForHash("#scene/giving");
  assert.equal(item.chapter,"On Giving");
  assert.equal(sceneFor(item),i);
  assert.equal(i,sceneFor(itemForHash("#on-children"))+1);
  assert.equal(i+1,sceneFor(itemForHash("#self-knowledge")));
  assert.deepEqual(scenes[i].items,[item]);
  assert.equal(scenes[i].mode,"giving");
  assert.equal(sceneForHash("#giving"),-1);
  assert.equal(sceneForHash("#scene/unknown"),-1);
});

test("ink falls only after the line is written and settles for reduced motion",()=>{
  assert.ok(inkPhase(.7,false).progress>0 && inkPhase(.7,false).progress<1);
  const fall=inkPhase(2,false);
  assert.equal(fall.progress,1);
  assert.ok(fall.fall>0 && fall.fall<1);
  assert.equal(fall.rings,0);
  assert.ok(inkPhase(3,false).rings>0);
  for(const t of [0,.7,2,3,7,19]) {
    assert.deepEqual(inkPhase(t,true),{progress:1,fall:0,rings:0});
  }
});

test("the featured sentences retain the complete printed wording",()=>{
  for(const [id,page,text] of [
    ["separation",13,"And ever has it been that love knows not its own depth until the hour of separation."],
    ["giving",23,"It is when you give of yourself that you truly give."],
    ["self-knowledge",63,"For self is a sea boundless and measureless."],
    ["joy",35,"Your joy is your sorrow unmasked."],
  ]){
    const quote=itemForHash("#"+id);
    assert.equal(quote.page,page);
    assert.equal(quote.en,text);
  }
});

test("the public collection contains English excerpts and keeps the guide separate", async () => {
  for (const item of passages) {
    assert.match(item.en, /[a-z]/i);
    assert.ok(item.chapter);
    assert.equal("zh" in item, false);
  }
  const publicText = [
    JSON.stringify(collection),
    await readFile(here("index.html"), "utf8"),
    ...await Promise.all(excerpts.map(({id}) => readFile(here("excerpts/" + id + ".md"), "utf8"))),
  ].join("\n");
  assert.doesNotMatch(publicText, /\p{Script=Han}|\.pdf\b/iu);
});

test("all twelve drawings are reachable in the voyage with local images", async () => {
  const drawings = collection.filter(x=>x.kind==="drawings").sort((a,b)=>a.n-b.n);
  assert.equal(drawings.length, 12);
  assert.deepEqual(drawings.map(i => i.id), plates.map(i => i.id));
  const files = await readdir(here("assets/plates/"));
  for (const item of drawings) {
    assert.ok(files.includes(item.id + ".jpg"));
    assert.ok(item.alt.trim());
  }
});

test("a partial group of drawings and extra excerpts survive interleaving", () => {
  const quotes = passages.slice(0,1);
  const drawings = plates.slice(0,5);
  const entries = sequence(quotes, drawings, excerpts);
  const ids = list => list.map(item => item.id).sort();
  assert.deepEqual(ids(entries), ids([...quotes,...drawings,...excerpts]));
  assert.deepEqual(ids(sequence([],[],excerpts)), ids(excerpts));
});

test("scrolling passes the ship in both directions without an end screen", () => {
  const count=scenes.length;
  assert.equal(scenes[0].mode,"cover");
  assert.equal(scenes.filter(s=>s.mode==="cover").length,1);
  assert.equal(distance(count-1,0,count),1);
  assert.equal(distance(0,count-1,count),-1);
  assert.equal(distance(count-.25,0,count),.25);
  assert.equal(distance(0,count+.25,count),.25);
  assert.ok(scenes.slice(1).every(s=>s.items.length>0));
});

test("new excerpts without companion art remain individually readable", () => {
  const route=compose(passages,[],excerpts);
  assert.equal(route.length,1+passages.length+excerpts.length);
  assert.ok(route.slice(1).every(s=>s.items.length===1));
});

test("a wheel notch advances, a small drift stays put, a long movement can skip ahead",()=>{
  assert.equal(restingPosition(40,40.12,900),41);
  assert.equal(restingPosition(40,39.88,900),39);
  assert.equal(restingPosition(40,40.01,900),40);
  assert.equal(restingPosition(40,38.2,900),38);
});

test("scroll rebasing preserves the same item and fraction, leaving the cover alone", () => {
  for (const size of [scenes.length, scenes.length+1]) {
    for (const position of [-.5, 0, 0.25, size-0.25, 4*size+0.5, 8*size+0.75, 9*size]) {
      const next = position + loopShift(position,size);
      assert.equal(wrap(next,size), wrap(position,size));
      assert.ok(next >= 2*size && next < 7*size);
      assert.equal(loopShift(next,size),0);
    }
  }
});

test("chapter readings contain only a book heading and its source paragraphs", async () => {
  const files = await readdir(here("excerpts/"));
  assert.deepEqual(files.filter(x=>x.endsWith(".md")).sort(),excerpts.map(x=>x.id+".md").sort());
  for (const item of excerpts) {
    const raw=await readFile(here("excerpts/" + item.id + ".md"),"utf8");
    assert.ok(item.page>0);
    assert.ok(formatExcerpt(raw).startsWith("<h1>"+item.title+"</h1>"));
    assert.match(formatExcerpt(raw),/^<h1>[^<]+<\/h1>\s*(?:<p>[^<]+<\/p>\s*)+$/);
  }
  for(const [id,page,count,opening,closing] of [
    ["on-children",21,4,"Your children are not your children.","And though they are with you yet they belong not to you."],
    ["on-friendship",67,7,"And let your best be for your friend.","For in the dew of little things the heart finds its morning and is refreshed."],
    ["on-time",70,6,"You would measure time the measureless and the immeasurable.","And that that which sings and contemplates in you is still dwelling within the bounds of that first moment which scattered the stars into space."],
  ]){
    assert.equal(itemForHash("#"+id).page,page);
    const raw=await readFile(here("excerpts/"+id+".md"),"utf8");
    const paragraphs=raw.trim().split(/\r?\n\s*\r?\n/).slice(1);
    assert.equal(paragraphs.length,count);
    assert.equal(paragraphs[0],opening);
    assert.equal(paragraphs.at(-1),closing);
  }
});

test("Markdown preserves formatting without running raw markup or fetching arbitrary paths", async () => {
  const html = formatExcerpt([
    "> **Decision**", "", "<script>alert(1)</script>", "",
    "[bad](javascript:alert(1))", "![pixel](https://example.org/pixel)",
    "[source](https://example.org/)",
  ].join("\n"));
  assert.match(html, /<blockquote>/);
  assert.match(html, /<strong>Decision<\/strong>/);
  assert.match(html, /href="https:\/\/example\.org\/"/);
  assert.doesNotMatch(html, /<script|<img|href="javascript:/i);
  await assert.rejects(readExcerpt("../index"), /Invalid excerpt/);
  await assert.rejects(readExcerpt("a%2Fb"), /Invalid excerpt/);
});
