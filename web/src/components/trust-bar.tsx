export function TrustBar() {
  const badges = [
    { icon: "🇲🇽", label: "Operamos bajo Ley Fintech" },
    { icon: "🔒", label: "Cifrado de grado bancario" },
    { icon: "🪪", label: "Verificación biométrica" },
    { icon: "🤝", label: "Aliados regulados por CNBV" },
  ];
  return (
    <section className="border-y border-hairline bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-4">
        {badges.map((b) => (
          <div
            key={b.label}
            className="flex items-center gap-3 text-sm text-ink-muted"
          >
            <span className="text-xl">{b.icon}</span>
            <span>{b.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
