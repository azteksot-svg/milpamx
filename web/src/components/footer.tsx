import { Logo } from "./logo";

export function Footer() {
  return (
    <footer className="bg-bg border-t border-hairline">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-14">
        <div className="grid md:grid-cols-4 gap-10">
          <div className="md:col-span-2">
            <Logo />
            <p className="mt-4 text-sm text-ink-muted max-w-sm">
              Cofre es una cuenta digital, no es un banco. Trabajamos con
              instituciones financieras aliadas reguladas en México.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider">
              Producto
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><a href="#features" className="hover:text-primary">Remesas</a></li>
              <li><a href="#ahorro" className="hover:text-primary">CETES</a></li>
              <li><a href="#features" className="hover:text-primary">S&P 500</a></li>
              <li><a href="#features" className="hover:text-primary">Bitcoin</a></li>
              <li><a href="#features" className="hover:text-primary">Tarjeta</a></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold text-primary uppercase tracking-wider">
              Empresa
            </p>
            <ul className="mt-3 space-y-2 text-sm text-ink-muted">
              <li><a href="#" className="hover:text-primary">Sobre Cofre</a></li>
              <li><a href="#" className="hover:text-primary">Prensa</a></li>
              <li><a href="#" className="hover:text-primary">Trabaja con nosotros</a></li>
              <li><a href="#" className="hover:text-primary">Soporte</a></li>
              <li><a href="#" className="hover:text-primary">Contacto</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-hairline text-xs text-ink-muted space-y-3">
          <p>
            <strong className="text-ink">Aviso de riesgo:</strong> Invertir
            conlleva riesgos, incluyendo la posible pérdida del capital. Los
            rendimientos pasados no garantizan resultados futuros. La tasa de
            CETES es referencial y puede variar. Bitcoin y otros activos
            digitales son altamente volátiles.
          </p>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p>© {new Date().getFullYear()} Cofre. Todos los derechos reservados.</p>
            <div className="flex gap-5">
              <a href="#" className="hover:text-primary">Términos</a>
              <a href="#" className="hover:text-primary">Privacidad</a>
              <a href="#" className="hover:text-primary">Avisos legales</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
