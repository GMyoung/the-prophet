# The Prophet

[Open the collection](https://gmyoung.github.io/the-prophet/)

Three short passages and twelve drawings by Kahlil Gibran share an endless gallery with three new thought experiments. The experiments are independent pieces written for this site. Each opens under its own label.

Scroll past the ship or choose a section. Use the arrows or swipe sideways to move. Select a piece for a full view and a shareable address. The four squares open the index. The ship returns to the cover. The pause button stops the animation, and the site respects reduced motion.

## Add a piece

- Add an English passage to [js/passages.js](js/passages.js) with a unique `id`, its `chapter` and the excerpt in `en`. Keep existing IDs intact for saved links.
- Write a UTF-8 file in [experiments/](experiments/) with one `# Title` heading. Register the filename without its extension as `id` and its heading as `title` in [js/book.js](js/book.js). Use lowercase letters, digits and hyphens. [The Last Ferry](experiments/the-last-ferry.md) is an example.
- Headings, emphasis, lists, block quotes and HTTP(S) links work. Raw HTML and image embeds are disabled. Only publish writing intended for public access.
- The twelve plates live in [assets/plates/](assets/plates/). The index follows book order. The main gallery interleaves works automatically.

Keep the separate bilingual reading guide outside this repository.

## Preview and publish

Run `py -m http.server 8778 --bind 127.0.0.1` at the repository root and visit [localhost](http://127.0.0.1:8778/). Modules and Markdown need an HTTP server. There is no build, API key, or runtime package installation. Use Node.js 22 and `node --test` when tests are requested. GitHub Pages serves the root of `main`.

## Credits

The text and plates come from the Kahlil Gibran Collective edition of Kahlil Gibran’s *The Prophet* (1923). The first excerpt begins partway through a sentence and capitalizes its first word. The moving sea, ship and letterforms are drawn here in Canvas. The motion and typography take inspiration from [Antoine Wodniack](https://wodniack.dev/).

Bundled locally under their respective licenses are [Anton](assets/anton-LICENSE.txt), [IBM Plex Mono](assets/ibm-plex-mono-LICENSE.txt), [Cormorant Garamond](assets/Cormorant-OFL.txt) and [markdown-it 15.1.0](assets/vendor/LICENSE).
