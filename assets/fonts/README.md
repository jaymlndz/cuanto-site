# Fonts

The site currently loads filler fonts from Google Fonts:

- **Barlow Condensed** stands in for **Akrobat** (big numbers, display).
- **Geist / Geist Mono** for details.

To swap in the real files, drop `Akrobat-*.woff2` (and Geist if self-hosting) here and
uncomment the `@font-face` block at the top of `assets/css/site.css`. The font stacks
already list `Akrobat` first, so nothing else needs to change.
