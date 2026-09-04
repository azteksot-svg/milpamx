import { Reveal } from "./motion/reveal";

const quotes = [
  {
    name: "María Elena",
    city: "Guadalajara, JAL",
    initials: "ME",
    tint: "bg-action-soft text-action",
    quote:
      "Mi hijo me manda desde Chicago y con Cofre aparto una parte en CETES sin pensarlo. Antes se me iba todo en el súper.",
  },
  {
    name: "Diego",
    city: "Ciudad de México",
    initials: "DR",
    tint: "bg-accent-soft text-accent",
    quote:
      "Llevo 6 meses invirtiendo $500 al mes en VOO. Nunca pensé que meterle al S&P 500 fuera tan fácil desde el celular.",
  },
  {
    name: "Sofía",
    city: "Los Ángeles, CA",
    initials: "SG",
    tint: "bg-primary/10 text-primary",
    quote:
      "Mando dinero a mi mamá y a mi hermana en dos toques. Y con la tarjeta Cofre pago aquí en LA sin comisión.",
  },
];

export function Testimonials() {
  return (
    <section className="py-20 md:py-28 bg-surface border-y border-hairline">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold text-action uppercase tracking-wider">
            Lo que dicen nuestros usuarios
          </p>
          <h2 className="mt-2 font-heading font-bold text-3xl md:text-4xl text-primary tracking-tight">
            Hecho por y para la comunidad
          </h2>
        </Reveal>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {quotes.map((q, i) => (
            <Reveal key={q.name} delay={i * 0.1}>
              <figure className="rounded-3xl bg-bg border border-hairline p-6 hover:shadow-lg hover:-translate-y-1 transition h-full">
                <blockquote className="text-ink leading-relaxed">
                  <span className="text-accent text-2xl font-heading leading-none">
                    &ldquo;
                  </span>
                  {q.quote}
                </blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <div
                    className={`w-11 h-11 rounded-full ${q.tint} flex items-center justify-center font-heading font-semibold`}
                  >
                    {q.initials}
                  </div>
                  <div>
                    <p className="font-semibold text-primary text-sm">{q.name}</p>
                    <p className="text-xs text-ink-muted">{q.city}</p>
                  </div>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
