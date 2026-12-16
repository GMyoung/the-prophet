# 先知 · The Prophet

[阅读摘抄 / Read the collection](https://gmyoung.github.io/the-prophet/)

纪伯伦《先知》中英摘抄。每次读一句，滚轮、方向键、左右滑动或页脚箭头都可以翻页。点击篇名回到[英文原书](https://www.kahlilgibran.com/images/The%20Prophet%20Ebook%20by%20Kahlil%20Gibran.pdf)的相应页面。

The sea and the ship are drawn on canvas. Motion can be paused, and starts still when the device requests reduced motion. No backend, account, telemetry or build step is needed.

## 增补

在 [js/passages.js](js/passages.js) 末尾添加一条记录。保留原有 id 以免旧链接失效。

- `id` 用唯一的英文短名作为链接锚点。
- `page` 用原始 PDF 阅读器页码，包含封面和插画。
- `en` 和 `zh` 放原文摘录和中文译文。第一条摘取原句的后半部，首字母大写。

[js/book.js](js/book.js) 按书页推断篇名。目录和页数随内容更新。无需另画场景。

## 本地预览

在仓库根目录执行 `py -m http.server 8778 --bind 127.0.0.1`，访问 [localhost](http://127.0.0.1:8778/)。如需运行数据与翻页逻辑测试，使用 Node.js 22 的 `node --test`。GitHub Pages 直接发布 main 分支根目录。

English excerpts from Kahlil Gibran, *The Prophet* (1923). Chinese renderings for this collection. Cormorant Garamond is bundled under the [SIL Open Font License](assets/Cormorant-OFL.txt).
