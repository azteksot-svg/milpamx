import { Reveal } from "./motion/reveal";

const lessons = [
  { cat: "Ahorro", title: "¿Qué son los CETES y cómo funcionan?", minutes: 3 },
  { cat: "Inversión", title: "El S&P 500 explicado en 3 minutos", minutes: 3 },
  { cat: "Cripto", title: "Bitcoin sin miedo: lo básico", minutes: 4 },
  { cat: "Remesas", title: "Cómo aprovechar el tipo de cambio", minutes: 2 },
];

export function Education() {
  return (
    <section id="educacion" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-12 items-start">
        <Reveal>
          <p className="text-sm font-semibold text-accent uppercase tracking-wider">
            Educación financiera
          </p>
          <h2 className="mt-2 font-heading font-bold text-3xl md:text-4xl text-primary tracking-tight">
            Aprende mientras usas tu dinero
          </h2>
          <p className="mt-4 text-lg text-ink-muted">
            Micro-lecciones de 2 a 4 minutos, en español claro. Sin jerga, sin
            venderte nada raro. Solo lo que necesitas saber.
          </p>
          <a
            href="#descarga"
            className="mt-6 inline-block text-primary font-semibold hover:underline"
          >
            Ver todo el contenido →
          </a>
        </Reveal>

        <ul className="space-y-3">
          {lessons.map((l, i) => (
            <Reveal
              as="li"
              key={l.title}
              delay={i * 0.08}
              className="rounded-2xl bg-surface border border-hairline p-4 flex items-center gap-4 hover:border-primary/40 hover:-translate-y-0.5 transition"
            >
              <div className="w-10 h-10 rounded-xl bg-accent-soft text-accent flex items-center justify-center font-heading font-bold tabular">
                {String(i + 1).padStart(2, "0")}
              </div>
              <div className="flex-1">
                <p className="text-[10px] uppercase tracking-wider text-ink-muted font-semibold">
                  {l.cat}
                </p>
                <p className="text-sm font-medium text-primary">{l.title}</p>
              </div>
              <span className="text-xs text-ink-muted tabular">
                {l.minutes} min
              </span>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
