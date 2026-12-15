# Design University · portfolio site (v3)

Static, English-only, render-led site for the Design University project (Selbe sub-center, Ulaanbaatar).
Live at https://hanjargalan.github.io/design-university/ (this URL is on the printed QR; never change it).

- `index.html` — all content. Interior camera positions for the plan map are in `window.CAMS` at the bottom
  (map pixel coordinates on an 832×1124 plan frame; `d` = view direction in degrees, 0 = north/up, `null` = looking up).
- `img/renders/` — WebP 1200 + 2400 px, metadata stripped.
- `img/overlays/` — transparent location scheme, concept sketches and floor-plan maps cut from the board.
- Font: URW Gothic (URW base35 fonts, AGPL-3.0 with font exception), see `fonts/URW-LICENSE.txt`.
