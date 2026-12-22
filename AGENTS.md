# RAGEOMATICS site guide

## Deployment and protected files

- GitHub Pages serves this directory directly. Keep semantic HTML, CSS, JavaScript modules, JSON, fonts and SVGs ready to serve without a package manager, build step or server code.
- Preserve CNAME exactly as checked in for www.rageomatics.me. Preserve original files and case-sensitive paths under images/, including images/logo.png. Put lightweight derivatives under assets/previews/.
- Serve the repository root with Live Server. Opening a file directly from disk prevents normal module loading and JSON fetches. No local dependencies are required.

## Page structure

- Pair every Arabic route at / with the same path under /en/. Use lang="ar" dir="rtl" and lang="en" dir="ltr" respectively. Keep navigation, controls, accessibility labels and data entries localized together. Use logical CSS properties. Keep coordinates, numbers with trailing plus signs and technical identifiers in isolated LTR runs.
- Each page loads assets/css/tokens.css followed by assets/css/main.css and assets/js/site.js as a module. Adjust the relative prefix for the page depth. Provide one main element with id="content". The module inserts the skip link, navigation, drawer, footer and WhatsApp link. Keep them out of the individual pages.
- site.js derives the deployment root from its module URL. Language switching preserves the route, search parameters and fragment. New navigation items belong in the shared links array. Use the existing t(Arabic, English) helper for controls.
- The two index pages own the localized hero, impact strip and section headings. Keep hero, services and portfolio anchors stable. The module uses the terrain, pillars, filters, grid, stack and profiles IDs to mount interactive content. The project index reuses grid with a search input named by id="q". The blog index uses posts. The contact form uses name="service".
- The data-ads flag preserves the existing advertising integration on the production domain. Contact submissions use FormSubmit. Keep payment identifiers and contact destinations intact during layout changes.

## Design system

- tokens.css owns the local font faces, colors, hairline border and radius. Keep font licenses alongside the WOFF2 files. Use Cairo and Tajawal for Arabic, Space Grotesk and Inter for English. Tabular figures are inherited from the body.
- Use #070B14 for the canvas, #0F172A for sections, #131C31 for cards and a 1px rgba(148,163,184,0.14) border. Text uses #F8FAFC and #94A3B8. Reserve #F59E0B and #D97706 for primary actions and hover, and #06B6D4 for technical details. Avoid text shadows.
- main.css is mobile first. Grids expand at 680px and the desktop navigation and split hero start at 1000px. Reuse container, block, band, card-grid, card and btn. Respect reduced motion and visible keyboard focus. Keep buttons and dialogs keyboard accessible.

## Data and illustrations

- data/services.json uses unique slug and icon fields with ar and en objects containing title and description. Icons use the SVG path dictionary in site.js. The slug passes through contact.html?service= and selects the matching localized field value.
- data/projects.json uses slug, category, image and the same localized objects. Categories are civil, gis, water and survey. Paths are relative to the repository root. Optional contextImage adds a supporting image. An optional comparison object contains before and after image paths with identical framing. Use plain text in trusted JSON fields rendered in templates.
- data/posts.json pairs localized titles, excerpts, tags and URLs. Post links resolve from the corresponding blog directory.
- assets/js/terrain.js layers a road and grid over assets/terrain.svg. Cursor coordinates are illustrative WGS84 positions in UTM zone 38N. The display is a demonstration without a live survey feed. Keep illustrative project images and road comparison diagrams identified as examples. Verify any replacement drawings, dates, metrics and project outcomes with the owner.

## Preview checklist

1. Open / and /en/ over HTTP. Check desktop and mobile layouts, the drawer, keyboard focus and Escape, the fixed WhatsApp link, counters and all three terrain layers.
2. Follow each service to the prefilled contact form. Switch languages and check the query and anchors. Avoid sending test messages or payments.
3. Check eight projects, category filters, project search, modal dismissal and the road upgrade comparison with pointer and keyboard.
4. Visit paired about, contact, projects, store, payment, blog and article routes. Check the browser console and network panel for errors and missing assets. Confirm that git diff -- CNAME images is empty.
