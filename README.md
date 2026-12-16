# The Prophet

[Open the collection](https://gmyoung.github.io/the-prophet/)

A ship, three passages and twelve drawings by Kahlil Gibran. Three new pieces of writing sit alongside them. *The Last Ferry*, *The Unseen Seam* and *A Borrowed Day* were written independently for this site.

Scroll in either direction. The last scene leads back to the ship. Use the arrow keys, swipe or use the arrow on the water to continue. Select a drawing, a passage or a title to open it and share its address. Close it to return to the same view. The compass returns to the ship. The pause button stops motion, and reduced motion is respected.

## How it moves

- [js/book.js](js/book.js) pairs each passage and original essay with a drawing and arranges the remaining drawings in pairs. The ship is part of every cycle.
- [js/reader.js](js/reader.js) follows the native scroll position. The page can change scroll origin by a whole number of cycles without changing the scene.
- [js/sea.js](js/sea.js) draws the sky, coastline, waves and reflections. [js/ship.js](js/ship.js) draws the ship. The pitch of the hull follows the water at the bow and stern.
- [js/scenes.js](js/scenes.js) moves text, artwork, folds and lines with the scroll position and pointer. The covers and readings use the same horizon.

## Add a piece

- Add an English passage to [js/passages.js](js/passages.js) with a unique `id`, its `chapter` and the excerpt in `en`. Keep existing IDs intact for saved links.
- Write a UTF-8 file in [experiments/](experiments/) with one `# Title` heading. Register the filename without its extension as `id` and its heading as `title` in [js/book.js](js/book.js). Use lowercase letters, digits and hyphens. [The Last Ferry](experiments/the-last-ferry.md) is an example.
- Headings, emphasis, lists, block quotes and HTTP(S) links work. Raw HTML and image embeds are disabled. Only publish writing intended for public access.
- The twelve plates live in [assets/plates/](assets/plates/). The file numbers follow book order. Each image opens uncropped.

Keep the separate bilingual reading guide outside this repository.

## Preview and publish

Run `py -m http.server 8778 --bind 127.0.0.1` at the repository root and visit [localhost](http://127.0.0.1:8778/). Modules and Markdown need an HTTP server. There is no build, API key, or runtime package installation. Use Node.js 22 and `node --test` when tests are requested. GitHub Pages serves the root of `main`.

## Credits

The text and plates come from the Kahlil Gibran Collective edition of Kahlil Gibran’s *The Prophet* (1923). The first excerpt begins partway through a sentence and capitalizes its first word. The moving sea, ship and letterforms are drawn here in Canvas. The changing perspective, masks and kinetic typography take inspiration from [Antoine Wodniack](https://wodniack.dev/).

Bundled locally under their respective licenses are [Anton](assets/anton-LICENSE.txt), [IBM Plex Mono](assets/ibm-plex-mono-LICENSE.txt), [Cormorant Garamond](assets/Cormorant-OFL.txt) and [markdown-it 15.1.0](assets/vendor/LICENSE).
