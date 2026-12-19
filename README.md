# The Prophet

[Open the collection](https://gmyoung.github.io/the-prophet/)

Seven English selections and twelve drawings from Kahlil Gibran’s *The Prophet*. The folios below follow the printed page numbers. The last column identifies the corresponding pages in the Kahlil Gibran Collective scan.

| Selection | Printed page | Scan page |
| --- | --- | --- |
| [The Coming of the Ship](https://gmyoung.github.io/the-prophet/#separation) | 13 | 17 |
| [On Children](excerpts/on-children.md) | 21 | 27 |
| [On Giving](https://gmyoung.github.io/the-prophet/#scene/giving) | 23 | 30 |
| [On Self-Knowledge](https://gmyoung.github.io/the-prophet/#self-knowledge) | 63 | 73 |
| [On Friendship](excerpts/on-friendship.md) | 67 | 77 |
| [On Joy and Sorrow](https://gmyoung.github.io/the-prophet/#joy) | 35 | 43 |
| [On Time](excerpts/on-time.md) | 70 | 80 |

Scroll in either direction. The last scene leads back to the ship. Use the arrow keys, swipe or use the arrow on the water to continue. Select a drawing, a passage or a title to open it and share its address. Close it to return to the same view. The compass returns to the ship. The pause button stops motion, and reduced motion is respected.

## How it moves

- [js/book.js](js/book.js) arranges the drawings and selections. Standalone scenes use `after` to join the sequence without displacing the existing image pairings.
- [js/giving.js](js/giving.js) follows the italic phrase with a pen stroke and a drop of ink. Use `#scene/giving` to open the animation or `#giving` to read the passage.
- [js/reader.js](js/reader.js) follows the native scroll position. The page can change scroll origin by a whole number of cycles without changing the scene.
- [js/sea.js](js/sea.js) draws the sky, coastline, waves and reflections. [js/ship.js](js/ship.js) draws the ship. The pitch of the hull follows the water at the bow and stern.
- [js/scenes.js](js/scenes.js) moves text, artwork, folds and lines with the scroll position and pointer. The cover and readings use the same horizon.

## Add a piece

- Transcribe a complete English sentence in [js/passages.js](js/passages.js) with a unique `id`, the original `chapter`, printed `page` and the quote in `en`. Preserve existing IDs for saved links.
- For a longer selection use a UTF-8 file in [excerpts/](excerpts/). Use the contents-page heading as the only Markdown heading, followed by consecutive paragraphs exactly as printed. Register `id`, `title` and `page` in the `excerpts` list in [js/passages.js](js/passages.js).
- Use only Gibran’s original text. Verify punctuation and paragraph boundaries against the scan. Keep commentary and the bilingual guide outside this repository.
- The twelve plates live in [assets/plates/](assets/plates/). File numbers follow book order. Each image opens uncropped.

## Preview and publish

Run `py -m http.server 8778 --bind 127.0.0.1` at the repository root and visit [localhost](http://127.0.0.1:8778/). Modules and Markdown need an HTTP server. There is no build, API key, or runtime package installation. Use Node.js 22 and `node --test` when tests are requested. GitHub Pages serves the root of `main`.

## Credits

The text and plates come from the Kahlil Gibran Collective edition of Kahlil Gibran’s *The Prophet* (1923). The moving sea, ship and letterforms are drawn here in Canvas. The changing perspective, masks and kinetic typography take inspiration from [Antoine Wodniack](https://wodniack.dev/).

Bundled locally under their respective licenses are [Anton](assets/anton-LICENSE.txt), [IBM Plex Mono](assets/ibm-plex-mono-LICENSE.txt), [Cormorant Garamond](assets/Cormorant-OFL.txt) and [markdown-it 15.1.0](assets/vendor/LICENSE).
