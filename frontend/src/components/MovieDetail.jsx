import { useEffect, useState } from "react";
import { getMovie, isAbort } from "../api";
import { languageName } from "../constants";
import MoviePoster from "./MoviePoster";
import ScoreBar from "./ScoreBar";

function array(value) {
  return Array.isArray(value) ? value : [];
}

function formatDate(value) {
  const date = new Date(value + "T00:00:00Z");
  return Number.isNaN(date.valueOf()) ? value : new Intl.DateTimeFormat("en", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  }).format(date);
}

export default function MovieDetail({ movieId, initialMovie, onSeedMovie, seedDisabled }) {
  const [response, setResponse] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getMovie(movieId, signal).then((movie) => {
      if (!signal.aborted) setResponse({ movie });
    }).catch((error) => {
      if (!signal.aborted && !isAbort(error)) setResponse({ error: error.message || "Movie details are unavailable." });
    });
    return () => controller.abort();
  }, [movieId, attempt]);

  function retry() {
    setResponse(null);
    setAttempt((value) => value + 1);
  }

  const movieData = response?.movie
    ? { ...(initialMovie?.movie ?? initialMovie), ...response.movie }
    : initialMovie?.movie ?? initialMovie;

  if (!movieData) {
    return response?.error ? (
      <div className="notice error-box" role="alert">
        <h2>Could not load movie details</h2><p>{response.error}</p>
        <button className="secondary" type="button" onClick={retry}>Try again</button>
      </div>
    ) : <p className="notice" role="status">Loading movie details…</p>;
  }

  const title = movieData.title ?? "Untitled movie";
  const rawDate = movieData.release_date;
  const year = rawDate ? rawDate.slice(0, 4) : movieData.release_year ?? movieData.year;
  const formattedDate = rawDate ? formatDate(rawDate) : null;
  const posterPath = movieData.poster_path;
  const overview = movieData.overview;
  const genres = array(movieData.genres);
  const directors = array(movieData.director);
  const cast = array(movieData.cast_members);
  const languageCode = movieData.original_language;
  const languageLabel = languageCode ? languageName(languageCode) : "";
  const finalScore = initialMovie?.final_score ?? null;
  const tagScore = initialMovie?.tag_score ?? null;
  const plotScore = initialMovie?.plot_score ?? null;
  const explanation = initialMovie?.explanation;
  const overlapTags = array(initialMovie?.overlapping_tags).map((tag) => typeof tag === "string" ? tag : tag?.name).filter(Boolean);
  const writers = array(movieData.writers);
  const producers = array(movieData.producers);
  const composer = array(movieData.music_composer);
  const companies = array(movieData.production_companies);
  const countries = array(movieData.production_countries);
  const spoken = array(movieData.spoken_languages);

  return (
    <div className="movie-detail-page">
      {response?.error && (
        <div className="notice">
          <p>Some catalog details could not be loaded.</p>
          <button className="secondary" type="button" onClick={retry}>Try again</button>
        </div>
      )}
      <article className="detail-card">
        <div className="detail-poster-col">
          <MoviePoster path={posterPath} title={title} size="w342" className="detail-poster" />
          {Number.isFinite(finalScore) && <p className="detail-match-badge"><strong>{finalScore.toFixed(2)}</strong> Combined score</p>}
          <button type="button" className="primary" disabled={seedDisabled}
            onClick={() => onSeedMovie({ id: movieData.id ?? movieId, title, year, poster_path: posterPath })}>
            Find similar movies
          </button>
        </div>
        <div className="detail-main-content">
          <header className="detail-header">
            <div className="detail-title-row">
              <h2 className="detail-title">{title}</h2>
              {year && <span className="detail-year">({year})</span>}
            </div>

            <div className="detail-meta-row">
              {formattedDate && (
                <span className="meta-item">
                  <strong>Released:</strong> {formattedDate}
                </span>
              )}
              {languageLabel && (
                <span className="meta-item">
                  <strong>Language:</strong> {languageLabel}
                  {languageCode && languageCode !== languageLabel.toLowerCase() && (
                    <span className="meta-code"> ({languageCode})</span>
                  )}
                </span>
              )}
            </div>

            {genres.length > 0 && (
              <div className="detail-genres" aria-label="Genres">
                {genres.map((g) => (
                  <span key={g} className="genre-pill">
                    {g}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* Overview (Plot) Section */}
          <section className="detail-section overview-section">
            <h3 className="section-heading">Overview</h3>
            {overview ? (
              <p className="detail-overview-text">{overview}</p>
            ) : (
              <p className="detail-overview-text text-muted">No plot summary available for this movie.</p>
            )}
          </section>

          {/* Recommendation Insights (if movie was recommended) */}
          {(finalScore !== null || explanation || overlapTags.length > 0) && (
            <section className="detail-section recommendation-box">
              <h3 className="section-heading">Recommendation details</h3>
              {explanation && <p className="recommendation-explanation">{explanation}</p>}

              {(tagScore !== null || plotScore !== null) && (
                <div className="recommendation-scores-grid">
                  <div className="rec-score-item">
                    <span className="rec-score-header">Tags Match</span>
                    <ScoreBar label="Tags" value={tagScore} kind="tag" />
                  </div>
                  <div className="rec-score-item">
                    <span className="rec-score-header">Plot Similarity</span>
                    <ScoreBar label="Plot" value={plotScore} kind="plot" />
                  </div>
                </div>
              )}

              {overlapTags.length > 0 && (
                <div className="detail-overlap-block">
                  <h4 className="sub-heading">Shared tags ({overlapTags.length})</h4>
                  <div className="chips">
                    {overlapTags.map((tag, i) => (
                      <span key={i} className="chip static">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Directors */}
          {directors.length > 0 && (
            <section className="detail-section">
              <h3 className="section-heading">
                {directors.length === 1 ? "Director" : "Directors"}
              </h3>
              <div className="people-list">
                {directors.map((d, i) => (
                  <span key={i} className="person-badge">
                    {d}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Cast Members */}
          {cast.length > 0 && (
            <section className="detail-section">
              <h3 className="section-heading">Cast Members ({cast.length})</h3>
              <div className="cast-grid">
                {cast.map((c, i) => (
                  <div key={i} className="cast-card">
                    <span className="cast-avatar" aria-hidden="true">
                      {c.slice(0, 1).toUpperCase()}
                    </span>
                    <span className="cast-name">{c}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Additional Crew & Production Info */}
          {(writers.length > 0 ||
            producers.length > 0 ||
            composer.length > 0 ||
            companies.length > 0 ||
            countries.length > 0 ||
            spoken.length > 0) && (
            <section className="detail-section crew-section">
              <h3 className="section-heading">Production &amp; Crew</h3>
              <dl className="crew-grid">
                {writers.length > 0 && (
                  <div className="crew-item">
                    <dt>Writers</dt>
                    <dd>{writers.join(", ")}</dd>
                  </div>
                )}
                {producers.length > 0 && (
                  <div className="crew-item">
                    <dt>Producers</dt>
                    <dd>{producers.join(", ")}</dd>
                  </div>
                )}
                {composer.length > 0 && (
                  <div className="crew-item">
                    <dt>Music Composer</dt>
                    <dd>{composer.join(", ")}</dd>
                  </div>
                )}
                {companies.length > 0 && (
                  <div className="crew-item">
                    <dt>Production Companies</dt>
                    <dd>{companies.join(", ")}</dd>
                  </div>
                )}
                {countries.length > 0 && (
                  <div className="crew-item">
                    <dt>Countries</dt>
                    <dd>{countries.join(", ")}</dd>
                  </div>
                )}
                {spoken.length > 0 && (
                  <div className="crew-item">
                    <dt>Spoken Languages</dt>
                    <dd>{spoken.join(", ")}</dd>
                  </div>
                )}
              </dl>
            </section>
          )}
        </div>
      </article>
    </div>
  );
}
