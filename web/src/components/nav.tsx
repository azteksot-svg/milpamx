import { Logo } from "./logo";

export function Nav() {
  return (
    <header className="sticky top-0 z-40 bg-bg/70 backdrop-blur-md border-b border-hairline/60">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 h-16 flex items-center justify-between">
        <Logo />
        <nav className="hidden md:flex items-center gap-8 text-sm text-ink-muted">
          <a href="#features" className="hover:text-primary">Producto</a>
          <a href="#ahorro" className="hover:text-primary">Ahorro</a>
          <a href="#referidos" className="hover:text-primary">Referidos</a>
          <a href="#educacion" className="hover:text-primary">Educación</a>
        </nav>
        <div className="flex items-center gap-2">
          <a
            href="/app"
            className="rounded-full bg-primary text-white text-sm font-medium px-4 py-2 hover:bg-primary-light transition-colors shadow-sm shadow-primary/10"
          >
            Prueba la app
          </a>
          <a
            href="#descarga"
            className="hidden sm:inline-flex rounded-full border border-primary/20 text-primary text-sm font-medium px-4 py-2 hover:bg-primary/5 transition-colors"
          >
            Descargar
          </a>
        </div>
      </div>
    </header>
  );
}
