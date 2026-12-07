# DualLens Google and Bing SEO report

The public baseline was checked with HTTP requests on 6 December 2026. The supporting-page release notes were updated on 7 December 2026. Redesign findings refer to the locally built release candidate.

## Baseline

- The production homepage responded with HTTP 200 and an HTML content type. Its HTML contained a homepage canonical, Open Graph metadata, a WebApplication graph, AdSense and a static introductory paragraph. The fixed boot overlay could cover the fallback while it waited for JavaScript.
- The live sitemap listed only the homepage. Live robots.txt included Cloudflare-managed rules in addition to the repository’s permissive public rules and sitemap reference. The managed rules advertise search access and apply separate restrictions to specified AI agents and training crawlers.
- The tracked public directory and the live homepage HTML showed no Google or Bing verification file or verification meta tag. Ownership status, DNS verification, account configuration and current indexing were outside the available dashboards.
- No keyword-volume dataset was available. The homepage covers related movie, plot, and thematic search intents in one useful discovery page. About and How it works have distinct purposes.

## Build output and crawl checks

| URL | Candidate HTML | Robots and sitemap |
| --- | --- | --- |
| `/` | Discovery form, popular movies, explanatory content, FAQ and navigation | Indexable, canonical homepage, in sitemap |
| `/about` | Project purpose, repository and TMDB attribution | Indexable, self-canonical, in sitemap |
| `/how-it-works` | Input and ranking flow, strict filters, scores and limitations | Indexable, self-canonical, in sitemap |
| `/privacy` | Search data, browser storage, Gemini, advertising and ad choices | Indexable, self-canonical, in sitemap |
| `/terms` | Discovery scope, permitted use, catalog information and third-party materials | Indexable, self-canonical, in sitemap |
| `/movie/<id>` | Client-loaded movie details, preserving existing path and fragment links | Noindex, excluded from sitemap |
| Unknown URL | Dedicated not-found page | Noindex and HTTP 404 in local preview, excluded from sitemap |

- The Vite release build renders the same React components it hydrates. It writes five canonical documents, a noindex movie entry, a noindex 404 document, and a sitemap containing the five canonical pages. No-JavaScript browser tests found a visible H1 and canonical on each public page. Search state and plot descriptions remain outside route URLs and generated HTML.
- Each canonical document has its own title, description, canonical, Open Graph title, description and URL, and Twitter card title and description. The site name, original branded preview image, and favicon assets are shared. The homepage contains a parsed WebSite and WebApplication graph with supported facts. No review, rating, search box or rich-result claim is encoded. [Google structured data introduction](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
- Path variants normalize to slashless public paths and the homepage remains `/`. `404.html` enables the Cloudflare Pages missing-page behavior. `_redirects` maps existing movie paths to the noindex movie document and redirects trailing-slash variants. Local HTTP and browser checks covered valid paths, variants, unknown paths and both legacy fragment formats. [Cloudflare serving rules](https://developers.cloudflare.com/pages/configuration/serving-pages/) · [Cloudflare redirects](https://developers.cloudflare.com/pages/configuration/redirects/)
- The production host remains indexable. Cloudflare Pages supplies the preview-host `X-Robots-Tag`, and `_headers` adds noindex on the configured project’s default `pages.dev` host. The production alias and its actual response headers require edge verification after an approved deployment. [Cloudflare custom headers](https://developers.cloudflare.com/pages/configuration/headers/)
- The build includes the existing robots.txt, ads.txt and favicon and logo files. The existing asynchronous AdSense tag remains present. Sitemap entries were checked against the route table, with no fabricated `lastmod` dates. [Google JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics) · [Google sitemap guidance](https://developers.google.com/search/docs/crawling-indexing/sitemaps/overview) · [Bing Webmaster Guidelines](https://www.bing.com/webmasters/help/webmaster-guidelines-30fba23a)

## Homepage lab performance

Lighthouse 13.7.0 and installed Chrome profiled localhost production builds with third-party ad, font and poster requests excluded for both runs. Mobile used Lighthouse’s default simulated profile. Desktop used a 1440×900 viewport with the same desktop profile for both builds. These are single lab runs.

| Profile | Performance before → after | LCP before → after | CLS before → after | TBT before → after | Transfer before → after |
| --- | --- | --- | --- | --- | --- |
| Mobile | 75 → 100 | 15.25 s → 1.52 s | 0 → 0.00027 | 41 ms → 78 ms | 4,396,523 B → 266,898 B |
| Desktop | 85 → 100 | 2.73 s → 0.43 s | 0.00039 → 0.00019 | 5 ms → 0 ms | 4,396,523 B → 282,276 B |

SEO, accessibility and best practices scored 100 on both homepage profiles. The redesign replaced about 3.14 MB of emitted scenery JPEGs with a 38,190-byte desktop hero or a 22,812-byte mobile crop, and removed the boot overlay. CSS shrank from 38.06 kB to 21.74 kB. Initial JavaScript stayed near 323 kB and gained roughly 2.3 kB gzip. Movie details load as a separate 6.41 kB chunk. Poster sizes are reserved and images use lazy loading. Field LCP, INP and CLS were unavailable. TBT is the lab metric reported here. [Core Web Vitals](https://web.dev/articles/vitals)

## Policy content and provider settings

| Item | Status |
| --- | --- |
| Contact and effective date | Both policies link to the DualLens project team on GitHub and display the supplied public contact email and effective date of November 22, 2026. About links to the project and license. |
| Gemini explanations | Privacy describes the automatic request and the fields sent. The production billing tier remains unverified. Before releasing explanations, confirm the tier and how production availability meets Google's region and age restrictions. The application code has no age or geography checks for explanations. [Gemini API terms](https://ai.google.dev/gemini-api/terms) |
| AdSense and consent | The owner reports that AdSense is in review and ad serving is pending, with personalization configured. Before personalized ads are served, confirm consent coverage and the way visitors reopen their choices wherever required. [AdSense consent requirements](https://support.google.com/adsense/answer/13554116?hl=en) |
| Logs | Privacy describes API access log fields and size-based rotation using up to three 10 MB files per API and proxy container. Any extra provider log settings are outside the checked-in configuration. |
| Catalog attribution | About credits TMDB data and poster delivery and additional data sourced through Kaggle. The owner chose to keep the Kaggle credit at the platform level. [TMDB attribution and licensing guidance](https://developer.themoviedb.org/docs/faq) |

## Release and monitoring

1. Verify production Gemini eligibility before offering explanations and AdSense consent settings before personalized ads are served. Keep the Privacy disclosures aligned with changes to those services.
2. After explicit deployment approval, verify HTTP status, content type, robots directives, canonical, verification artifacts if configured, icons, social image and ads.txt on the production hostname. Repeat public route, legacy movie, unknown path and preview checks at the Cloudflare edge.
3. In Google Search Console, confirm domain ownership, inspect the live and indexed versions of the homepage and new public URLs, review the selected canonical and rendered HTML, and refresh the sitemap or request indexing selectively when approved. [Google SEO Starter Guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
4. In Bing Webmaster Tools, confirm ownership, inspect the live and indexed URLs, validate the sitemap, and check crawl and indexing reports. [Bing URL Inspection](https://www.bing.com/webmasters/help/url-inspection-55a30305) · [Bing Sitemaps](https://www.bing.com/webmasters/help/Sitemaps-3b5cf6ed)
5. IndexNow can be added to a future approved release once the owner has chosen an endpoint and hosted its validation key. Host the UTF-8 key file on the verified hostname, send changed canonical URLs after a successful production release, and deduplicate repeated submissions. There is no key or submission automation in this branch. Review URLs and availability locally before a first approved send. [IndexNow protocol](https://www.indexnow.org/documentation)
6. Compare equivalent date ranges for indexed coverage, query and page impressions, clicks, CTR and position. Track real-user Core Web Vitals separately from these lab measurements.

The branch has had no production deployment, DNS change, or Google, Bing or IndexNow submission.
