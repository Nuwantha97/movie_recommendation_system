import { useEffect, useRef, useState } from "react";
import AsyncCombobox from "./AsyncCombobox";
import ChipList from "./ChipList";
import Modal from "./Modal";
import MoviePoster from "./MoviePoster";
import { searchLanguages, searchMovies, searchTags } from "../api";
import { GENRES, TAG_LABELS, languageName } from "../constants";
import { addSelection, canSubmit, dateRangeInvalid, getPlotTextError, SELECTION_LIMITS } from "../query";

const FEATURED_MOVIES = [
  { id: 16254, title: "Inception", year: 2010, poster_path: "/xlaY2zyzMfkhk0HSC5VUwzoZPU1.jpg" },
  { id: 95519, title: "Interstellar", year: 2014, poster_path: "/yQvGrMoipbRoddT0ZR8tPoR7NfX.jpg" },
  { id: 117, title: "The Dark Knight", year: 2008, poster_path: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg" },
  { id: 478, title: "The Matrix", year: 1999, poster_path: "/dXNAPwY7VrqMAo51EKhhCJfaGb5.jpg" },
  { id: 429, title: "Fight Club", year: 1999, poster_path: "/jSziioSwPVrOy9Yow3XhWIBDjq1.jpg" },
  { id: 551, title: "Pulp Fiction", year: 1994, poster_path: "/vQWk5YBFWF4bZaofAbv0tShwBvQ.jpg" },
];
const PLOT_PROMPTS = [
  ["Dream heist", "A high-stakes heist within layered dreams where physics and reality collapse."],
  ["Neon noir", "Atmospheric neo-noir detective chasing answers in a neon cyberpunk metropolis."],
  ["Deep space", "Deep space expedition testing the boundaries of time, love, and human survival."],
  ["Mind games", "A razor-sharp psychological chess match between a detective and an enigmatic criminal."],
];
const movieKey = (movie) => String(movie.id);
const movieYear = (movie) => movie.year ?? movie.release_year ?? movie.release_date?.slice(0, 4);
const movieLabel = (movie) => movieYear(movie) ? `${movie.title} (${movieYear(movie)})` : movie.title;
const tagKey = (tag) => `${tag.tag_type}:${tag.name}`;
const tagName = (tag) => tag.tag_type === "spoken_languages" ? languageName(tag.name) : tag.name;
const tagType = (tag) => TAG_LABELS[tag.tag_type] ?? tag.tag_type;

function resetAdvanced(query) {
  return { ...query, tags: [], languages: [], genres: [], dateFrom: "", dateTo: "", tagWeight: 0.5 };
}

function AdvancedFilters({ query, setQuery, backendErrors, onClearBackendError }) {
  const patch = (values) => setQuery((current) => ({ ...current, ...values }));
  const plotInactive = query.movies.length === 0 && !query.plotText.trim();
  const tagPercent = plotInactive ? 100 : Math.round(query.tagWeight * 100);
  const dateError = dateRangeInvalid(query) ? "The start date must be on or before the end date." : backendErrors.date_from || backendErrors.date_to;

  function updateDate(field, value) {
    patch({ [field]: value });
    onClearBackendError("date_from");
    onClearBackendError("date_to");
  }

  return (
    <div className="advanced-fields">
      <div className="field">
        <label htmlFor="tag-search" id="tag-search-label">People, keywords and more <small>{query.tags.length}/{SELECTION_LIMITS.tags}</small></label>
        <p className="note">Tags influence the ranking.</p>
        <AsyncCombobox
          id="tag-search" placeholder="Director, cast, keyword, country"
          minChars={3} disabled={query.tags.length >= SELECTION_LIMITS.tags} fetchOptions={searchTags}
          onSelect={(tag) => setQuery((current) => addSelection(current, "tags", tag))}
          getKey={tagKey} isSelected={(tag) => query.tags.some((selected) => tagKey(selected) === tagKey(tag))}
          renderOption={(tag) => <><span>{tagName(tag)}</span><span className="opt-badge">{tagType(tag)}</span></>}
        />
        <ChipList items={query.tags} getKey={tagKey} getLabel={(tag) => `${tagType(tag)}: ${tagName(tag)}`}
          onRemove={(tag) => patch({ tags: query.tags.filter((item) => tagKey(item) !== tagKey(tag)) })} />
      </div>

      <h3>Strict filters</h3>
      <div className="field">
        <label htmlFor="language-search" id="language-search-label">Original language <small>{query.languages.length}/{SELECTION_LIMITS.languages}</small></label>
        <AsyncCombobox
          id="language-search" placeholder="Name or code, e.g. Tamil or ta"
          fetchOptions={searchLanguages} disabled={query.languages.length >= SELECTION_LIMITS.languages}
          onSelect={(language) => setQuery((current) => addSelection(current, "languages", language.name))}
          getKey={(language) => language.name} isSelected={(language) => query.languages.includes(language.name)}
          renderOption={(language) => <><span>{languageName(language.name)}</span><span className="opt-badge">{language.name}</span></>}
        />
        <ChipList items={query.languages} getKey={(code) => code} getLabel={(code) => `${languageName(code)} (${code})`}
          onRemove={(code) => patch({ languages: query.languages.filter((item) => item !== code) })} />
      </div>
      <fieldset className="field">
        <legend>Genres (any of) <small>{query.genres.length}/{SELECTION_LIMITS.genres}</small></legend>
        <div className="toggles">
          {GENRES.map((genre) => {
            const selected = query.genres.includes(genre);
            return (
              <button key={genre} type="button" aria-pressed={selected} className="toggle"
                disabled={!selected && query.genres.length >= SELECTION_LIMITS.genres}
                onClick={() => setQuery((current) => selected
                  ? { ...current, genres: current.genres.filter((value) => value !== genre) }
                  : addSelection(current, "genres", genre))}
              ><span className="toggle-mark" aria-hidden="true" />{genre}</button>
            );
          })}
        </div>
      </fieldset>
      <fieldset className="field">
        <legend>Release date</legend>
        <div className="dates">
          <label>From<input name="dateFrom" type="date" value={query.dateFrom} aria-invalid={!!dateError} aria-describedby="date-help"
            onChange={(event) => updateDate("dateFrom", event.target.value)} /></label>
          <label>To<input name="dateTo" type="date" value={query.dateTo} aria-invalid={!!dateError} aria-describedby="date-help"
            onChange={(event) => updateDate("dateTo", event.target.value)} /></label>
        </div>
        <p id="date-help" className={dateError ? "note error" : "note"}>
          {dateError || "A date filter excludes movies with no known release date."}
        </p>
      </fieldset>

      <div className="field signal-field">
        <label htmlFor="weight">Signal balance</label>
        <div className="slider-labels"><span>{100 - tagPercent}% Plot</span><span>{tagPercent}% Tags</span></div>
        <input id="weight" type="range" min="0" max="1" step="0.05"
          value={plotInactive ? 1 : query.tagWeight} disabled={plotInactive}
          aria-valuetext={plotInactive ? "Tags only, plot inactive" : `${100 - tagPercent}% plot, ${tagPercent}% tags`}
          aria-describedby="weight-help" onChange={(event) => patch({ tagWeight: Number(event.target.value) })} />
        <p className="note" id="weight-help">{plotInactive
          ? "Plot is inactive. Add a movie or describe a plot to adjust the balance."
          : "Choose how much each similarity contributes to the ranking."}</p>
      </div>
    </div>
  );
}

export default function QueryPanel({
  query, setQuery, onClearAll, onSubmit, loading, backendErrors, onClearBackendError, movieOpen,
}) {
  const [wide, setWide] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  const [advancedKey, setAdvancedKey] = useState(0);
  const filterButton = useRef(null);
  const closeButton = useRef(null);
  const showFilters = filtersOpen && (wide || !movieOpen);
  const ready = canSubmit(query);
  const plotError = backendErrors.plot_text || getPlotTextError(query.plotText);
  const selectedMovie = (movie) => query.movies.some((item) => movieKey(item) === movieKey(movie));
  const movieLimit = query.movies.length >= SELECTION_LIMITS.movies;
  const activeCount = query.tags.length + query.genres.length + query.languages.length
    + Number(!!query.dateFrom) + Number(!!query.dateTo)
    + Number(query.tagWeight !== 0.5 && !!(query.movies.length || query.plotText.trim()));

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1200px)");
    function update() {
      setWide(media.matches);
    }
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (filtersOpen && wide) closeButton.current?.focus({ preventScroll: true });
  }, [filtersOpen, wide]);

  function setPlot(plotText) {
    setQuery((current) => ({ ...current, plotText }));
    onClearBackendError("plot_text");
  }

  function toggleMovie(movie) {
    setQuery((current) => current.movies.some((item) => movieKey(item) === movieKey(movie))
      ? { ...current, movies: current.movies.filter((item) => movieKey(item) !== movieKey(movie)) }
      : addSelection(current, "movies", movie));
  }

  function closeFilters() {
    setFiltersOpen(false);
    filterButton.current?.focus({ preventScroll: true });
  }

  function resetFilters() {
    setQuery(resetAdvanced);
    setAdvancedKey((value) => value + 1);
    onClearBackendError();
  }

  const filterContents = (
    <>
      <div className="filter-heading">
        <h2>Fine-tune discovery</h2>
        <button ref={closeButton} type="button" className="icon-button" aria-label="Close filters" data-dialog-focus onClick={closeFilters}>×</button>
      </div>
      <div className="filter-body">
        <p className="note filter-intro">Changes update your search as you go.</p>
        <AdvancedFilters key={advancedKey} query={query} setQuery={setQuery}
          backendErrors={backendErrors} onClearBackendError={onClearBackendError} />
      </div>
      <div className="filter-actions">
        <button type="button" className="secondary" onClick={resetFilters}>Reset filters</button>
        <button type="button" className="primary" onClick={closeFilters}>Done</button>
      </div>
    </>
  );

  return (
    <section className={showFilters && wide ? "discovery-config with-filters" : "discovery-config"} aria-label="Search configuration">
      <div className="search-column">
        <form className="search-form" aria-labelledby="search-title" onSubmit={(event) => {
          event.preventDefault();
          if (ready && !loading) onSubmit();
        }}>
          <div className="search-heading">
            <div><h2 id="search-title" tabIndex={-1}>Create your discovery</h2><p>Find movies by title, plot, or theme.</p></div>
            <button type="button" className="text-button" disabled={loading} onClick={() => {
              onClearAll();
              setResetKey((value) => value + 1);
              setAdvancedKey((value) => value + 1);
            }}>Clear all</button>
          </div>
          <div className="field">
            <label htmlFor="movie-search" id="movie-search-label">Movies you like <small>{query.movies.length}/{SELECTION_LIMITS.movies}</small></label>
            <AsyncCombobox key={resetKey} id="movie-search" placeholder="Title or title and year (Inception 2010)"
              disabled={movieLimit} fetchOptions={searchMovies} onSelect={(movie) => setQuery((current) => addSelection(current, "movies", movie))}
              getKey={movieKey} isSelected={selectedMovie} renderOption={(movie) => (
                <span className="combo-option-content">
                  <MoviePoster path={movie.poster_path} title={movie.title} size="w92" className="thumb" width={32} height={48} />
                  <span>{movieLabel(movie)}</span>
                </span>
              )} />
            <ChipList items={query.movies} getKey={movieKey} getLabel={movieLabel} onRemove={toggleMovie} />
          </div>
          <div className="field">
            <div className="field-header"><label htmlFor="plot-text">Describe a plot <small>Optional</small></label><small>{query.plotText.length}/1000</small></div>
            <textarea id="plot-text" rows={3} value={query.plotText} aria-describedby="plot-help"
              aria-invalid={!!plotError} onChange={(event) => setPlot(event.target.value)}
              placeholder="A retired detective takes one last case after a mysterious code resurfaces…" />
            <p id="plot-help" className={plotError ? "note error" : "note"}>{plotError || "Use at least 30 characters when describing a plot."}</p>
            <div className="plot-prompts" aria-label="Plot ideas">
              {PLOT_PROMPTS.map(([label, prompt]) => (
                <button key={label} type="button" aria-pressed={query.plotText === prompt}
                  onClick={() => setPlot(prompt)} className="toggle">
                  <span className="toggle-mark" aria-hidden="true" />{label}
                </button>
              ))}
            </div>
          </div>
          <div className="search-actions">
            <button ref={filterButton} type="button" className="secondary" aria-expanded={showFilters}
              aria-controls={showFilters ? "advanced-filters" : undefined} aria-haspopup={wide ? undefined : "dialog"}
              onClick={() => setFiltersOpen((open) => !open)}>
              <span aria-hidden="true">☷</span> Filters {activeCount > 0 && <span className="filter-count" aria-label={`${activeCount} active settings`}>{activeCount}</span>}
            </button>
            <button type="submit" className="primary" disabled={!ready || loading}>
              {loading ? "Discovering…" : "Discover movies"} <span className="discover-arrow" aria-hidden="true">→</span>
            </button>
          </div>
          {!ready && !plotError && <p className={dateRangeInvalid(query) ? "note error search-hint" : "note search-hint"}>
            {dateRangeInvalid(query) ? "Open Filters to correct the release date range." : "Add a movie, describe a plot, or choose tags in Filters."}
          </p>}
        </form>

        <section className="popular-section" aria-labelledby="popular-title">
          <div className="section-heading-row"><h2 id="popular-title">Popular starting points</h2><p>Select a movie to add it to your search.</p></div>
          <ul className="popular-grid">
            {FEATURED_MOVIES.map((movie) => {
              const selected = selectedMovie(movie);
              return (
                <li key={movie.id}>
                  <button className="popular-movie" type="button" onClick={() => toggleMovie(movie)} aria-pressed={selected}
                    disabled={movieLimit && !selected}>
                    <span className="popular-poster">
                      <MoviePoster path={movie.poster_path} title={movie.title} size="w342" decorative />
                      <span className="poster-action" aria-hidden="true">{selected ? "✓" : "+"}</span>
                    </span>
                    <strong>{movie.title}</strong><small>{movie.year}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
      {showFilters && (wide ? (
        <aside id="advanced-filters" className="filter-panel" aria-label="Advanced filters">{filterContents}</aside>
      ) : (
        <Modal className="filter-sheet" label="Fine-tune discovery" onClose={closeFilters}>
          <div id="advanced-filters" className="sheet-content">{filterContents}</div>
        </Modal>
      ))}
    </section>
  );
}
