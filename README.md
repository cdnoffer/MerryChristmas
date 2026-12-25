# MerryChristmas

A small, one-page Christmas card you can deploy anywhere: a glowing tree with live, flickering fairy lights, snow, a distant village, and five clickable presents. Open a present and it bursts into a **Merry Christmas** wish, showers sparkles, then settles back under the tree.

Everything is self-contained static HTML, CSS and JavaScript. No frameworks, no build step, no external requests, no tracking.

## Run it locally

Just open `index.html` in a modern browser. If you prefer a tiny local server:

```powershell
python -m http.server 4173
# then visit http://localhost:4173
```

## What's inside

| Path | Purpose |
| --- | --- |
| `index.html` | Page structure, background landscape, player and burst overlay |
| `assets/css/styles.css` | All layout, animation and responsive styling |
| `assets/js/app.js` | Generated tree, village, presents, wish bursts, snow and confetti |
| `assets/js/audio.js` | Five live-synthesised carols, random picker and gift chimes |
| `assets/fonts/` | Self-hosted Fraunces and Manrope (SIL Open Font License) |
| `assets/favicon.svg` | Little gold-star favicon |

### The tree

The tree is an inline SVG built in `app.js` from six layered fir tiers, needle texture, snow-dusted boughs, glossy baubles, a swaying star topper, and a garland of 45 coloured bulbs. Each bulb gets its own random-but-seeded duration, delay and brightness, so the lights flicker independently like real fairy lights.

### The presents

Five hand-built CSS presents sit under the tree. Clicking (or pressing Enter/Space on) one:

1. pops its lid and bow off,
2. fires a ring pop plus confetti, paper strips, glowing dots and four-point sparkles from the box,
3. launches a huge **Merry Christmas!** from the present to the centre of the screen along with that present's personal wish,
4. fades the wish away while the lid floats back down after about three seconds.

You can click another present mid-burst; the previous one tucks itself back in. Each present's wish lives in the `GIFTS` array near the top of `assets/js/app.js` if you'd like to personalise it.

### The music

The page opens with one of **five instrumental carols picked at random**. If you refresh, you get a different one (the last carol is remembered for that browser tab so the same one never plays twice in a row). The pill in the top-right shows which carol is queued and which number it is out of five. Press it to play or pause; press the **double-arrow button** beside it to jump to another random carol. Skipping while quiet starts the new carol straight away. Unwrapping your first present also wakes the music up; if you deliberately switch it off, later gift clicks stay quiet.

| # | Carol | Style |
| --- | --- | --- |
| 1 | **Snowfall on Christmas Eve** | Original · wistful felt piano in D major, 28 bars |
| 2 | **A Quiet Midnight** | Original · minor-key nocturne with a music-box halo, 22 bars |
| 3 | **Silent Night** | Traditional (Franz Xaver Gruber, 1818, public domain) · D-major lullaby in 6/8, two verses |
| 4 | **Deck the Halls** | Traditional Welsh air *Nos Galan* (public domain) · F-major piano arrangement, two verses |
| 5 | **Jingle Bells** | Traditional (James Lord Pierpont, 1857, public domain) · G-major stride piano with soft sleigh bells |

Every note is synthesised live in the browser with the Web Audio API — a felt piano, warm strings, soft bells, a band-passed noise sleigh-bell and a gentle hall reverb. No samples, no downloads, no copyrighted recordings. Each gift also plays a short D-major bell chime.

**A note on "Merry Christmas Mr. Lawrence":** Ryuichi Sakamoto's composition is still under copyright, so its melody is not included here. *A Quiet Midnight* was written for this page as an original piece in that wistful, minor-key piano spirit. If you have a licensed recording you would like to use instead, it can be wired in as an additional audio source alongside the five synthesised carols.

### How the random picker works

- `TRACKS` in `audio.js` holds the five metadata entries and their score builders.
- On load, `pickRandomIndex(readLastTrack())` chooses a random carol, excluding the last one stored in `sessionStorage`.
- The chosen carol's metadata is shown in the header immediately; its notes are built the first time it plays.
- Changing carols while music is playing does a quick crossfade; changing while quiet updates the queue, and skipping starts playback.

### Accessibility & niceties

- Presents are real `<button>` elements with descriptive labels, and each unwrapped wish is announced through a polite live region.
- The player and skip control have visible focus rings, `aria-pressed` state and descriptive labels.
- `prefers-reduced-motion` is respected: ambient motion and light flicker stop, and the burst becomes a gentle fade.
- Responsive from small phones (320 px) up to large desktops; no horizontal scrolling.
- Snow, stars, twinkles and confetti are drawn on two HiDPI canvases.
- Fonts are self-hosted, so the page works offline after it loads.

## Deploying

It is a static site, so any static host works.

**GitHub Pages** (this repo):

1. Push these files to the default branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then select the branch and the `/ (root)` folder.
4. Save. Your card will be live at `https://<username>.github.io/<repo>/` in a minute or two.

**Netlify / Vercel / Cloudflare Pages:** drag the folder in, or connect the repo; no build command and no output directory are needed.

## Credits

- Fonts: [Fraunces](https://fonts.google.com/specimen/Fraunces) and [Manrope](https://fonts.google.com/specimen/Manrope), both under the SIL Open Font License.
- Carol melodies: *Silent Night* (Franz Xaver Gruber, 1818), *Deck the Halls* / *Nos Galan* (traditional Welsh), *Jingle Bells* (James Lord Pierpont, 1857) — all public domain; these arrangements are original.
- *Snowfall on Christmas Eve*, *A Quiet Midnight*, and the tree, village, gifts, snow and sparkle: made for this project.
