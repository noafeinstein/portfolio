# Portfolio

The portfolio website of Noa Feinstein, a fashion designer and computer scientist.

**Live site:** https://noafeinstein.github.io/portfolio/

This is a static site with no server and no dependencies. Open `index.html` in a browser to see it locally. Every push to `main` updates the live site within a few minutes.

## Change the content

1. Edit `content/site.json`. It holds all the pages, the texts and the order of the images.
2. Run `node tools/build.mjs`. It rewrites the HTML files, so don't edit those by hand.

## Add an image

1. Put the original file in a temporary folder, under the name it should have on the site, such as `denim-08.jpg`.
2. Run `python3 tools/images.py <folder>` (needs [Pillow](https://pypi.org/project/pillow/)). It saves web versions up to 3840 pixels wide in `assets/img`.
3. Add the name without its extension (`denim-08`) to `content/site.json`, then run the build.

## Where things are

| Path | What it holds |
| --- | --- |
| `content/` | Texts, page structure, image sizes and the contact form |
| `css/style.css` | Design |
| `js/site.js` | Mobile menu, image viewer and contact form |
| `assets/img`, `assets/video` | Images and videos |
| `tools/` | Build and image scripts |

The contact form sends messages through [Web3Forms](https://web3forms.com/). Its public access key is in `content/contact-form.html`.

## Credits

The fonts are Jost and Figtree. Their licenses are in `assets/fonts`. Photographers, models and other collaborators are credited on the project pages.
