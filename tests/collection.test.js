import { test } from "node:test";
import assert from "node:assert/strict";
import { passages } from "../js/passages.js";
import { fromHash, step, citation } from "../js/book.js";

test("every passage has an independent, bookmarkable bilingual entry and a source page", () => {
  assert.ok(passages.length);
  for (const [index, p] of passages.entries()) {
    assert.match(p.id, /^[a-z0-9-]+$/);
    assert.equal(fromHash(passages, "#" + p.id), index);
    assert.match(p.zh, /\p{Script=Han}/u);
    assert.match(p.en, /[a-z]/i);
    assert.equal(new URL(citation(p.page).url).hash, "#page=" + p.page);
  }
});

test("adding a passage does not break old links or navigation across the ends", () => {
  const extended = [{id:"additional"}, ...passages];
  assert.equal(extended[fromHash(extended, "#" + passages[0].id)], passages[0]);
  assert.equal(fromHash(extended, "#unknown"), 0);
  assert.equal(step(extended.length-1, 1, extended.length), 0);
  assert.equal(step(0, -1, extended.length), extended.length-1);
  assert.equal(step(0, 1, 1), 0);
});

test("the scan's inserted illustrations do not shift chapter attribution", () => {
  assert.equal(citation(17).en, "The Coming of the Ship");
  assert.equal(citation(41).zh, "论工作");
  assert.equal(citation(43).zh, "论喜与悲");
  assert.equal(citation(121).en, "The Farewell");
  for (const page of [8, 122, NaN, 10.5]) assert.throws(() => citation(page), RangeError);
});
