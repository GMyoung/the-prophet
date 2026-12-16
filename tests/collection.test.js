import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { passages } from "../js/passages.js";
import {
  collection, compose, distance, experiments, itemForHash, loopShift,
  plates, restingPosition, sceneFor, scenes, sequence, wrap,
} from "../js/book.js";
import { formatNote, readNote } from "../js/markdown.js";

const here = path => new URL("../" + path, import.meta.url);

test("every work has one stable bookmark, including the three original excerpts", () => {
  assert.equal(new Set(collection.map(x => x.id)).size, collection.length);
  assert.equal(collection.length, passages.length + plates.length + experiments.length);
  for (const item of collection) {
    assert.match(item.id, /^[a-z0-9-]+$/);
    assert.equal(itemForHash("#" + item.id), item);
    const origin=sceneFor(item);
    assert.ok(origin>0);
    assert.ok(scenes[origin].items.includes(item));
  }
  assert.equal(itemForHash("#separation").chapter, "The Coming of the Ship");
  assert.equal(itemForHash("#work").chapter, "On Work");
  assert.equal(itemForHash("#joy").chapter, "On Joy and Sorrow");
  assert.equal(itemForHash("#unknown"), undefined);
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
    ...await Promise.all(experiments.map(({id}) => readFile(here("experiments/" + id + ".md"), "utf8"))),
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

test("a partial group of drawings and extra notes survive interleaving", () => {
  const quotes = passages.slice(0,1);
  const drawings = plates.slice(0,5);
  const entries = sequence(quotes, drawings, experiments);
  const ids = list => list.map(item => item.id).sort();
  assert.deepEqual(ids(entries), ids([...quotes,...drawings,...experiments]));
  assert.deepEqual(ids(sequence([],[],experiments)), ids(experiments));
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

test("new writing without companion art remains individually readable", () => {
  const route=compose(passages,[],experiments);
  assert.equal(route.length,1+passages.length+experiments.length);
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

test("every published thought experiment has a local file and a matching title", async () => {
  const notes = collection.filter(x=>x.kind==="experiments");
  assert.ok(notes.length);
  for (const item of notes) {
    const raw = await readFile(here("experiments/" + item.id + ".md"), "utf8");
    assert.ok(formatNote(raw).includes("<h1>" + item.title + "</h1>"));
  }
});

test("Markdown preserves formatting without running raw markup or fetching arbitrary paths", async () => {
  const html = formatNote([
    "> **Decision**", "", "<script>alert(1)</script>", "",
    "[bad](javascript:alert(1))", "![pixel](https://example.org/pixel)",
    "[source](https://example.org/)",
  ].join("\n"));
  assert.match(html, /<blockquote>/);
  assert.match(html, /<strong>Decision<\/strong>/);
  assert.match(html, /href="https:\/\/example\.org\/"/);
  assert.doesNotMatch(html, /<script|<img|href="javascript:/i);
  await assert.rejects(readNote("../index"), /Invalid note/);
  await assert.rejects(readNote("a%2Fb"), /Invalid note/);
});
