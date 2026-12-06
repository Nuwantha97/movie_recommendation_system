import { languageName } from "../constants";
import { TOP_N } from "../query";
import { movieId } from "../useDiscovery";
import MoviePoster from "./MoviePoster";
import ScoreBar from "./ScoreBar";
import Pagination from "./Pagination";

function MovieCard({ item, rank, index, explaining, onSelect }) {
  const overlap = (item.overlapping_tags ?? []).map((tag) => typeof tag === "string" ? tag : tag?.name).filter(Boolean);
  const movie = item.movie ?? item;
  const id = movieId(item);
  const title = movie.title || "Untitled movie";
  const year = movie.release_date?.slice(0, 4) || movie.release_year || item.release_year || movie.year;
  const genre = movie.genres?.[0];

  return (
    <li className="movie-card" style={{ "--reveal-delay": `${Math.min(index * 35, 280)}ms` }}>
      <div className="result-poster">
        <MoviePoster path={movie.poster_path ?? item.poster_path} title={title} size="w342" />
        <span className="rank" aria-label={`Rank ${rank}`}>{rank}</span>
      </div>
      <div className="card-body">
        <h3>{id ? (
          <a href={`/movie/${encodeURIComponent(id)}`} onClick={(event) => onSelect(event, id)}>{title}</a>
        ) : title}</h3>
        {(year || genre) && <p className="movie-meta">{[year, genre].filter(Boolean).join(" · ")}</p>}
        {Number.isFinite(item.final_score) && <p className="combined-score"><strong>{item.final_score.toFixed(2)}</strong> Combined score</p>}
        <div className="scores">
          <ScoreBar label="Plot" value={item.plot_score} kind="plot" />
          <ScoreBar label="Tags" value={item.tag_score} kind="tag" />
        </div>
        {item.explanation ? (
          <details className="card-disclosure"><summary>Why this movie?</summary><p>{item.explanation}</p></details>
        ) : explaining ? <div className="sk sk-line" aria-hidden="true" /> : null}
        {overlap.length > 0 && <details className="card-disclosure"><summary>Shared tags ({overlap.length})</summary><p>{overlap.join(", ")}</p></details>}
      </div>
    </li>
  );
}

function SessionSummary({ body, query }) {
  if (!body) return null;
  const tags = (body.tags ?? []).map((tag) => tag.name);
  const filters = [
    ...(body.original_language ?? []).map(languageName),
    ...(body.genres ?? []),
    body.date_from && `From ${body.date_from}`,
    body.date_to && `Through ${body.date_to}`,
  ].filter(Boolean);
  const tagPercent = Math.round(body.tag_weight * 100);
  const anchors = query?.movies.map((movie) => movie.title);
  return (
    <div className="session-summary">
      {!!anchors?.length && <p><strong>Starting movies</strong> {anchors.join(", ")}</p>}
      {body.plot_text && <p><strong>Plot</strong> {body.plot_text.length > 140 ? `${body.plot_text.slice(0, 137)}…` : body.plot_text}</p>}
      {!!tags.length && <p><strong>Tags</strong> {tags.join(", ")}</p>}
      {!!filters.length && <p><strong>Filters</strong> {filters.join(" · ")}</p>}
      <p><strong>Signal balance</strong> <span className="plot-text">{100 - tagPercent}% Plot</span> <span className="tag-text">{tagPercent}% Tags</span></p>
    </div>
  );
}

function Skeleton() {
  return (
    <ul className="result-grid" aria-hidden="true">
      {Array.from({ length: 4 }, (_, index) => (
        <li key={index} className="movie-card">
          <div className="sk sk-poster" /><div className="card-body"><div className="sk sk-line" /><div className="sk sk-line" /></div>
        </li>
      ))}
    </ul>
  );
}

export default function Results({ state, sectionRef, onEdit, onRetry, onClearResults, onClearStrictFilters, onSelectMovie, onPageChange }) {
  const { status, page, pages, total, body, submittedQuery, pageLoading, pageError } = state;
  if (status === "idle") return null;
  const waiting = status === "loading" || pageLoading;
  const strict = body?.original_language?.length || body?.genres?.length || body?.date_from || body?.date_to;

  return (
    <section ref={sectionRef} className="results" tabIndex={-1} aria-labelledby="results-title">
      <div className="results-header">
        <h2 id="results-title">{status === "done" && total > 0 ? `${total} recommendations` : "Recommendations"}</h2>
        <div className="button-row">
          <button type="button" className="secondary" onClick={onEdit}>Edit search</button>
          <button type="button" className="text-button" onClick={onClearResults}>{status === "loading" ? "Cancel search" : "Clear results"}</button>
        </div>
      </div>
      <SessionSummary body={body} query={submittedQuery} />
      {state.warnings?.map((warning) => <p key={warning} className="notice">{warning}</p>)}
      <p className={waiting ? "loading-label" : "sr-only"} role="status">
        {status === "loading" ? <><span className="lens-loader" aria-hidden="true" />Discovering your next movie…</>
          : pageLoading ? "Loading recommendations…" : status === "done" && !pageError ? `${total} recommendations. ${total ? `Page ${page} of ${Math.ceil(total / TOP_N)}.` : ""}` : ""}
      </p>
      {waiting ? <Skeleton /> : null}
      {status === "error" || pageError ? (
        <div className="notice error-box" role="alert">
          <h3>{pageError ? "Could not load this page" : "Could not get recommendations"}</h3>
          <p>{pageError || state.error}</p>
          <button type="button" className="secondary" onClick={pageError ? () => onPageChange(page) : onRetry}>Try again</button>
        </div>
      ) : null}
      {status === "done" && !total && (
        <div className="notice">
          <h3>No movies match</h3>
          <p>{strict ? "Try a wider date range or remove a language or genre." : "Try a different movie, plot description, or tag."}</p>
          {strict ? <button type="button" className="secondary" onClick={onClearStrictFilters}>Clear strict filters</button> : null}
        </div>
      )}
      {status === "done" && total > 0 && (
        <>
          {!waiting && !pageError && <ul key={page} className="result-grid">
            {(pages[page] ?? []).map((item, index) => (
              <MovieCard key={movieId(item) ?? index} item={item} index={index} rank={(page - 1) * TOP_N + index + 1}
                explaining={state.explaining[page]} onSelect={onSelectMovie} />
            ))}
          </ul>}
          <Pagination page={page} totalPages={Math.ceil(total / TOP_N)} onChange={onPageChange} disabled={pageLoading} />
        </>
      )}
    </section>
  );
}
