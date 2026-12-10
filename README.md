# Personal Portfolio Website

A responsive, accessible personal portfolio built with plain **HTML5, CSS3 and JavaScript**. There is no framework and no build step, so it runs by opening a file and deploys as static files.

The hero section includes a working **Trie autocomplete demo**: a small prefix tree running in the browser that ranks suggestions by frequency. It mirrors the data structure behind the Autocomplete Engine project listed on the page.

![Desktop, light mode](screenshots/desktop-light-hero.png)

## Features

- Sections: Home, About, Technical Skills, Education, Projects, Certifications, Achievements, Contact
- Dark and light mode. It follows the system setting on first visit and remembers the visitor's choice
- Responsive navigation: full bar on desktop, accessible menu button on mobile (closes on link tap or `Esc`)
- Smooth scrolling, a nav highlight that tracks the section in view, and a single entrance animation in the hero
- Downloadable resume (PDF)
- Contact form with inline validation that opens the visitor's email app with the message pre-filled
- Clickable GitHub, LinkedIn and email links
- Respects `prefers-reduced-motion`, has visible keyboard focus, a skip link, and semantic landmarks

### About the contact form

The site is static, so there is no server to receive messages. The form validates input and then opens a `mailto:` link, so nothing is sent until the visitor presses send in their own email app. If you want messages delivered directly, connect the form to a service such as Formspree or your own API.

## Screenshots

| Dark mode | Tablet (768 px) | Mobile (390 px) |
|---|---|---|
| ![Dark](screenshots/desktop-dark-hero.png) | ![Tablet](screenshots/tablet-light-full.png) | ![Mobile](screenshots/mobile-light-top.png) |

Mobile menu: ![Mobile menu](screenshots/mobile-dark-menu.png)

Full-page desktop capture: [`screenshots/desktop-light-full.png`](screenshots/desktop-light-full.png)

## Performance and SEO

Measured on a local server (uncompressed):

| Item | Size |
|---|---|
| `index.html` | 15.7 KB |
| `css/style.css` | 13.1 KB |
| `js/main.js` | 8.5 KB |
| 3 font files (self-hosted WOFF2, preloaded for the two most important) | about 52 KB |
| **Total first load** | **about 90 KB, with no third-party requests** |

- Fonts are self-hosted with `font-display: swap`, so text shows immediately and there is no layout wait on an external font service
- Scripts load with `defer`
- SEO: descriptive `<title>` and meta description, canonical URL, Open Graph tags, JSON-LD `Person` data, `robots.txt` and `sitemap.xml`

These are not Lighthouse scores. Run Lighthouse in Chrome DevTools against your deployed URL to get those for yourself.

## Project structure

```
personal-portfolio-website/
├── index.html            All page content lives here
├── css/style.css         Design tokens, layout, light/dark themes
├── js/main.js            Theme, nav, scroll-spy, Trie demo, contact form
├── assets/
│   ├── Shitanshu_Padhi_Resume.pdf
│   ├── favicon.svg
│   └── fonts/            Self-hosted WOFF2 fonts and their licences
├── screenshots/
├── tests/e2e_test.py     Browser tests (Playwright)
├── robots.txt
├── sitemap.xml
└── LICENSE
```

## Run locally

No install is needed. Either open `index.html` in a browser, or serve the folder:

```bash
git clone https://github.com/rockshitanshu/personal-portfolio-website.git
cd personal-portfolio-website
python3 -m http.server 8000
# open http://localhost:8000
```

## Run the tests

The tests drive a real Chromium browser and check the Trie demo, theme toggle and persistence, the mobile menu, scroll-spy, form validation, the resume download, internal links, horizontal overflow at five screen widths (320 to 1440 px), and that the console has no errors.

```bash
pip install playwright
playwright install chromium
python3 -m http.server 8765 &
python3 tests/e2e_test.py
```

## Deploy with GitHub Pages

1. Push the repository to GitHub.
2. Go to **Settings, then Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*, choose `main` and `/ (root)`, then save.
4. After a minute the site is available at `https://<your-username>.github.io/personal-portfolio-website/`.

## Customising

All personal content is in `index.html`. Update these when your details change:

- Your name, links, email and phone (search for `padhi02shitanshu` and `rockshitanshu`)
- The project links in the Projects section. The Autocomplete Engine link currently points to the GitHub profile, so replace it with the repository URL
- The `canonical`, `og:url`, `sitemap.xml` and `robots.txt` URLs, which assume the GitHub Pages address above
- `assets/Shitanshu_Padhi_Resume.pdf`, plus the two places that link to it

Theme colours are CSS variables at the top of `css/style.css`.

## Tech stack

HTML5, CSS3 (custom properties, grid, flexbox), vanilla JavaScript (ES5-compatible, no dependencies), Playwright for testing.

## Licence

Code is released under the [MIT Licence](LICENSE). The fonts (Bricolage Grotesque and Source Sans 3) are under the SIL Open Font Licence; their licence files are in `assets/fonts/`. Personal content, including the resume, remains the property of its owner.
