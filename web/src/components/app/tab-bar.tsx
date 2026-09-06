"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const TABS = [
  { key: "inicio",   label: "Inicio",   icon: "◉", href: "/app/inicio"   },
  { key: "remesas",  label: "Remesas",  icon: "↔", href: "/app/remesas"  },
  { key: "ahorro",   label: "Ahorro",   icon: "◈", href: "/app/ahorro"   },
  { key: "invertir", label: "Invertir", icon: "▲", href: "/app/invertir" },
  { key: "tu",       label: "Tú",       icon: "☺", href: "/app/tu"       },
];

export function TabBar() {
  const pathname = usePathname();
  const params = useSearchParams();

  // Hide on login and on advanced enviar steps
  if (pathname === "/app") return null;
  if (pathname === "/app/enviar" && (params.get("step") === "2" || params.get("step") === "3")) return null;

  return (
    <nav className="absolute bottom-0 inset-x-0 bg-surface/95 backdrop-blur border-t border-hairline">
      <ul className="grid grid-cols-5">
        {TABS.map((t) => {
          const active = pathname.startsWith(t.href);
          return (
            <li key={t.key}>
              <Link
                href={t.href}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
                  active ? "text-primary" : "text-ink-muted"
                }`}
              >
                <span className={`text-lg ${active ? "text-primary" : "text-ink-muted"}`}>
                  {t.icon}
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
