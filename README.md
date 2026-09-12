# Jessica Bosch — Personal Website

Personal portfolio for Jessica Bosch, Senior Computational Scientist, mathematician, and visual thinker.

Live site: https://jessi88.github.io/

## Pages

- `index.html` — homepage, current identity, career trajectory, selected visual work, and contact links
- `about.html` — background, experience, toolbox, awards, and longer career story
- `portfolio.html` — independent visual work and horizontally scrolling project gallery

## Supporting files

- `style.css` — responsive visual system, sketchbook / neo-brutalist styling, color palette, and motion preferences
- `script.js` — page transitions, custom cursor, interactive math field, and horizontal project-rail behavior

## Design

The site combines bold minimalism with a paper-and-sketchbook feel: oversized typography, hand-drawn annotations, equation-inspired details, hard offset shadows, and a restrained blue / coral / yellow accent system.

## Accessibility

The core foreground/background color combinations are designed to meet WCAG AA contrast targets for text. The stylesheet also respects `prefers-reduced-motion`, and the site uses semantic HTML landmarks, native links, descriptive iframe titles, and keyboard-focusable project navigation.

This is a lightweight personal site rather than a formally certified accessibility implementation, so accessibility should continue to be checked when colors, type sizes, or interactive components change.

## Run locally

No build step is required.

For the most reliable local preview, serve the folder with a simple static server, for example:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```

Opening `index.html` directly also works for the core site, although external embeds can behave more consistently when served over HTTP.

## Deploy

The site is compatible with GitHub Pages and other static hosts. Keep the files at the repository root and publish that root directory.
