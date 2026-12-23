# smallvalleysoftware.com

The home page of Small Valley Software, made by Chris Vallis.

The sources are in `src/`. After editing them:

```
cd src
npm install --no-save @fontsource/cormorant @fontsource/alegreya-sans @fontsource/noto-serif-sc
pip install fonttools brotli
python3 build.py
```

That embeds the fonts and writes `index.html`, `privacy/index.html` and `icon.svg`.

[Mingyan](https://github.com/cvallis/mingyan) and [Tuisong](https://github.com/cvallis/tuisong) are served from their own repositories at /mingyan/ and /tuisong/.

Hosted on Cloudflare. A push to `main` publishes the site; `wrangler.jsonc` holds the setup and `.assetsignore` the files that stay private. GitHub Pages stays on only so that old cvallis.github.io links keep forwarding.

Fonts: Cormorant, Alegreya Sans and Noto Serif SC, SIL Open Font License. The cat and dog are the public-domain oneko sprites.
