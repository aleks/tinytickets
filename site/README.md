# Static documentation website

This is a standalone TinyTickets documentation site, not the embedded application.
It never connects to the app or its database. It uses Node 22.13+ standard-library
tooling, with no package installation, CDN, analytics or web fonts.

## Build and preview

```sh
npm --prefix site run build
npm --prefix site run preview
# http://127.0.0.1:4173
```

`npm --prefix site run dev` builds then previews. Set `PORT=4180` for another
loopback preview port. This does not start, stop, restart or proxy the app on :8080.

The builder reads the authored Markdown under `docs/`, `CONTRIBUTING.md` and this
README. Edit those sources or `content.mjs`,
not generated HTML. The deliberately restricted Markdown renderer supports the
syntax used by these documents and escapes raw HTML. Shared layout is in `build.mjs`;
styles are in `assets/style.css`. Images come from `screenshots/` and the favicon
from `web/public/paper-trail.svg`.

`site/dist` is ignored. The builder only replaces an output with its own regular
generated-output marker and rejects symlink/unknown outputs. Navigation/assets use
relative paths so the same build works at a domain root or a project subpath.

## Authoring

Use the same file names and sections across TinyApps. Edit the local guides in
`docs/`. The HTTP API and MCP pages select `## HTTP API`, `## MCP` and
`## Safe agent use` from `docs/reference.md`. Keep those headings stable.
Use short sentences, active voice and exact API names. Start with a read-only
example. Explain write conflicts and recovery before destructive procedures.

`app.mjs` holds product settings, including the expected MCP tool count. Update
that count when the tool list changes. Keep the builder, renderer, navigation, CSS
and preview server portable. Each checkout must work without sibling repositories.
Use `npm --prefix web ci` and `npm --prefix web exec -- playwright install chromium`
before the browser checks. Set `SITE_SCREENSHOTS` to save visual review captures.

## Verify

```sh
npm --prefix site run check
npm --prefix site run test:browser
```

Node checks validate links/anchors, assets, tool/contract documentation, source
Markdown links, deterministic output, ownership guards, skill catalog and preview
behavior. Browser checks use the frontend's Playwright installation: run
`npm --prefix web ci` and install Chromium first. They cover every page at root
and `/tinytickets/`, light/dark mode, desktop and 320/390-pixel widths, keyboard navigation,
image loading and horizontal overflow. They run isolated static servers only.
Both commands are part of `make check` and CI.

## Screenshots

Keep the reviewed fictional images and their manifest together in `screenshots/`.
The supplementary illustrated tours live in `illustrated.mjs`.

## Publish only static output

The existing [GitHub Pages site](https://aleks.github.io/tinytickets/) is the default
canonical URL. Use `SITE_URL=https://example.com/docs/` for another host. Keep
relative paths intact. Publish only `site/dist/` without an SPA fallback.

The Publish documentation workflow checks the site and uploads only the generated
output. With GitHub Actions selected in Settings → Pages, matching pushes to
`main` and manual runs on `main` can deploy. Other branches cannot deploy.
Only the deploy job receives Pages and OIDC write permissions.

## Agent downloads

The build includes raw documentation under `assets/docs/`, `llms.txt`,
downloadable skills and a versioned OpenCode-compatible `skills/index.json` catalog.
Nothing installs itself. See the setup guide before configuring a client. Installing
a skill does not grant or restrict database access.
