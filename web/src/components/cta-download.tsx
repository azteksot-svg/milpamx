export function CtaDownload() {
  return (
    <section id="descarga" className="py-20 md:py-28 bg-primary text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="font-heading font-bold text-3xl md:text-5xl tracking-tight">
            Tu dinero, <span className="text-accent">en un solo lugar.</span>
          </h2>
          <p className="mt-5 text-lg text-white/70 max-w-md">
            Descarga Cofre gratis y empieza en menos de 5 minutos. Sin
            comisiones ocultas, sin sorpresas.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#"
              className="inline-flex items-center gap-3 rounded-2xl bg-white text-primary px-5 py-3 hover:bg-white/90 transition"
            >
              <span className="text-2xl leading-none"></span>
              <span className="text-left">
                <span className="block text-[10px] uppercase tracking-wider opacity-60">
                  Descárgalo en
                </span>
                <span className="block font-semibold text-sm">App Store</span>
              </span>
            </a>
            <a
              href="#"
              className="inline-flex items-center gap-3 rounded-2xl bg-white text-primary px-5 py-3 hover:bg-white/90 transition"
            >
              <span className="text-2xl leading-none">▶</span>
              <span className="text-left">
                <span className="block text-[10px] uppercase tracking-wider opacity-60">
                  Consíguelo en
                </span>
                <span className="block font-semibold text-sm">Google Play</span>
              </span>
            </a>
          </div>
          <div className="mt-4">
            <a
              href="/app"
              className="text-sm text-white/80 hover:text-white underline decoration-white/30 hover:decoration-white"
            >
              Probar demo en el navegador →
            </a>
          </div>
        </div>

        <div className="flex md:justify-end">
          <div className="rounded-3xl bg-white p-6 text-center">
            <div className="w-48 h-48 bg-primary rounded-2xl grid grid-cols-8 grid-rows-8 gap-0.5 p-3">
              {Array.from({ length: 64 }).map((_, i) => {
                const on = (i * 37 + 13) % 3 !== 0;
                return (
                  <div
                    key={i}
                    className={on ? "bg-accent" : "bg-primary"}
                  />
                );
              })}
            </div>
            <p className="mt-4 text-sm font-medium text-primary">
              Escanea con tu celular
            </p>
            <p className="text-xs text-ink-muted">y descarga la app</p>
          </div>
        </div>
      </div>
    </section>
  );
}
