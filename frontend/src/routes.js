export const ORIGIN = "https://duallens-movies.app";
export const REPOSITORY = "https://github.com/dilminidasunika/movie_recommendation_system";

export const PUBLIC_PAGES = {
  "/": {
    title: "DualLens – Find Similar Movies & Movie Recommendations",
    description: "Find similar movies with DualLens. Discover films by your favorite movies, plot descriptions, genres and keywords using a dual-signal recommendation engine.",
  },
  "/about": {
    title: "About DualLens | Movie Discovery",
    description: "Learn why DualLens compares movie plots and thematic tags, explore the project, and find credits for its catalog and posters.",
  },
  "/how-it-works": {
    title: "How DualLens Movie Recommendations Work",
    description: "See how movie anchors, a plot description, tags, filters, and signal weights shape your DualLens recommendations.",
  },
  "/privacy": {
    title: "Privacy Policy | DualLens",
    description: "Read how DualLens handles discovery requests, browser storage, service providers, and advertising.",
  },
  "/terms": {
    title: "Terms of Use | DualLens",
    description: "Read the DualLens terms for movie discovery, generated recommendations, and third-party materials.",
  },
};

const MOVIE_META = {
  title: "Movie Details | DualLens",
  description: "Explore a movie’s plot, credits, and available recommendation details on DualLens.",
};
const NOT_FOUND_META = {
  title: "Page Not Found | DualLens",
  description: "This page could not be found. Return to DualLens movie discovery.",
};

export function resolveRoute(pathname, hash = "") {
  const movie = hash.match(/^#\/?movie\/([^/?#]+)/) || pathname.match(/^\/movie\/([^/?#]+)\/?$/);
  if (movie) return { path: "/movie", movieId: movie[1] };
  const normalized = pathname.replace(/\/+$/, "") || "/";
  if (Object.hasOwn(PUBLIC_PAGES, normalized)) return { path: normalized };
  return { path: "/404" };
}

export function getMetadata(path) {
  const page = PUBLIC_PAGES[path];
  return {
    ...(page ?? (path === "/movie" ? MOVIE_META : NOT_FOUND_META)),
    canonical: page ? ORIGIN + path : null,
    robots: page ? "index, follow" : "noindex, follow",
  };
}

export const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", name: "DualLens", url: ORIGIN + "/" },
    {
      "@type": "WebApplication",
      name: "DualLens",
      url: ORIGIN + "/",
      description: PUBLIC_PAGES["/"].description,
      applicationCategory: "EntertainmentApplication",
      operatingSystem: "Any",
      image: ORIGIN + "/logo.png",
    },
  ],
};
