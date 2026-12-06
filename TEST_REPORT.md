# DualLens redesign testing report

Validation ran on Windows with Node 24.22.1, Vite 8.3.3, Chrome 158.0.8127.108, Playwright Core 1.65.2, axe-core 4.14.1, Lighthouse 13.7.0, and portable Python 3.12.10. The baseline was built from `81ea8bb`.

## Executed checks

| Command or check | Result |
| --- | --- |
| `npm.cmd run lint --prefix frontend` | Baseline and redesign passed. |
| `npm.cmd run build --prefix frontend` | Both builds passed. The redesign emitted seven static HTML documents and a sitemap. |
| `npm.cmd test --prefix frontend` | Four tests passed. They cover query payloads and bounds, routes, and crawler-facing build artifacts. |
| `node node_modules/redesign-browser.mjs --captures --parity` | Passed desktop and mobile captures, four HTTP request comparisons, and four displayed order comparisons. |
| `node node_modules/redesign-browser.mjs --parity --smoke --axe` | Passed four parity cases, five interaction groups and ten accessibility scans on the final build. No uncaught page or hydration errors occurred. |
| `node node_modules/redesign-more.mjs` | Passed tag and language limits and reset, and 200% zoom-equivalent reflow. Captured the light desktop filter panel. |
| `node node_modules/redesign-lighthouse.mjs` | Completed four lab audits covering baseline and redesign, mobile and desktop. See the [SEO report](SEO_REPORT.md#homepage-lab-performance) for metrics and conditions. |
| `python -m unittest discover -s deploy/aws -v` | 11 passed with portable Python. |
| `python -m unittest -v tests.test_fusion_float64 tests.test_fusion_positive_only tests.test_genre_limit tests.test_selection_limits tests.test_explanation_pages tests.test_plot_suppressed_guard tests.test_parallel_ann` | 15 passed from `backend` with portable Python and test-only environment values. |

The browser and Lighthouse harnesses ran from `frontend` with temporary tools and fixtures in its ignored `node_modules`. The Node tests are in the branch and run after the production build. The runtime dependency list and lockfile match the baseline.

## Functional coverage

| Area | Result and coverage |
| --- | --- |
| Search and request parity | In Chrome, intercepted the actual old and new POST bodies and compared them for anchor-only, plot-only, tag-only, and combined searches. All four matched. Both builds displayed the same result order for every replay. The anchor response was recorded from the live public API. The other replayed browser results were fixtures. |
| Live API | The public catalog returned Inception (2010) for a title/year search. Two matching anchor recommendation requests returned 100 total and the same first-page 20 IDs and plot, tag, and combined scores. Additional real plot-only, tag-only and strict-filter requests returned 100, 28 and 100 results respectively. All 20 scores in the tag-only first page had a null plot component. All 20 release dates in the filtered first page were present and within the bounds. |
| Eligibility and limits | Browser checks covered keyboard selection, duplicate prevention, the 10-anchor, 20-tag, 10-language and 6-genre limits, invalid and oversized plot text, and an enabled preset search. Node tests covered 29, 30, 1000 and 1001 character boundaries, filter-only ineligibility and each numeric selection limit. |
| Filter behavior | Verified selected genre and language payloads, invalid and equal date bounds, inactive plot controls, 0 and 1 weights, advanced reset retaining the plot, and clearing the query. Exact missing-date exclusion and inclusive predicates were also checked in the unchanged backend source. |
| Async and results | Mocked delayed and stale autocomplete, failure, empty and duplicate suggestions, and confirmed keyboard operation. Mocked slow search and cancellation, network-style failure with retry, empty results, poster and metadata gaps, pagination error with retry, HTTP 410 recovery with the same request body, and explanation arrival. Checked detail opening, closing, focus restoration, refresh, browser history, and find-similar seeding. |
| Responsive | Chrome viewports at 320, 375, 390, 768, 1024, 1280, 1440 and 1920 CSS pixels, an 844×390 landscape viewport, and a 720 CSS-pixel 2× reflow equivalent. The harness checked no page overflow or header overlap, no filter surface overflow, and the right desktop panel or independently scrolling mobile sheet. |
| Accessibility | Dark/light switching and reload persistence, reduced-motion CSS, autocomplete keyboard input, dialog initial focus, Tab containment, Escape, backdrop dismissal, return focus, and scroll lock passed. Axe reported zero WCAG A/AA violations in ten audited states covering both discovery themes, an open autocomplete, mobile filters, results, movie detail, and all four supporting pages. This is automated and keyboard coverage. |
| Routing and SEO | Verified client navigation, back/forward, direct path loads, refresh and no-JavaScript content. Known slash/HTML variants redirected, both legacy movie fragment variants opened details, and unknown pages, missing assets and invalid nested movie paths returned HTTP 404 in local preview. Tests verified sitemap membership, canonicals, metadata, JSON-LD parsing, index directives, visible headings and the existing ads.txt. |
| Monetization and release | The AdSense tag and ads.txt were preserved. Browser and Lighthouse runs controlled third-party calls. The ad delivery, consent and live edge checks depend on the owner’s release environment. |

## Screenshots

Captures use the two local production builds. The six catalog posters were fetched from their existing TMDB URLs and replayed in both builds. Other third-party calls were blocked for reproducible captures. Mobile is 390×844 and desktop is 1440×1000, with the light desktop filter capture at 1440×900.

| View | Before | After |
| --- | --- | --- |
| Desktop discovery | [Before](docs/redesign/before-desktop.jpg) | [After](docs/redesign/after-desktop.jpg) |
| Mobile discovery | [Before](docs/redesign/before-mobile.jpg) | [After](docs/redesign/after-mobile.jpg) |
| Filter surfaces | | [Desktop light](docs/redesign/after-desktop-light-filters.jpg) · [Mobile dark](docs/redesign/after-mobile-filters.jpg) |

## Remaining verification

- The bundled backend virtual environment pointed to a missing Python installation. The portable runtime restored the selected unit and deployment checks. The full catalog integration suite requires a local PostgreSQL test catalog and its model/Chroma setup. No local PostgreSQL listener was available.
- The published API was used for ordinary catalog and recommendation requests. Explanation generation and failure/retry scenarios were exercised through browser fixtures. Physical devices, Safari and Firefox, a dedicated screen reader, and real-user performance telemetry were unavailable for this run.
- Google Search Console ownership/indexing, Bing Webmaster Tools, consent and live release edge checks require owner access or an approved release. Cloudflare routing was checked against official Pages rules and the local HTTP preview. The optional Wrangler emulator did not become available because its dependency installation stalled. Privacy and terms remain owner-review drafts.
