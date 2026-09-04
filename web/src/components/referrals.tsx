import { Reveal } from "./motion/reveal";

export function Referrals() {
  return (
    <section id="referidos" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="rounded-[32px] bg-gradient-to-br from-primary to-primary-light text-white p-8 md:p-14 relative overflow-hidden">
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <p className="text-sm font-semibold text-accent uppercase tracking-wider">
                Programa de referidos
              </p>
              <h2 className="mt-2 font-heading font-bold text-3xl md:text-4xl tracking-tight">
                Invita a tu familia,
                <br />
                <span className="text-accent">ganan los dos.</span>
              </h2>
              <p className="mt-4 text-white/70 max-w-md">
                Por cada persona que invites y complete su primer depósito, tú
                recibes $200 MXN y ella también. Así de fácil.
              </p>
              <a
                href="#descarga"
                className="mt-6 inline-block rounded-2xl bg-accent text-primary font-semibold px-6 py-3 hover:bg-accent/90 transition"
              >
                Consigue tu código
              </a>
            </div>

            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { label: "Tú ganas", amount: "$200", note: "por cada invitación" },
                { label: "Ella gana", amount: "$200", note: "al abrir su cuenta" },
                { label: "Bono", amount: "$1,000", note: "al llegar a 5 referidos" },
              ].map((c) => (
                <div
                  key={c.label}
                  className="rounded-2xl bg-white/10 border border-white/10 p-4 backdrop-blur"
                >
                  <p className="text-[10px] uppercase tracking-wider text-white/60 font-semibold">
                    {c.label}
                  </p>
                  <p className="mt-2 font-heading font-bold text-2xl text-accent tabular">
                    {c.amount}
                  </p>
                  <p className="text-[10px] text-white/60 mt-1">{c.note}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
