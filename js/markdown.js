import MarkdownIt from "../assets/vendor/markdown-it.esm.min.js";

// Only render our own Markdown. Raw HTML and remote image embeds are never executed.
const md = new MarkdownIt({ html: false, linkify: false, typographer: false });
md.disable("image");
md.validateLink = href => /^https?:\/\//i.test(href);
export const formatExcerpt = text => md.render(text);

const cache = new Map();
export async function readExcerpt(id) {
  if (!/^[a-z0-9-]+$/.test(id)) throw new Error("Invalid excerpt");
  if (cache.has(id)) return cache.get(id);
  const response = await fetch(new URL("../excerpts/" + id + ".md", import.meta.url));
  if (!response.ok) throw new Error("Excerpt unavailable");
  const body = formatExcerpt(await response.text());
  cache.set(id, body);
  return body;
}
