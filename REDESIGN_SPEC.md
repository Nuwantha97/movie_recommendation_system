# DualLens — Complete Frontend Redesign Specification

**Status:** Proposed implementation brief  
**Production:** https://duallens-movies.app/  
**Repository:** https://github.com/dilminidasunika/movie_recommendation_system  
**Suggested branch:** `feature/ui-redesign`  
**Audience:** Codex / frontend developers

## 1. Objective

Transform DualLens from a configuration-heavy movie recommendation dashboard into a polished, cinematic, responsive movie discovery engine. Preserve its dual-signal recommendation functionality while improving usability, accessibility, performance, Google and Bing search visibility, and maintainability.

Brand concept: **Two signals. Infinite stories.**

DualLens is a discovery tool, not a streaming platform. Do not introduce playback features or imply that movies can be streamed on the site.

### Mandatory working rules

- Inspect the existing repository, documentation, dependencies, API client, routes, styles, assets, deployment workflows and SEO files before changing code.
- Check the current branch and working tree. Preserve unrelated user changes. Create a dedicated feature branch from the agreed base when safe; do not overwrite existing branches.
- Produce a short audit and implementation plan first, then implement in manageable phases. Document discrepancies between this specification and the code.
- Preserve all existing recommendation capabilities, API contracts, validation, error handling and ranking behavior. Do not change the recommendation algorithm merely to match a visual concept.
- Prefer the current React + Vite frontend and existing backend. Do not migrate frameworks or add major dependencies without a documented need and approval.
- Do not merge, publish, deploy, modify production DNS, submit URLs to search engines or change cloud configuration without explicit approval.
- Do not expose secrets, credentials, private keys or verification credentials unnecessarily. Never commit new secrets.
- Treat suggested copy, sample movies, animations and scores as design references, not actual backend results.

## 2. Current state and known constraints

Known project context: React + Vite frontend; FastAPI backend; PostgreSQL movie metadata; ChromaDB plot and tag collections; Cloudflare Pages frontend project `movie-recommendation-system`. Verify actual repository configuration before relying on these details.

The supplied screenshots show a duplicated movie/plot form in the desktop sidebar and main area, long visible filter controls, translucent cards over competing imagery, unused sidebar space, and apparent mobile header overlap / excessive blank space. These are visual observations, not a diagnosis of the underlying CSS. Investigate sticky positioning, viewport height, overflow, responsive breakpoints and stacking contexts.

Previously reported Google Search Console property: `sc-domain:duallens-movies.app`. Sitemap: `https://duallens-movies.app/sitemap.xml`. Homepage has previously been reported indexed but difficult to find with ordinary queries. Recheck current status if authorized; do not assume historical status is current. Preserve existing Google/Bing verification mechanisms, favicon, ads.txt and AdSense integration if present.

## 3. Design system

Use a cinematic × futuristic × minimalist visual style. Dark is the proposed initial default, with a complete light theme and persisted user preference. Respect system preference where appropriate. Retain recognizable DualLens branding; do not replace the existing logo unless necessary and approved.

| Token | Dark | Light |
|---|---|---|
| Page background | `#09090F` | `#F8FAFC` |
| Surface | `#15151F` | `#FFFFFF` |
| Elevated surface | `#22222E` | `#F1F5F9` |
| Primary text | `#F4F4F5` | `#0F172A` |
| Secondary text | `#A1A1B5` | `#475569` |
| Plot signal | `#A78BFA` | `#7C3AED` |
| Tags signal | `#67E8F9` | `#0891B2` |
| Primary button | `#7C3AED` | `#7C3AED` |
| Border | `#30303C` | `#CBD5E1` |

- Use semantic CSS variables, not repeated hard-coded theme colors. Verify actual text and interaction contrast (WCAG AA); adjust tokens if needed.
- Heading font: Space Grotesk; body: Inter; fall back to system fonts. Avoid unnecessary font downloads; use licensed, optimized assets.
- Cards: 12–16px radius; inputs/buttons: 8–10px; consistent spacing scale (4, 8, 12, 16, 24, 32, 48px).
- Poster aspect ratio: 2:3; hero backdrop: wide cinematic crop. Reserve image dimensions and provide fallbacks.
- Use purple for plot, cyan for tags consistently. Never rely on color alone to convey meaning.
- Use restrained shadows, gradients and glass effects. Avoid low-contrast text over photos and extensive background imagery behind forms.
- Prefer existing styling tools; Tailwind CSS and Lucide React are suggested only if compatible. Motion (`motion/react`) plus CSS is the preferred animation approach; avoid adding GSAP or 3D libraries for basic effects.

## 4. Information architecture and routing

Keep a single React application with independently addressable pages; do not create one enormous page containing all legal text. Use existing routing or React Router if appropriate.

| Path | Purpose | Scope |
|---|---|---|
| `/` | Discovery, search configuration and results | Required |
| `/about` | Project purpose, dual-signal engine, attribution | Required |
| `/privacy` | Accurate privacy policy | Required; owner review |
| `/terms` | Accurate terms of use | Required; owner review |
| `/how-it-works` | Detailed recommendation explanation | If distinct from About |
| `/contact` | Verified feedback/contact channel | If available |
| `/find-movies-by-plot` | Useful plot discovery landing page | Optional after SEO audit |
| `/find-similar-movies` | Useful anchor-based discovery landing page | Optional after SEO audit |

Do not create duplicate keyword-targeted pages. Consolidate overlapping content if necessary. Preserve existing URLs and redirects. Search results can remain an in-page state; avoid indexing arbitrary filter combinations, private data or thin results URLs. Browser back/forward should work for route navigation and meaningful discovery state where practical.

Shared header: logo + DualLens, Discover, About, theme toggle; optionally How It Works and verified GitHub link. On mobile use compact navigation/menu. Shared footer: About, How It Works (if built), Privacy, Terms, Contact (if available), GitHub, Sponsor (if existing), TMDB attribution and any required disclaimers. Use actual links, not inert labels; ensure direct route loads work.

## 5. Desktop discovery experience

Proposed layout for wide screens (approximately 1200px+):

```text
┌─────────────────────────────────────────────────────────────────────┐
│ DualLens       Discover  About  How it works        GitHub  Theme  │
├─────────────────────────────────────────────────────────────────────┤
│ Cinematic hero: Two signals. Infinite stories.                      │
│ Discover Similar Movies You'll Love                                │
│ Short descriptive introduction                                     │
├───────────────────────────────────────────────┬─────────────────────┤
│ Create your discovery                         │ Fine-tune discovery │
│ Movie autocomplete + selected anchor chips    │ People / keywords   │
│ Optional plot textarea + character count      │ Strict filters      │
│ Compact plot inspiration suggestions          │ Languages / genres  │
│ Clear all     Filters       Discover movies →  │ Date range          │
│                                               │ Signal balance      │
│ Popular anchor movies (poster row/grid)       │ Reset filters       │
├───────────────────────────────────────────────┴─────────────────────┤
│ How it works / FAQ (concise, crawlable, useful content)              │
├─────────────────────────────────────────────────────────────────────┤
│ Footer: About | Privacy | Terms | GitHub | Sponsor | TMDB          │
└─────────────────────────────────────────────────────────────────────┘
```

- Center content in a sensible max-width container (e.g. 1440px); avoid excessive blank regions on ultrawide screens.
- Main column flexible; advanced configuration approximately 320–380px when open. Use a collapsible right-side panel, not a duplicated left-side form. Default panel visibility should be tested; prioritize simple discovery for first-time visitors.
- When collapsed, main column expands. Filter button shows active count or a concise summary. Keep configuration state when collapsed.
- Use a compact hero, not a full-screen splash blocking access to search. Ensure essential search controls are visible early in the viewport.
- Popular anchors: preserve current data/source; example movies include Inception, Interstellar, The Dark Knight, The Matrix, Fight Club and Pulp Fiction. Selecting a poster toggles it in the shared anchor state; show clear selected status.
- Keep only one primary discovery action and one source of truth for every search field. Do not duplicate independent forms.

## 6. Search configuration preservation

| Existing option | New location | Behavior to preserve |
|---|---|---|
| Movies you like | Main search | Up to 10 anchors; autocomplete by title/year; add/remove |
| Plot description | Main search | Optional; up to 1000 characters; minimum 30 when provided (verify actual validation) |
| Plot suggestions | Main search | Click to populate usable plot descriptions |
| Popular anchors | Below form | Toggle shared selected movies |
| People, keywords and more | Advanced panel | Up to 20 tags; preserve supported tag types and ranking semantics |
| Original languages | Advanced panel | Up to 10; strict filter; preserve autocomplete |
| Genres | Advanced panel | Strict filter; preserve all supported genres and AND/OR semantics |
| Release date from/to | Advanced panel | Strict date filtering; validate range; retain handling of missing release dates |
| Signal balance | Advanced panel | Plot vs. tags weighting; preserve backend scale and inactive states |
| Clear all | Search header | Restore existing initial state; avoid accidental partial reset |
| Reset filters | Advanced panel | Reset advanced fields only, clearly distinguish from Clear all |
| Find movies | Main CTA | Retain original eligibility, loading and validation rules |

Genres shown in the current UI: Action, Adventure, Animation, Comedy, Crime, Documentary, Drama, Family, TV Movie, Fantasy, History, Horror, Music, Mystery, Romance, Science Fiction, Thriller, War, Western. Verify source data; do not hardcode inconsistent identifiers.

Ranking signals are distinct from strict filters. People/keywords influence ranking; language, genre and release date restrict results as currently implemented. Preserve tag-only searches if supported. Do not require a movie anchor when the backend accepts a valid tag-only or plot-only query. Preserve inactive plot signal behavior (e.g. tags-only search). Confirm exact behavior and API payload in code before implementation.

Autocomplete should be keyboard-accessible, debounced as appropriate, handle loading/no results/errors, avoid stale responses, and preserve selected IDs rather than relying on titles. Respect limits, prevent duplicates, and show actionable validation messages. Do not silently truncate or reinterpret inputs. Preserve API-side validation.

## 7. Mobile and tablet experience

- Breakpoints are illustrative: mobile below 768px; tablet 768–1199px; desktop 1200px+. Adjust based on content, not device names alone.
- Mobile header, compact hero, main search form, Filters button, primary CTA, popular anchors, concise explanatory content and footer.
- Advanced filters open in an accessible bottom sheet (or full-screen dialog on very small screens); independently scrollable content, fixed action footer, safe-area padding, close/reset/apply controls.
- Filter sheet must support keyboard focus trapping, Escape, backdrop dismissal where appropriate, focus restoration, body scroll lock and screen reader labeling. Prevent keyboard/viewport overlap. No nested competing scroll areas.
- Decide whether sheet uses draft/apply state or immediate changes; keep behavior consistent and clearly labeled. Cancel must not unexpectedly commit draft edits.
- Use two-column poster grid on normal phones, one if needed for narrow screens; 3–4 tablet; 4–6 desktop depending on available width. Keep posters readable.
- On tablet use drawer/collapsible panel; no fixed desktop sidebar forced onto narrow screens.
- Fix observed header overlap, large empty region, clipped form and scrolling issues. Test portrait/landscape, 320px through ultrawide widths and browser zoom.
- Keep touch targets comfortably sized (prefer 44px), avoid hover-only actions, and respect device safe areas.

## 8. Recommendation results and movie details

Transition within discovery page from configuration to results without a full document reload. Keep current search state available for edits, and allow return to the configuration view.

- Show a concise session summary: chosen anchors, plot summary where appropriate, active filters and effective signal weights. Do not expose user input in indexed URLs by default.
- Results header: actual result count if available, edit search, grid/list view only if useful, and existing sorting/pagination behavior.
- Movie card: real poster, title, year, metadata available from API, selected state and real match score if supported. Preserve existing actions and links.
- Details: side panel on desktop, accessible dialog or full-screen sheet on mobile; show available overview and metadata. Handle missing posters/metadata gracefully.
- Plot/tag score bars and combined scores must be based on real backend fields. Verify score range, normalization and meaning before formatting as percentages. Do not imply probability, confidence or explainability unsupported by the algorithm.
- A “Why this movie?” explanation is optional and must use real matched tags or verified backend evidence. Do not invent reasons. If backend does not provide necessary data, defer the feature and document the gap.
- Provide meaningful empty states, retryable errors, loading skeletons and cancellation/stale-response handling. Never fabricate recommendations or progress percentages.
- Optional future feature: Movie Universe graph showing real similarity relations; pan/zoom, select node, accessible alternative list. Use React Force Graph only after assessing actual relation data and performance. Nodes settle after initial reveal; no permanent forced orbit. Do not fake edges or infer ranking relationships without evidence.
- Watchlist, history and comparison features are future scope unless already supported; do not add dead navigation or unnecessary authentication.

## 9. Animation specification

Animation should support interaction feedback, hierarchy and brand identity, not distract from searching. Prefer transform and opacity; avoid animating expensive layout properties across large grids. Use reduced-motion alternatives and never make interaction wait for decorative animation.

| Interaction | Motion | Suggested timing |
|---|---|---|
| Initial hero | Subtle violet/cyan ambient gradient or lens rings | 4–8s ambient cycle; optional |
| Brand/logo reveal | Two lens shapes converge; once per initial visit if used | 400–800ms |
| Route/content transition | Fade + 8–12px translation | 180–250ms |
| Search focus | Border glow/focus feedback | 150–200ms |
| Anchor selection | Poster highlight; chip enters/exits | 150–250ms |
| Movie hover | Lift 4–6px; slight image zoom; optional glow | 200–300ms |
| Genre/tag selection | Border/fill transition | 120–180ms |
| Desktop filters | Slide/fade; smooth layout adjustment | 200–300ms |
| Mobile sheet | Slide up/down and backdrop fade | 250–350ms |
| Signal slider | Color bar and numeric values update smoothly | 120–200ms |
| Search loading | Two rotating lens rings (purple/cyan) | 1.5–3s loop until actual completion |
| Skeletons | Subtle shimmer | ~1.5s loop |
| Results reveal | Staggered fade/translate; cap total delay | 30–60ms per visible card; cap ~300ms |
| Result ranking changes | Layout transition if stable keys | 200–300ms |
| Score bars | Animate from previous value to real score | 300–500ms |
| Details open | Optional shared poster transition | 250–400ms |
| Theme change | Controlled color transition | 150–250ms |

Loader copy: “Discovering your next movie” or “Matching plots and tags.” Only expose precise pipeline stages if real backend telemetry exists. Do not impose artificial delay.

Use `prefers-reduced-motion` and Motion's reduced-motion facilities. Disable decorative loops/parallax for reduced-motion users and consider pausing offscreen or background-tab animations. No autoplay video, heavy particle systems or continuous card movement by default. Use CSS for simple glows and Motion for mounting/layout transitions. Test on low-power mobile and integrated graphics.

## 10. Supporting pages

### About / How it works

Explain what DualLens does, how to choose anchors or describe a plot, the semantic plot signal, thematic tag signal, strict filters, signal weighting, ranking and limitations. Use an accessible visual flow diagram:

```text
Favorite movies / plot / tags
           ↓
   Plot signal + Tag signal
           ↓
 Existing weighted ranking engine
           ↓
 Filtered, ranked recommendations
```

Verify actual processing order and algorithm before describing technical details. Explain that similarity scores are not guarantees of enjoyment. Include accurate project credits, existing repository link and required data provider attribution. Avoid unsupported claims about model accuracy or dataset size.

### Privacy and Terms

Draft from actual application behavior, data flows, cookies/storage, logging, analytics, advertising, external services, retention and contact information. Audit frontend/backend and deployment before drafting. Include applicable TMDB, Google/Gemini and advertising disclosures only as relevant and verified. Do not claim that data is never collected or stored without evidence. Do not invent company details, addresses, legal jurisdiction, age limits, retention periods or consent mechanisms. Mark unresolved items for owner review; do not publish unapproved legal text. Verify applicable privacy/consent requirements for actual visitor regions and integrations before release. Preserve access to policy pages without sign-in or modal-only navigation.

## 11. Google and Bing SEO

SEO is a mandatory acceptance criterion. This section defines implementation requirements, not a guarantee of rankings. Audit existing SEO and preserve working verification before changing it. Consult current official documentation during implementation.

### 11.1 Search intent and copy

Proposed keyword clusters (not validated by keyword-volume research):

- Primary: find similar movies; movie recommendations; movie recommendation engine.
- Plot intent: find movies by plot; movie finder by story description; movies with similar plots.
- Anchor intent: movies like my favorite movie; find movies similar to a movie.
- Secondary: movie recommendations by genre, keywords, cast or director; content-based movie recommendations.
- Brand: DualLens movie recommendations. Use “AI movie recommendations” only if the actual technology and page content justify it.

Suggested homepage title: `DualLens – Find Similar Movies & Movie Recommendations`.

Suggested H1: `Discover Similar Movies You'll Love`.

Suggested meta description: `Find similar movies with DualLens. Discover films by your favorite movies, plot descriptions, genres and keywords using a dual-signal recommendation engine.`

Suggested H2s: Find Movies by Plot, Genre and Keywords; How DualLens Recommendations Work; Frequently Asked Questions. Use natural, helpful copy and visible FAQs only where there are genuine questions. Avoid keyword stuffing, hidden text, doorway pages, repetitive auto-generated landing pages and obsolete meta keywords optimization. Do not promise Google/Bing will use exact snippets or titles.

### 11.2 Rendering and architecture

Retain React + Vite and evaluate build-time prerendering/static HTML generation for `/`, `/about`, `/privacy`, `/terms` and other approved public routes. Prefer a compatible, maintainable solution with route-specific HTML and interactive React behavior. Do not adopt a deprecated plugin or introduce server infrastructure unnecessarily. If prerendering is impractical, document alternatives, crawler rendering evidence and tradeoffs before recommending migration.

Ensure meaningful visible HTML content, navigation links, page title, description, canonical and relevant structured data are available in production HTML where feasible, not only after clicking controls. Test hydration/client navigation, refresh/direct URL access and no-JS public informational content. Keep search functionality client-side. Do not prerender user-specific results.

### 11.3 Metadata and structured data

- Unique meaningful title, description, canonical URL and relevant Open Graph/social metadata per indexable public route.
- Canonicals use production HTTPS origin and chosen trailing-slash convention. Prevent duplicate variants and incorrect homepage canonicals on subpages.
- Provide consistent site name, appropriate favicon (square, crawlable, supported size/format), brand logo and social preview image. Preserve existing valid assets; verify final HTML and URLs.
- Use appropriate JSON-LD (`WebSite`, `WebApplication`/`SoftwareApplication`, `Organization` or `Person` if accurately applicable; `BreadcrumbList` only when meaningful). Use only verified facts; do not invent reviews, ratings, prices, organization identity or rich-result eligibility. Avoid unsupported search-box/rich-result claims.
- Semantic headings, descriptive internal anchor text, proper landmarks and useful image alt text. Use actual anchor links for navigation, not onclick-only elements.

### 11.4 Crawling, indexing and deployment

- Generate a valid `sitemap.xml` containing only canonical, indexable, successful public URLs. Use truthful lastmod dates if provided. Do not list search results, verification files, assets or nonexistent routes.
- Verify `robots.txt` permits crawling important public pages/assets and references the production sitemap. Do not use robots.txt as a privacy/security mechanism or as a substitute for noindex.
- Preserve Google Search Console domain verification, Bing Webmaster Tools verification mechanisms (existing XML/text/meta/DNS as applicable), `ads.txt`, and required AdSense tags. Inspect actual filenames and content; never rename or display verification files as UI routes.
- Ensure Cloudflare Pages serves static files and prerendered routes correctly. Audit SPA fallback, redirects and 404 behavior; unknown URLs should return real 404 where feasible, not indexable soft-404 homepages. Preserve existing valid URL variants via appropriate redirects.
- Keep production indexable and staging/preview environments protected or noindexed as appropriate; do not accidentally ship a global noindex. Check HTTP status, canonical, robots directives, content type and response body.
- Evaluate Bing IndexNow for changed canonical public URLs after successful approved production deployments. Follow current key-hosting and endpoint requirements, avoid unnecessary repeated submissions, and test without submitting production URLs until approved. IndexNow is not a Google submission mechanism and does not guarantee indexing.
- Preserve Cloudflare Pages project/domain and existing CI/CD settings unless a reviewed change is necessary.

### 11.5 Manual post-release checklist (owner approval required)

- Google Search Console: verify ownership, inspect homepage and new routes, submit/refresh sitemap as appropriate, inspect rendered HTML and canonical, request indexing selectively when appropriate.
- Bing Webmaster Tools: verify ownership, inspect URLs, submit sitemap, check crawling/indexing and IndexNow status if enabled.
- Track impressions, clicks, CTR, average position and indexing by query/page over time. Compare equivalent date ranges. Do not rely solely on `site:` queries or treat indexing as ranking success.
- Validate privacy/terms and AdSense requirements before production release.

Official references to consult (verify current requirements):
- https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics
- https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview
- https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data
- https://www.bing.com/webmasters/
- https://www.indexnow.org/
- https://web.dev/articles/vitals

## 12. Performance, accessibility and monetization

Core Web Vitals goals at the 75th percentile of real-user visits, when field data is available: LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1. These are goals, not measured results. Lighthouse lab tests are proxies; report lab and field data separately and do not claim Lighthouse directly measures field INP.

- Optimize hero assets (responsive WebP/AVIF where appropriate); prioritize actual LCP image, lazy-load below-fold posters, provide explicit dimensions, use efficient font loading and caching.
- Code-split expensive optional features and avoid large initial animation/graph bundles. Measure before/after build size and runtime behavior.
- Keep autocomplete responsive and prevent duplicate requests; preserve backend rate limits and error handling.
- WCAG 2.2 AA target: contrast, semantic labels, visible focus, keyboard operations, dialog accessibility, reduced motion, appropriate live region announcements for results/errors, no hover-only functionality.
- Preserve current AdSense implementation and ads.txt. Do not add fake ad units, solicit ad clicks or introduce intrusive interstitials. Reserve dimensions for approved ad placements to prevent layout shifts. Verify actual consent requirements and monetization configuration; do not enable new ads without approval.
- Preserve existing security controls, sanitize untrusted display data, and do not weaken backend validation or CORS.

## 13. Suggested component organization

Adapt to the actual repo instead of forcing unnecessary restructuring.

```text
frontend/
  src/
    components/
      layout/          # Header, Footer, AppLayout, ThemeToggle
      discovery/       # Hero, SearchForm, AnchorPicker, PlotInput, PopularAnchors
      filters/         # AdvancedFilters, FilterDrawer, FilterSheet, SignalBalance
      results/         # ResultsGrid, MovieCard, MovieDetails, SessionSummary
      feedback/        # DualLensLoader, Skeleton, EmptyState, ErrorState
      seo/             # route metadata utilities (if needed)
    pages/             # Discover, About, Privacy, Terms, optional pages
    hooks/             # discovery state, autocomplete, theme, API interactions
    styles/            # tokens, theme, motion and responsive rules
    api/               # retain/adapt existing API client
  public/              # preserve verification files, favicon, robots, sitemap, ads.txt
```

Use a shared discovery state with typed/validated data where existing stack supports it. Keep search state and API payload mapping independent of visual components. Prefer small reusable components over a giant App file. Use existing tooling/package manager and lockfile. Do not migrate JavaScript to TypeScript as a prerequisite unless justified and approved.

## 14. Implementation phases

1. **Audit and baseline:** inspect code, routes, search inputs, API payloads, score semantics, deployment, SEO assets, existing tests, current build and screenshots. Identify risks and baseline performance. Record current feature inventory and exact behavior.
2. **Foundation:** tokens, theme, responsive app shell, shared header/footer, routing, accessible components.
3. **Discovery:** consolidate duplicate inputs; implement desktop panel, mobile bottom sheet, popular anchors, validation and shared state. Verify request parity with original UI.
4. **Results:** responsive cards, session summary, details, loading/error/empty states; preserve all existing features.
5. **Motion:** implement essential feedback, loader, transitions, reduced motion; measure performance and remove problematic effects.
6. **Public pages and SEO:** accurate supporting content, metadata, prerendering assessment/implementation, sitemap, robots, verification preservation, structured data, production routing tests. Draft legal content for review.
7. **Validation:** functional, responsive, accessibility, build, SEO and performance regression checks; document outcomes and blockers.
8. **Optional later:** real-data Movie Universe, explainability, comparison/history/watchlist if approved and supported. Do not block initial release on these features.

## 15. Acceptance criteria and test matrix

| Area | Required checks |
|---|---|
| Search | Anchor-only, plot-only, tag-only where supported, combined searches, invalid input, selection limits, duplicate prevention |
| Filters | Languages, genres, date boundaries, missing dates, inactive signal state, slider extremes, reset and clear behavior |
| API parity | Compare actual old/new payloads and results against same inputs; no semantic ranking changes |
| Async states | Slow responses, network errors, cancellation/stale requests, empty results, missing image/metadata |
| Responsive | 320, 375, 390, 768, 1024, 1280, 1440, 1920px; portrait/landscape; zoom; no horizontal overflow or header overlap |
| Navigation | Direct route loads, refresh, back/forward, footer links, real 404 handling |
| Accessibility | Keyboard autocomplete, focus order, dialog focus management, contrast, labels, reduced motion, touch controls |
| SEO | Production HTML metadata, canonicals, sitemap/robots, JSON-LD validity, verified asset routes, no accidental noindex, public content rendering |
| Performance | Production build, bundle comparison, mobile/desktop Lighthouse, no avoidable layout shift or blocking intro |
| Monetization | Existing AdSense and ads.txt preserved; no unintended ad changes |
| Release | No secrets, no unrelated changes, no unapproved deployment/merge/search submissions |

Run existing tests, lint and production build using actual package scripts. Add targeted tests using the existing framework where possible; use browser automation for critical flows if available. Use real API or clearly labeled mocks; report which was tested. Capture before/after desktop and mobile screenshots. If credentials, backend access, browser tooling or production access are unavailable, state exactly what was not tested. Never invent test results.

## 16. Required deliverables

- Working frontend redesign on the dedicated branch, with current recommendation functionality intact.
- `REDESIGN_SPEC.md` retained as the design reference (update only with documented decisions).
- `IMPLEMENTATION_PLAN.md` — audit, phased plan, decisions, risks, changed components and scope boundaries.
- `SEO_REPORT.md` — baseline findings, actual changes, route/metadata/crawl checks, performance results, unverified items and manual Google/Bing actions.
- `TEST_REPORT.md` — executed commands, actual pass/fail results, screenshots where available, browser/device coverage, regressions and remaining blockers.
- Clear final summary including changed files, dependency changes, known limitations and local run/build instructions. Keep deployment and merging pending owner approval.

## 17. Codex kickoff prompt

> Read `REDESIGN_SPEC.md` completely and use it as the source of truth for the DualLens redesign. Inspect the repository first and reconcile all proposed requirements with the existing implementation. Prepare an audit and implementation plan, then implement the required phases on a dedicated feature branch without disturbing unrelated work. Preserve every supported search configuration, validation rule, API contract and recommendation behavior. Build the responsive cinematic design, dark/light themes, accessible advanced filters, animation system, results experience, supporting pages and Google/Bing SEO improvements. Test actual functionality, production build, responsiveness, accessibility and crawler-visible output. Document results and gaps in the required reports. Do not invent data, publish legal claims without review, deploy, merge, modify DNS or submit production URLs without my explicit approval. Optional features requiring new backend capabilities should be proposed separately.

## 18. Scope notes

This specification consolidates the design discussion and supplied screenshots. It is not a repository audit, a live SEO audit, a legal review or a tested implementation. Proposed layout, color tokens, route names, motion timings and branch name are design defaults to be verified against the existing project. Current search engine status, exact API capabilities and deployment behavior must be checked during implementation. Prioritize the required discovery experience and SEO foundations over optional features.
