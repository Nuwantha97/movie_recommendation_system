import { useState } from "react";
import { getPosterUrl } from "../poster";

export default function MoviePoster({
  path, title, size = "w500", className = "", width, height, decorative = false,
}) {
  const [failedUrl, setFailedUrl] = useState(null);
  const url = getPosterUrl(path, size);
  const alt = decorative ? "" : title ? `${title} poster` : "Movie poster";
  const style = width && height ? { width, height } : undefined;

  return (
    <span className={`card-poster ${className}`.trim()} style={style}>
      {url && failedUrl !== url ? (
        <img src={url} alt={alt} className="poster-img" width={width ?? 300} height={height ?? 450}
          loading="lazy" decoding="async" onError={() => setFailedUrl(url)} />
      ) : (
        <span className="poster-placeholder" role={decorative ? undefined : "img"}
          aria-hidden={decorative || undefined} aria-label={decorative ? undefined : title ? `No poster for ${title}` : "No poster available"}>
          <span aria-hidden="true">▧</span>
          {!width && <small aria-hidden="true">No poster</small>}
        </span>
      )}
    </span>
  );
}
