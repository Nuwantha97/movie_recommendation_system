# DualLens redesign implementation plan

## Baseline audit

- Base is `main` at `81ea8bb`. The supplied specification was an untracked workspace file. Work is on `feature/ui-redesign`.
- React 19 and Vite 8 drive one document. The idle view mounts both `QueryPanel` and `HeroExplore`, which duplicate movie and plot inputs and the submit action. Popular movies and plot presets live in the second component. The original CSS layers a sticky header over a sticky, viewport-limited panel with its own overflow, plus a fixed application backdrop. The redesign keeps the search and header in document flow and gives the modal sheet its own scroll area.
- The existing API supports movie IDs (10), typed tags (20), original languages (10), any-of genres (6), inclusive dates, and plot text with normalized whitespace and a 30–1000 character validation range. A movie, valid plot or tag can start a search. A tag-only search sends a weight of 1. The frontend requests 20 at a time and the backend returns its ordered ranking and total for pagination. Date filters exclude movies without release dates. The request builder and API client are the compatibility boundary.
- Existing results cache in tab session storage, preserve pagination, show backend warnings, and fetch optional Gemini explanations per page. Movie details support direct path and fragment links, fetching full catalog metadata and adding the movie back as an anchor. The scores are weighted, clipped cosine similarities with nullable component scores.
- The baseline HTML has homepage canonical/social metadata, WebApplication JSON-LD, AdSense, favicon assets and one sitemap entry. Its fixed boot overlay can obscure the no-JavaScript fallback. The tracked repo has no verification file or verification meta tag. Domain/DNS verification and publisher dashboard settings require owner access. Cloudflare Pages publishes `frontend/dist` through the existing main-only production workflow.
- Baseline lint and production build passed. Vite reported 322.25 kB JS (102.19 kB gzip), 38.06 kB CSS (8.26 kB gzip), and 3.14 MB of emitted scenery JPEGs. The original build was retained locally for comparison.

## Phases

1. Audit, preserve the specification and baseline artifacts, and capture the original desktop and mobile experience.
2. Establish theme tokens, accessible shell, route handling and shared controls.
3. Consolidate search into one controlled form, preserve presets and catalog anchors, and present the same advanced controls in a desktop panel or mobile dialog.
4. Preserve the ranking lifecycle, explanations, pagination and detail links. Add a session summary and accessible detail presentation with usable loading, error and empty states.
5. Add CSS motion for interaction feedback, loading and results, with a reduced-motion mode.
6. Render public pages at build time, generate route metadata and sitemap, handle Cloudflare paths and 404s, and draft policies for owner review.
7. Run compatibility, browser, accessibility, production build and crawl checks. Record screenshots, measurements and release-only checks in the reports.

## Decisions and scope

- Retain React and Vite and use native browser navigation, dialog and animation primitives. Keep the recommendation API and backend infrastructure intact.
- Start with filters closed. Advanced fields update the shared query immediately. On mobile, Done returns to the form and Escape restores focus. Reset advanced fields independently of Clear all.
- Keep About and How it works distinct. Render Privacy and Terms as directly accessible pages that list the project team, public contact email, and effective date. Optional acquisition pages and a separate contact route depend on a distinct content or verified channel need.
- Production publishing, merges, cloud settings and search-engine submissions require owner approval. Real backend/data parity, consent configuration and indexing checks depend on the corresponding environments or access.

## Implemented components and decisions

- `App.jsx`, `useDiscovery.js` and `routes.js` provide navigation, history, session restoration, cancellation and retry. The existing API client, request builder, backend ranking and release workflow were retained. The results use the request’s effective signal weights, show nullable scores as unavailable, and preserve explanations when the API provides them.
- `SiteLayout`, `Modal`, `QueryPanel`, `Results`, `MovieDetail` and the stylesheet provide the responsive interface. Dark is the first-visit default, the explicit theme choice persists, and the browser’s reduced-motion preference applies across the app. Details load on demand. Clear all resets the search fields. Clear results dismisses the result set, and Reset filters clears only advanced settings.
- `PublicPages`, the prerender entry, the Vite build script and the static Pages rules emit the discovery and supporting routes, metadata, robots and sitemap behavior, the movie link shell and the dedicated 404.
- The hero was generated with built-in imagegen and encoded as `frontend/public/images/hero.webp` and `frontend/public/images/hero-mobile.webp`. Licensed Inter and Space Grotesk variable Latin fonts are self-hosted with their OFL files.
- Optional graph, account features, keyword landing pages and a separate contact page were omitted. The existing project and sponsor links remain available. The repository supplied no distinct verified contact destination for a dedicated route.

See the [testing report](TEST_REPORT.md) for coverage and blockers, and the [SEO report](SEO_REPORT.md) for the local release candidate and owner release checks.

### Hero image prompt

> Generate one wide 3:2 cinematic photoreal image for the DualLens movie discovery website hero, no text. A monumental translucent circular cinema lens ring stands upright over a still dark ocean, emitting violet light on its left edge and cool cyan on its right, casting a subtle reflection. A faint second concentric lens ring is visible in the mist. Atmospheric mountain silhouettes, fine natural film grain and subtle low fog, near-black midnight-blue grade, restrained premium sci-fi cinematography. The ring is entirely in the rightmost half, centered about 75% across, with the left half almost black clean negative space for overlaying large white text. No people, no stars as distracting dots, no captions, no logos or watermarks.
