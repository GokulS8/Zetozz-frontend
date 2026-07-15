export default function Newsletter() {
  return (
    <section className="px-6 py-20">
      <div className="max-w-5xl mx-auto rounded-[8px] bg-[var(--text)] px-6 py-12 text-center text-white sm:px-10 lg:px-16">
        <p className="text-xs uppercase tracking-[0.3em] text-white/60">
          Zetozz Notes
        </p>

        <h2 className="mt-4 text-4xl sm:text-5xl font-semibold">
          Join the skincare edit.
        </h2>

        <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/70">
          Get product drops, ritual notes, and early offers in a calm monthly dispatch.
        </p>

        <div className="mx-auto flex max-w-xl flex-col gap-3 mt-8 sm:flex-row">
          <input
            type="email"
            placeholder="Email address"
            className="h-12 flex-1 rounded-full border border-white/18 bg-white/10 px-5 text-sm text-white outline-none placeholder:text-white/45 focus:border-white/55"
          />

          <button className="h-12 rounded-full bg-white px-8 text-sm font-semibold text-[var(--text)] transition hover:bg-[var(--bg)]">
            Subscribe
          </button>
        </div>
      </div>
    </section>
  );
}
