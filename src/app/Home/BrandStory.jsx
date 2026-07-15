export default function BrandStory() {
  return (
    <section className="max-w-7xl mx-auto px-6 py-20 lg:py-28">
      <div className="grid lg:grid-cols-[0.95fr_1.05fr] gap-10 lg:gap-16 items-center">
        <div className="relative pb-8">
          <img
            src="https://images.unsplash.com/photo-1556228578-8c89e6adf883?q=80&w=1200&auto=format&fit=crop"
            alt="Skincare jars and botanical ingredients"
            className="aspect-[4/5] w-full rounded-[8px] object-cover soft-shadow"
          />
          <div className="absolute bottom-0 left-6 right-6 rounded-[8px] border border-white/70 bg-white/86 p-5 backdrop-blur-md">
            <p className="text-xs uppercase tracking-[0.26em] text-[var(--primary)]">
              Made for rituals
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              Soft textures, balanced actives, and packaging that belongs on your shelf.
            </p>
          </div>
        </div>

        <div>
          <p className="section-kicker">Our Story</p>

          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-semibold mt-4 leading-tight text-[var(--text)]">
            Beauty inspired by nature, edited for modern skin.
          </h2>

          <p className="mt-6 text-[var(--muted)] leading-8">
            Zetozz blends botanical comfort with performance-minded ingredients, creating daily care that feels refined without becoming complicated.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 border-y border-[var(--line)] py-6">
            <div>
              <p className="text-3xl font-semibold text-[var(--primary)]">24h</p>
              <p className="mt-1 text-xs text-[var(--muted)]">hydration focus</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-[var(--primary)]">0%</p>
              <p className="mt-1 text-xs text-[var(--muted)]">heavy feel</p>
            </div>
            <div>
              <p className="text-3xl font-semibold text-[var(--primary)]">3</p>
              <p className="mt-1 text-xs text-[var(--muted)]">routine steps</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
