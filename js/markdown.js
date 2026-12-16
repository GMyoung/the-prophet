import MarkdownIt from "../assets/vendor/markdown-it.esm.min.js";

// Only render our own Markdown. Raw HTML and remote image embeds are never executed.
const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
md.disable("image");
md.validateLink = href => /^https?:\/\//i.test(href);
export const formatNote = text => md.render(text);

const cache = new Map();
export async function readNote(id) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Invalid note");
  if (cache.has(id)) return cache.get(id);
  const response = await fetch(new URL("../experiments/" + id + ".md", import.meta.url));
  if (!response.ok) throw new Error("Note unavailable");
  const body = formatNote(await response.text());
  cache.set(id, body);
  return body;
}
