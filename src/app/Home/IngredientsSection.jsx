export default function IngredientsSection() {
  const ingredients = [
    {
      name: "Aloe Vera",
      note: "Comforts and cushions skin with lightweight hydration.",
      tone: "bg-[var(--sage)]/12",
    },
    {
      name: "Vitamin C",
      note: "Supports a visibly brighter, more even-looking complexion.",
      tone: "bg-[var(--primary)]/10",
    },
    {
      name: "Hyaluronic Acid",
      note: "Draws moisture in for a fresh, supple finish.",
      tone: "bg-[var(--rose)]/35",
    },
  ];

  return (
    <section className="bg-[var(--surface)] py-20 lg:py-24">
      <div className="max-w-7xl mx-auto px-6">
        <div className="max-w-2xl">
          <p className="section-kicker">Ingredients</p>

          <h2 className="text-4xl sm:text-5xl font-semibold mt-4 text-[var(--text)]">
            Powered by skin-loving essentials.
          </h2>

          <p className="mt-4 text-[var(--muted)] leading-7">
            Clean visual hierarchy, familiar ingredients, and product stories that are easy to scan.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-5 mt-12">
          {ingredients.map((item) => (
            <div
              key={item.name}
              className={`${item.tone} rounded-[8px] border border-[var(--line)] p-7`}
            >
              <div className="mb-10 h-1.5 w-14 rounded-full bg-[var(--primary)]" />
              <h3 className="text-2xl font-semibold text-[var(--text)]">{item.name}</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--muted)]">{item.note}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
