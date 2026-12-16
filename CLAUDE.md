# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Personal portfolio site (React 19 + Vite, plain JS/CSS, no router, no tests). Deployed on Vercel at https://vidit-01.vercel.app.

## Commands

- `npm run dev` — Vite dev server
- `npm run build` — `vite build` then `scripts/copy-spa-routes.mjs`
- `npm run lint` — ESLint (flat config in `eslint.config.js`)
- `npm run preview` — serve the built `dist/`

There is no test suite.

## Architecture and gotchas

- **Routing is manual.** `App` in `src/App.jsx` reads `window.location.pathname`: `/brainrot` lazy-loads `src/Brainrot.jsx`, `/projects` renders the projects archive, everything else is the main portfolio.
- **Adding a route needs two changes:** the pathname check in `App.jsx` and the `routes` array in `scripts/copy-spa-routes.mjs`, which copies `dist/index.html` into `dist/<route>/index.html` so static hosting serves deep links. Also add the URL to `public/sitemap.xml`.
- **Content lives in `src/App.jsx`** as top-level arrays (`navItems`, `publications`, `extracurriculars`, `achievements`, `projects`, `contactRows`). Edit those arrays to update site content; the components below them only render.
- **Styling:** design tokens (colors, fonts, `--sidebar-width`) are CSS variables on `:root` in `src/index.css`; page styles are in `src/App.css`, and the brainrot page has its own `src/Brainrot.css`. Use the existing tokens and serif/sans/mono variables so typography stays consistent.
- **SEO metadata** (canonical, Open Graph, favicons) is hand-written in `index.html`, with `public/robots.txt`, `public/sitemap.xml` and `public/site.webmanifest`. Keep the domain consistent across them if it changes.
- `scripts/knockout-brainrot.py` is a one-off Pillow script that strips white backgrounds from brainrot images. It hardcodes an absolute path to an old checkout location, so update `root` before running it.
- `ref/` holds design reference mockups (HTML/PNG), and `data/` holds personal documents (cold-mail guides, PDFs). Neither is part of the build.
- `.gitignore` ignores all root dotfiles/dirs (`/.*`), plus `/output` and `/github-readme-summaries`.
