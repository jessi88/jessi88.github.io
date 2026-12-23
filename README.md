# Jessica Bosch: Personal Website

Personal website of Jessica Bosch, Senior Computational Scientist and mathematician in quantum chemistry.

Live site: https://jessi88.github.io/

The site is one page. A cat chases a ball of yarn down a single tall drawing made of dots, past a squirrel and a ring of climate data. About and Projects open as full-size popups.

## Files

- `index.html`: all text, including the About and Projects popups
- `style.css`: colours, fonts and layout
- `script.js`: scrolling, daylight and dark versions, sound button and popups
- `yarn.js`: the drawing (WebGL2), the dotted headlines and the music
- `images/`: project previews, browser icon and the picture shown when the link is shared
- `fonts/`: Unbounded and Instrument Sans, with their licenses

## Edit the site

- **Text:** change it in `index.html`.
- **Add a project:** in `index.html`, copy one list item in the Projects popup and change its link, picture and name. Then copy one picture in the large preview next to the list. Keep both in the same order, and put the picture file in `images/`.
- **Colours:** change them in both `style.css` and the top of `script.js`, so the text and the drawing match.
- **After changing `style.css`, `script.js` or `yarn.js`:** change the `?v=` value after that file's name in `index.html`, so returning visitors get the new version.

## Accessibility

- An automated check with axe-core (WCAG 2.2 A and AA rules) found no failures on the page or in either popup, in daylight and dark.
- The site works with a keyboard. Popups close with Escape and return to where you were.
- The drawing is described in text for screen readers.
- The site opens in daylight. Visitors can switch to dark, and the site remembers their choice.
- The site follows the device's reduced motion setting.
- Sound is off until the visitor turns it on.

Automated checks don't catch everything, so check again after changing colours, text sizes or buttons.

## Run locally

No build step is required. In the site's folder, run:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000/.

## Deploy

The site runs on GitHub Pages. Keep the files at the top level of the repository.
