# cuanto-site

Promo site for **Cuanto: Countdown**, the iOS app.

Static HTML, CSS and JS. No build step, no dependencies.

```
index.html              Landing
inspiration/index.html  The idea and the design philosophy
privacy/index.html      Privacy policy (App Store)
assets/css/site.css     All styles
assets/js/site.js       Atmosphere: water gradient (WebGL), scintilla, edge light, reveals
assets/fonts/           Drop real font files here (see README inside)
```

## Run locally

```sh
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Deploy

**GitHub Pages:** Settings → Pages → Deploy from a branch → `main` / root.
(Pages on a private repo needs a paid GitHub plan; otherwise make the repo public,
or drop the folder into Netlify, Cloudflare Pages or Vercel as-is.)

The App Store privacy policy URL will be `<your-domain>/privacy/`.

## To do

- Replace filler fonts with Akrobat and Geist files (`assets/fonts/README.md`).
- Fill in `[CONTACT EMAIL]` in `privacy/index.html`.
- App Store links point to `https://apps.apple.com/app/id6843561004` (live once the app is released).
