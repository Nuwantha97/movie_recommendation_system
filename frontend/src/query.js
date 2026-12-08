export const INITIAL_QUERY = {
  movies: [],      // [{ id, title, ... }]
  tags: [],        // [{ tag_type, name }]
  plotText: "",    // optional plot description
  languages: [],   // ["en", "fr"]
  genres: [],      // ["action"]
  dateFrom: "",
  dateTo: "",
  tagWeight: 0.5,  // 0 = plot only, 1 = tags only
};

export const TOP_N = 20;
export const SELECTION_LIMITS = { movies: 10, tags: 20, genres: 6, languages: 10 };
export const SEARCH_INPUT_REQUIRED = "Add a movie or describe a plot to start your search.";

export function addSelection(query, field, item) {
  const selected = query[field];
  if (selected.length >= SELECTION_LIMITS[field]) return query;
  return { ...query, [field]: [...selected, item] };
}

export function withinSelectionLimits(query) {
  return Object.entries(SELECTION_LIMITS).every(
    ([field, limit]) => (query[field]?.length ?? 0) <= limit
  );
}

export function dateRangeInvalid(q) {
  return Boolean(q.dateFrom && q.dateTo && q.dateFrom > q.dateTo);
}

export function getPlotTextError(text) {
  if (!text) return "";
  const raw = String(text);
  const collapsed = raw.trim().replace(/\s+/g, " ");
  if (collapsed.length === 0) return "";
  if (collapsed.length < 30) {
    return `Plot description must be at least 30 characters (${collapsed.length}/30).`;
  }
  if (raw.length > 1000 || collapsed.length > 1000) {
    return `Plot description must not exceed 1000 characters (${raw.length}/1000).`;
  }
  return "";
}

export function hasPlotQuery(q) {
  const hasMovies = Boolean(q.movies && q.movies.length > 0);
  const collapsedPlot = (q.plotText || "").trim().replace(/\s+/g, " ");
  const hasPlotText = collapsedPlot.length >= 30 && (q.plotText || "").length <= 1000;
  return hasMovies || hasPlotText;
}

export function canSubmit(q) {
  if (!withinSelectionLimits(q)) return false;
  if (dateRangeInvalid(q)) return false;
  if (getPlotTextError(q.plotText)) return false;
  return hasPlotQuery(q);
}

export function hasFilters(q) {
  return Boolean(q.languages?.length || q.genres?.length || q.dateFrom || q.dateTo);
}

// Empty arrays and empty dates are omitted.
export function buildRequest(q) {
  const hasMovies = Boolean(q.movies && q.movies.length > 0);
  const collapsedPlot = (q.plotText || "").trim().replace(/\s+/g, " ");
  const req = { tag_weight: q.tagWeight, top_n: TOP_N };
  if (hasMovies) req.movie_ids = q.movies.map((m) => m.id);
  if (collapsedPlot) req.plot_text = collapsedPlot;

  const tags = [
    ...(q.tags ?? []).map(({ tag_type, name }) => ({ tag_type, name })),
    ...(q.genres ?? []).map((name) => ({ tag_type: "genres", name })),
  ];

  if (q.genres?.length) req.genres = q.genres;
  if (tags.length) req.tags = tags;

  if (q.languages && q.languages.length) req.original_language = q.languages;
  if (q.dateFrom) req.date_from = q.dateFrom;
  if (q.dateTo) req.date_to = q.dateTo;
  return req;
}
