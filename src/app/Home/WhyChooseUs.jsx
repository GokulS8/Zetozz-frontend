import { ShieldCheck, Sparkles, Truck } from "lucide-react";

export default function WhyChooseUs() {
  const features = [
    {
      icon: <Sparkles size={28} />,
      title: "Premium Formulations",
      description:
        "Thoughtfully selected ingredients and textures designed for visible daily care.",
    },
    {
      icon: <ShieldCheck size={28} />,
      title: "Safe & Trusted",
      description:
        "Dermatology-minded quality standards for routines that feel gentle and reliable.",
    },
    {
      icon: <Truck size={28} />,
      title: "Fast Delivery",
      description:
        "Secure packaging and quick dispatch so your essentials arrive in good form.",
    },
  ];

  return (
    <section className="py-20 bg-[var(--surface)]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
          <div>
            <p className="section-kicker">Why Zetozz</p>

            <h2 className="mt-4 text-4xl sm:text-5xl font-semibold text-[var(--text)]">
              Quality you can feel before the first checkout.
            </h2>

            <p className="mt-5 text-[var(--muted)] leading-7">
              A quieter luxury system: clear claims, elegant presentation, and a product journey that keeps the focus on skin.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="rounded-[8px] border border-[var(--line)] bg-[var(--bg)] p-6 transition hover:-translate-y-1 hover:shadow-[0_18px_45px_rgba(67,45,34,0.1)]"
              >
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-[var(--primary)] text-white">
                  {feature.icon}
                </div>

                <h3 className="mt-6 text-lg font-semibold text-[var(--text)]">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
