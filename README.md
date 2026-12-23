# smallvalleysoftware.com

The home page of Small Valley Software, made by Chris Vallis.

The sources are in `src/`. After editing them:

```
cd src
npm install --no-save @fontsource/cormorant @fontsource/alegreya-sans @fontsource/noto-serif-sc
pip install fonttools brotli
python3 build.py
```

That writes `index.html`, `apps/*/index.html`, `privacy/index.html`, `fonts/`, `js/` and `icon.svg`. Don't edit those by hand.

- `apps.py`: the words and pictures for every app. The home page list and the More pages both come from here.
- `index.html`, `home.js`: the home page, its rotating free apps and its surprises
- `app.html`: the More page layout, at /apps/name/
- `toys.js`: the cat and the snow
- `base.css`, `site.css`: shared styles

[Mingyan](https://github.com/cvallis/mingyan) and [Tuisong](https://github.com/cvallis/tuisong) are served from their own repositories at /mingyan/ and /tuisong/.

Hosted on Cloudflare. A push to `main` publishes the site; `wrangler.jsonc` holds the setup and `.assetsignore` the files that stay private. GitHub Pages stays on only so that old cvallis.github.io links keep forwarding.

Fonts: Cormorant, Alegreya Sans and Noto Serif SC, SIL Open Font License. The cat and dog are the public-domain oneko sprites.
