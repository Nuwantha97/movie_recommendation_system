export default function HeroBanner() {
  return (
    <section className="hero-banner" aria-labelledby="discovery-title">
      <picture className="hero-art hero-art--lens" aria-hidden="true">
        <source media="(max-width: 640px)" srcSet="/images/hero-mobile.webp" />
        <img src="/images/hero.webp" width="1440" height="960" alt="" fetchPriority="high" />
      </picture>
      <div className="hero-art hero-art--daylight" aria-hidden="true">
        <div className="daylight-lens" />
      </div>
      <div className="hero-content">
        <p className="hero-kicker"><span aria-hidden="true" />Two signals. Infinite stories.</p>
        <h1 id="discovery-title">Discover similar movies <em>you’ll love.</em></h1>
        <p className="hero-description">Start with a film you love, a story you want to see, or the themes you keep coming back to.</p>
      </div>
    </section>
  );
}
