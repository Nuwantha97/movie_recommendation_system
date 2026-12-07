import { REPOSITORY } from "../routes";

export function DiscoveryGuide({ onNavigate }) {
  return (
    <section className="discovery-guide" aria-labelledby="guide-title">
      <h2 id="guide-title">How DualLens recommendations work</h2>
      <div className="signal-grid">
        <article className="signal-card plot">
          <span className="signal-mark" aria-hidden="true">◈</span>
          <h3>Plot similarity</h3>
          <p>Describe a story or pick a favorite film. DualLens compares the meaning of plot descriptions to find related stories.</p>
        </article>
        <article className="signal-card tag">
          <span className="signal-mark" aria-hidden="true">#</span>
          <h3>Thematic tags</h3>
          <p>Find connections through genres, keywords, cast, and directors. Choose the tags you want to carry into your next pick.</p>
        </article>
      </div>
      <a className="text-link" href="/how-it-works" onClick={onNavigate}>Explore the recommendation engine <span aria-hidden="true">→</span></a>
      <h2>Frequently asked questions</h2>
      <details><summary>Can I find movies by plot alone?</summary><p>Yes. Enter a plot description of at least 30 characters. You can also start with a favorite movie or a tag.</p></details>
      <details><summary>How do I narrow the results?</summary><p>Open Filters and choose original languages, genres, or release dates. Multiple genres or languages match any selected value within that filter.</p></details>
      <details><summary>What does the match score mean?</summary><p>It combines the available plot and tag similarities for your search. Higher scores indicate a closer match on those signals.</p></details>
    </section>
  );
}

function About({ onNavigate }) {
  return (
    <>
      <h1>About DualLens</h1>
      <p className="page-lead">A movie discovery tool for the nights when you know the kind of film you want, but haven’t found the title yet.</p>
      <h2>Two ways to find a connection</h2>
      <p>Favorite movies can share a story premise, a director, a genre, or a few specific themes. DualLens compares plot descriptions and thematic tags so you can choose which connections matter to you.</p>
      <a className="text-link" href="/how-it-works" onClick={onNavigate}>How recommendations work →</a>
      <h2>Project and data credits</h2>
      <p>View the project source, documentation, and contributors in the <a href={REPOSITORY}>DualLens GitHub repository</a>.</p>
      <p>The movie catalog combines TMDB data with other movie datasets sourced through Kaggle. Movie posters are served by <a href="https://www.themoviedb.org">The Movie Database (TMDB)</a>. DualLens is not endorsed or certified by TMDB.</p>
    </>
  );
}

function Method({ onNavigate }) {
  return (
    <>
      <h1>How DualLens works</h1>
      <p className="page-lead">Start with favorite movies, a plot description, thematic tags, or a combination of the three.</p>
      <ol className="method-flow" aria-label="Recommendation flow">
        <li>Choose movies, describe a plot, or add tags.</li>
        <li>Build the available plot and thematic tag signals.</li>
        <li>Apply language, genre, and release date filters to eligible candidates.</li>
        <li>Rank the candidates by weighted similarity.</li>
      </ol>
      <h2>Plot and tag similarity</h2>
      <p>The plot signal compares vector representations of catalog synopses and your description or selected movies. The tag signal compares catalog features such as cast, directors, genres, and keywords. A tag-only search uses the tag signal.</p>
      <h2>Filters and signal balance</h2>
      <p>Within each filter, multiple genres or languages match any selected value. Different filter groups must all match. Date boundaries are inclusive, and a date filter excludes movies without a known release date. The signal balance controls how much each available similarity contributes to ranking.</p>
      <h2>Understanding the results</h2>
      <p>The score measures similarity on a scale from 0 to 1. Catalog gaps can leave a component score unavailable. The score cannot predict whether you’ll enjoy a film. When available, generated explanations summarize the matches and can contain errors.</p>
      <a className="text-link" href="/" onClick={onNavigate}>Start discovering movies →</a>
    </>
  );
}

function Privacy() {
  return (
    <>
      <h1>Privacy policy</h1>
      <p className="policy-note">Draft for owner review.</p>
      <h2>Discovery requests</h2>
      <p>DualLens sends movie and tag lookups and your selected movies, plot description, tags, filters, and signal weights to its API. Please avoid including personal or sensitive information in a plot description. The API maintains a bounded in-memory ranking and explanation cache with a 15-minute sliding expiration.</p>
      <h2>Storage in your browser</h2>
      <p>DualLens stores your theme preference locally and uses session storage for recent recommendations, their search configuration, and movie details. Session storage allows these results to survive a refresh within the same tab. You can remove stored site data through your browser.</p>
      <h2>Service providers and advertising</h2>
      <p>Your browser requests movie posters from TMDB’s image service. When DualLens requests an explanation, it sends information such as selected titles, synopsis excerpts, overlapping tags, similarity scores, and any supplied plot description to Google Gemini. DualLens also loads Google AdSense. Google may use cookies or similar technologies depending on the applicable settings and consent.</p>
      <p>See <a href="https://policies.google.com/technologies/partner-sites">how Google uses information from partner sites</a> and the <a href="https://www.themoviedb.org/privacy-policy">TMDB privacy policy</a>.</p>
      <h2>Items for owner review</h2>
      <p>Confirm the responsible operator, privacy contact and rights process, infrastructure and service-provider logging and retention, visitor regions, and the advertising consent configuration before publication.</p>
    </>
  );
}

function Terms() {
  return (
    <>
      <h1>Terms of use</h1>
      <p className="policy-note">Draft for owner review.</p>
      <h2>Using DualLens</h2>
      <p>DualLens helps you discover movies and view catalog information. Movie availability depends on your region and the services you use. DualLens does not offer movie playback.</p>
      <h2>Recommendations and catalog information</h2>
      <p>Catalog details can be incomplete. Similarity scores describe a relationship between movies and your search. Generated explanations can contain errors. Check a film’s details or availability with the relevant provider.</p>
      <h2>Third-party materials</h2>
      <p>Catalog data from TMDB and datasets sourced through Kaggle may be subject to their respective providers’ terms and rights. Movie posters are served by <a href="https://www.themoviedb.org">TMDB</a>. The project repository provides information about the source code and its license.</p>
      <h2>Items for owner review</h2>
      <p>Confirm the responsible operator, contact details, and applicable terms before publication.</p>
    </>
  );
}

export default function PublicPage({ path, onNavigate }) {
  const Content = { "/about": About, "/how-it-works": Method, "/privacy": Privacy, "/terms": Terms }[path];
  return (
    <main id="main-content" tabIndex={-1} className="wrap public-page route-enter">
      <article>
        {Content ? <Content onNavigate={onNavigate} /> : (
          <>
            <h1>Page not found</h1>
            <p>The page may have moved or the address may have changed.</p>
            <a className="button primary" href="/" onClick={onNavigate}>Back to Discover</a>
          </>
        )}
      </article>
    </main>
  );
}
