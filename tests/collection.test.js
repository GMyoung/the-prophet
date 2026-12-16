import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile, readdir } from "node:fs/promises";
import { passages } from "../js/passages.js";
import {
  collection, experiments, inSection, itemForHash, loopShift,
  plates, sequence, stepIn, wrap,
} from "../js/book.js";
import { formatNote, readNote } from "../js/markdown.js";

const here = path => new URL("../" + path, import.meta.url);

test("every work has one stable bookmark, including the three original excerpts", () => {
  assert.equal(new Set(collection.map(x => x.id)).size, collection.length);
  assert.equal(collection.length, passages.length + plates.length + experiments.length);
  for (const item of collection) {
    assert.match(item.id, /^[a-z0-9-]+$/);
    assert.equal(itemForHash("#" + item.id), item);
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

test("all twelve drawings are in the plate index in book order with local images", async () => {
  const drawings = inSection("drawings");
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

test("previous and next stay within the current section and wrap in both directions", () => {
  for (const kind of ["","passages","drawings","experiments"]) {
    const list = inSection(kind);
    assert.ok(list.length);
    if (kind) assert.ok(list.every(entry => entry.kind === kind));
    assert.equal(stepIn(list, list.at(-1).id, 1), list[0]);
    assert.equal(stepIn(list, list[0].id, -1), list.at(-1));
  }
});

test("scroll rebasing preserves the same item and fraction, leaving the cover alone", () => {
  for (const size of [passages.length, plates.length, collection.length]) {
    assert.equal(loopShift(-0.5,size),0);
    for (const position of [0, 0.25, size-0.25, 4*size+0.5, 8*size+0.75, 9*size]) {
      const next = position + loopShift(position,size);
      assert.equal(wrap(next,size), wrap(position,size));
      assert.ok(next >= 2*size && next < 7*size);
      assert.equal(loopShift(next,size),0);
    }
  }
});

test("every published thought experiment has a local file and a matching title", async () => {
  const notes = inSection("experiments");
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
