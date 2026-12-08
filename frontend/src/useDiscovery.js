import { useEffect, useRef, useState } from "react";
import { isAbort, recommend, recommendExplanations, recommendPage } from "./api";
import { buildRequest, hasPlotQuery, INITIAL_QUERY, SEARCH_INPUT_REQUIRED, TOP_N, withinSelectionLimits } from "./query";

const RESULTS_KEY = "mf_last_results";
const MOVIE_PREFIX = "mf_movie_";
const IDLE = { status: "idle", pages: {}, page: 1, explaining: {}, warnings: [] };

export const movieId = (item) => item?.movie?.id ?? item?.movie_id ?? item?.id;

export function cachedMovie(id) {
  return readStorage(MOVIE_PREFIX + id);
}

function readStorage(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key));
  } catch {
    return null;
  }
}

function writeStorage(key, data) {
  try {
    sessionStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Results are still available in memory.
  }
}

function removeStoredResults() {
  try {
    sessionStorage.removeItem(RESULTS_KEY);
  } catch {
    // Results are still cleared in memory.
  }
}

function restoredQuery(body) {
  const genres = body.genres ?? [];
  return {
    movies: (body.movie_ids ?? []).map((id) => {
      const item = cachedMovie(id);
      return { id, ...(item?.movie ?? {}), title: item?.movie?.title ?? `Movie #${id}` };
    }),
    tags: (body.tags ?? []).filter(({ tag_type, name }) => tag_type !== "genres" || !genres.includes(name)),
    plotText: body.plot_text ?? "",
    languages: body.original_language ?? [],
    genres,
    dateFrom: body.date_from ?? "",
    dateTo: body.date_to ?? "",
    tagWeight: body.movie_ids?.length || body.plot_text ? body.tag_weight : INITIAL_QUERY.tagWeight,
  };
}

export default function useDiscovery() {
  const [query, setQuery] = useState(INITIAL_QUERY);
  const [state, setState] = useState(IDLE);
  const [backendErrors, setBackendErrors] = useState({});
  const active = useRef(null);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const cached = readStorage(RESULTS_KEY);
      if (!active.current && cached?.body && cached.total > 0) {
        const submittedQuery = cached.submittedQuery ?? restoredQuery(cached.body);
        setQuery(submittedQuery);
        if (hasPlotQuery(submittedQuery)) {
          setState({ ...IDLE, ...cached, submittedQuery, status: "done" });
        } else {
          removeStoredResults();
        }
      }
    });
    return () => {
      cancelAnimationFrame(frame);
      active.current?.controller.abort();
      active.current = null;
    };
  }, []);

  useEffect(() => {
    if (state.status !== "done") return;
    const { requestId, total, body, submittedQuery, warnings, page, pages } = state;
    writeStorage(RESULTS_KEY, { requestId, total, body, submittedQuery, warnings, page, pages });
    for (const items of Object.values(pages)) {
      for (const item of items) {
        const id = movieId(item);
        if (id) writeStorage(MOVIE_PREFIX + id, item);
      }
    }
  }, [state]);

  function newSession() {
    active.current?.controller.abort();
    const session = { controller: new AbortController(), explaining: new Set(), paging: false };
    active.current = session;
    return session;
  }

  async function loadExplanations(page, items, search, session, recover) {
    if (!search.requestId || !items.some((item) => !item.explanation) || session.explaining.has(page)) return;
    session.explaining.add(page);
    const { signal } = session.controller;
    setState((previous) => ({ ...previous, explaining: { ...previous.explaining, [page]: true } }));
    try {
      const map = await recommendExplanations(search.requestId, (page - 1) * TOP_N, TOP_N, signal);
      if (signal.aborted) return;
      setState((previous) => ({
        ...previous,
        pages: {
          ...previous.pages,
          [page]: (previous.pages[page] ?? items).map((item) => ({
            ...item,
            explanation: item.explanation ?? map[movieId(item)] ?? null,
          })),
        },
      }));
    } catch (error) {
      if (!signal.aborted && !isAbort(error) && error.status === 410 && recover) {
        await run(search.body, search.submittedQuery, false);
      }
    } finally {
      session.explaining.delete(page);
      if (!signal.aborted) {
        setState((previous) => ({ ...previous, explaining: { ...previous.explaining, [page]: false } }));
      }
    }
  }

  async function run(body = buildRequest(query), submittedQuery = query, recover = true) {
    const session = newSession();
    const { signal } = session.controller;
    setBackendErrors({});
    setState({ ...IDLE, status: "loading", body, submittedQuery });
    try {
      if (!withinSelectionLimits(submittedQuery)) {
        throw new Error("This search exceeds the selection limits. Choose fewer items and search again.");
      }
      if (!hasPlotQuery(submittedQuery)) throw new Error(SEARCH_INPUT_REQUIRED);
      const result = await recommend(body, signal);
      if (signal.aborted) return;
      const search = {
        ...IDLE, status: "done", requestId: result.requestId, total: result.total,
        warnings: result.warnings, body, submittedQuery, pages: { 1: result.items },
      };
      setState(search);
      void loadExplanations(1, result.items, search, session, recover);
    } catch (error) {
      if (signal.aborted || isAbort(error)) return;
      if (error.fieldErrors) setBackendErrors(error.fieldErrors);
      setState((previous) => ({ ...previous, status: "error", error: error.message || "Something went wrong." }));
    }
  }

  async function goToPage(page) {
    if (page < 1 || page > Math.ceil(state.total / TOP_N)) return;
    const session = active.current ?? newSession();
    if (session.paging) return;
    const { signal } = session.controller;
    const existing = state.pages[page];
    setState((previous) => ({ ...previous, page, pageLoading: !existing, pageError: "" }));
    if (existing) {
      void loadExplanations(page, existing, state, session, true);
      return;
    }

    session.paging = true;
    try {
      const result = await recommendPage(state.requestId, (page - 1) * TOP_N, TOP_N, signal);
      if (signal.aborted) return;
      setState((previous) => ({ ...previous, pageLoading: false, pages: { ...previous.pages, [page]: result.items } }));
      void loadExplanations(page, result.items, state, session, true);
    } catch (error) {
      if (signal.aborted || isAbort(error)) return;
      if (error.status === 410) {
        await run(state.body, state.submittedQuery, false);
        return;
      }
      setState((previous) => ({ ...previous, pageLoading: false, pageError: error.message || "Could not load this page." }));
    } finally {
      session.paging = false;
    }
  }

  function clearResults() {
    active.current?.controller.abort();
    active.current = null;
    setState(IDLE);
    removeStoredResults();
  }

  function clearBackendError(field) {
    if (!field) {
      setBackendErrors({});
      return;
    }
    setBackendErrors((previous) => {
      if (!Object.hasOwn(previous, field)) return previous;
      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  return { state, query, setQuery, backendErrors, clearBackendError, clearResults, run, goToPage };
}
