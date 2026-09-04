export function FoundingOffer() {
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rounded-3xl border-2 border-accent bg-accent-soft/40 p-8 md:p-12 flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="flex-1">
            <span className="inline-flex items-center gap-2 rounded-full bg-accent text-primary text-xs font-bold uppercase tracking-wider px-3 py-1">
              🎉 Oferta de fundador · por tiempo limitado
            </span>
            <h2 className="mt-4 font-heading font-bold text-2xl md:text-3xl text-primary tracking-tight">
              Los primeros 10,000 usuarios reciben beneficios de por vida
            </h2>
            <ul className="mt-4 grid sm:grid-cols-2 gap-x-6 gap-y-2 text-sm text-ink">
              <li className="flex gap-2">
                <span className="text-success font-bold">✓</span>
                Comisión de envío fija a $0.99 USD
              </li>
              <li className="flex gap-2">
                <span className="text-success font-bold">✓</span>
                Doble recompensa en cada referido
              </li>
              <li className="flex gap-2">
                <span className="text-success font-bold">✓</span>
                Tarjeta física gratis
              </li>
              <li className="flex gap-2">
                <span className="text-success font-bold">✓</span>
                Acceso anticipado a nuevos activos
              </li>
            </ul>
          </div>
          <a
            href="#descarga"
            className="shrink-0 rounded-2xl bg-primary text-white font-semibold px-6 py-4 hover:bg-primary-light transition"
          >
            Quiero ser fundador
          </a>
        </div>
      </div>
    </section>
  );
}
