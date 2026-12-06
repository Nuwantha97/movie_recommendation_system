export default function Logo({ size = 36, title = "DualLens", className = "" }) {
  return (
    <img src="/favicon.png" alt={title} className={className} width={size} height={size} />
  );
}
