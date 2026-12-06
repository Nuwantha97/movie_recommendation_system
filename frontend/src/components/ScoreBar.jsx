export default function ScoreBar({ label, value, kind }) {
  const hasScore = Number.isFinite(value);
  return (
    <div className={`score-row ${kind}`}>
      <span>{label}</span>
      {hasScore ? (
        <meter min="0" max="1" value={value} aria-label={`${label} similarity score`}
          className="sr-only" />
      ) : <span className="sr-only">Score unavailable</span>}
      <div className="bar" aria-hidden="true">
        {hasScore && <span className="bar-fill" style={{ "--score": value }} />}
      </div>
      <span aria-hidden="true">{hasScore ? value.toFixed(2) : "—"}</span>
    </div>
  );
}
