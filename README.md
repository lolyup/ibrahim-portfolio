# Ibrahim Haroon — portfolio

Open `index.html` in a browser. No build step, package installation, CDN, or API key is required. All fonts and the quiz app are included.

For a local server, run `python -m http.server 4173` from this folder, then open http://localhost:4173.

## Editing

Content and project destinations are in `index.html`. Colors, typography, and layouts are in `styles.css`. The automatic opening animation, procedural particle surface, mouse trail, scroll effects, and project filters are in `script.js`. `resume.html` is a print-friendly profile: its print button also supports saving a PDF from the browser.

Animation runs automatically; nothing needs clicking or dragging. A short opening title wipes away onto a moving surface of dots. The mouse adds a trailing mark and gently distorts the surface. Scrolling moves the name and project-cover graphics, with a page-progress line.

All motion starts automatically, as requested. There is no motion button and no stored pause preference. The brighter wave keeps moving without mouse input. Canvas rendering pauses only when offscreen or the browser page is hidden. The native cursor and normal page scrolling are preserved. No WebGL or external library is needed.

The portfolio contains nine web projects: three commissions and six personal projects, plus a separate research entry. Personal includes the former Creative category. The hero text strip is removed. Placeholder projects and fake social destinations are excluded. Degree and university are intentionally omitted as requested. No unprovided academic or work credentials were added.

The project graphics are custom portfolio covers, not screenshots of the linked websites. The bundled Bricolage Grotesque font is distributed under the SIL Open Font License; see `assets/fonts/OFL.txt`.

Keep PRODUCT.md, DESIGN.md, .impeccable/config.json, .impeccable/surfaces/, and .impeccable/design.json with the source. Review captures and decision sketches are working materials.

The research section links to the coauthored SSRN paper, retaining its full title and author names without adding university affiliations. Frolympics displays 6.3k page views, rounded from 6,264 in the owner-supplied Firebase export for 7 Sep–5 Dec 2026. AS Level Prep Dashboard displays 131 regular users from the owner-supplied Firebase export for 7 Sep 2025–5 Dec 2026. The raw analytics exports are not bundled.

On mobile (`<= 700px`), navigation moves into a fixed bottom bar (`Work`, `Research`, `About`, `Resume`) with active-section tracking, a sticky filter toolbar in `#work`, touch-reactive hero dot-wave ripples, and scroll-activated card artwork animations (`is-inview`), alongside a sticky mobile header and inset sheet layout on `resume.html`.
