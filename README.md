# MCSheng's Profile

My personal homepage, handwritten blog, and standalone Moments feed, built with HTML + CSS + JavaScript plus small static build scripts, deployed via Cloudflare Workers Static Assets, and connected to a custom domain.

- 🌐 Live Site (Recommended): https://mcsheng.dpdns.org
- 📝 Moments: https://mcsheng.dpdns.org/moments/
- ☁ Workers URL: https://ownweb.mcsheng.workers.dev
- 🐱 GitHub Pages URL: https://mcsheng-1.github.io/OwnWeb
- 📦 Repository: https://github.com/MCSheng-1/OwnWeb

## Design

The visual framework is adapted from [lailai.one](https://github.com/lailai0916/lailai0916.github.io) under the MIT License. It uses a quiet, centered bento grid, a frosted navigation bar, color-coded shortcut cards, and a shared light/dark card language.

Only the design framework was reused. All profile content, the `cppGame` project, links, copy, and MCSheng's own Gravatar avatar are this site's own. Attribution and full third-party license texts are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) and `LICENSES/`.

The avatar is stored locally from the Gravatar associated with `a1226_16@qq.com`.

## Features

- Light / dark appearance, following the system by default and saving an explicit choice
- English / Simplified Chinese toggle with saved preference
- Responsive bento home, typewriter identity line, and live UTC+08:00 clock
- Card-linked About and Works sections below the home screen, with profiles grouped under Where to Find Me
- Local blog with 23 Markdown posts, rendered to static HTML at build time
- Paginated blog list with at most 10 posts per page and lailai.one-style numbered controls
- Standalone Moments timeline at `/moments/`, separate from the blog, with 15-entry batches and button or scroll loading
- KaTeX math with both display and inline formulas, pre-rendered into accessible HTML and MathML
- Traffic-light code windows, a copy button, and Atom One Light / One Dark Pro syntax themes
- Self-hosted Inter font, Gravatar avatar, and local SVG icon sprite, with no external image requests
- Keyboard-friendly navigation, reduced-motion support, and a skip link

## Blog

All 23 source Markdown files are copied unchanged into `blog/posts/`. The generated pages are `blog/index.html`, additional list pages under `blog/page/` (at most 10 posts per page), and one `blog/<id>.html` page per post.

The builder uses remark/rehype, KaTeX, rehype-pretty-code, and Shiki. It is a local development step only: the deployed site is plain static HTML and does not need Node.js at runtime.

```powershell
npm ci
npm run blog:build
```

Edit or add Markdown in `blog/posts/` (the filename must end in a unique numeric `.id.md` suffix), then run the builder. The build fails if KaTeX cannot parse a formula or if a code block is not accounted for.

## Moments

The standalone Moments page lives in `moments/` and is served at <https://mcsheng.dpdns.org/moments/>. It is not part of the blog list, blog pagination, or post pages. The card and top navigation link to it from the rest of the site.

Edit [`moments/data.json`](moments/data.json), then run:

```powershell
npm run moments:build
```

The builder writes [`moments/index.html`](moments/index.html). Entries are sorted newest first by their ISO 8601 date. The first 15 entries are shown immediately; when more exist, the **Load more** button and scrolling near the end reveal additional batches. The shipped data file contains one welcome entry as an editable placeholder.

The data file is a JSON array:

```json
[
  {
    "date": "2027-01-03T20:00:00+08:00",
    "content": "A short update.\n\nSecond paragraph.",
    "images": [
      { "src": "assets/img/example.png", "alt": "Description", "width": 1200, "height": 800 }
    ],
    "post": { "title": "Post title", "href": "blog/23952470.html" },
    "location": "Guangzhou",
    "event": "Event name",
    "share": {
      "url": "https://example.com/article",
      "title": "Link title",
      "description": "Optional summary"
    }
  }
]
```

- `date` is required and must include a time and a UTC offset or `Z`, for example `2027-01-03T20:00:00+08:00`. Dates display in the visitor's local time zone.
- `content` is optional; line breaks are preserved as written, and the other fields are optional additions.
- `images` accepts local site-relative paths or `http(s)` URLs. `width` and `height` must be positive integers when either is provided; `alt` is recommended.
- `post` links to a related blog post. `share` renders an external link card and requires an absolute `http(s)` URL.
- `location` and `event` render as a compact context row.
- At least one of `content`, `images`, `post`, `location`, `event`, or `share` is required for each entry.
- Local image and post paths are relative to the site root, not to the `moments/` directory (for example `assets/img/photo.png` or `blog/23952470.html`).

Run both generators after changing shared templates or site-wide navigation:

```powershell
npm run build
```

This runs `blog:build` and then `moments:build`. The shared head, header, and footer live in [`scripts/site-chrome.mjs`](scripts/site-chrome.mjs).

## Project layout

- `index.html` — semantic single-page homepage
- `assets/css/site.css` — page styles, responsive layout, and theme overrides
- `assets/css/blog.css` — blog index, article typography, math, and code-window styles
- `assets/css/moments.css` — standalone Moments timeline styles
- `assets/js/site.js` — shared language/appearance controls plus homepage, Moments date/count, and copy-button interactions
- `assets/js/moments.js` — Moments batch loading with a button and `IntersectionObserver`
- `assets/vendor/laikit/theme.css` — MIT-licensed theme tokens from `@lailai0916/ui`
- `assets/vendor/katex/` — KaTeX stylesheet and local fonts
- `assets/fonts/`, `assets/icons.svg`, `assets/img/` — local fonts, icons, and the Gravatar avatar
- `blog/posts/` — original Markdown sources; `blog/*.html` and `blog/page/*.html` — generated blog pages
- `moments/data.json` — editable Moments source; `moments/index.html` — generated page
- `scripts/build-blog.mjs` — static blog generator
- `scripts/build-moments.mjs` — static Moments generator
- `scripts/site-chrome.mjs` — shared head, navigation, and footer markup
- `package.json`, `package-lock.json` — pinned build dependencies
- `THIRD_PARTY_NOTICES.md`, `LICENSES/` — attribution and license texts
- `wrangler.jsonc` — Cloudflare Workers static asset configuration

## Deployment

No build step is required at deployment time. Commit the generated files under `blog/` and `moments/index.html` (plus the Moments stylesheet and scripts); Cloudflare Workers serves the repository root as static assets and automatically redeploys when the GitHub repository is updated.
