import type { Metadata } from "next";
import { PlaceholderScreen } from "@/components/app/placeholder-screen";

export const metadata: Metadata = { title: "Cofre · Invertir" };

export default function Invertir() {
  return (
    <>
      <PlaceholderScreen
        title="Invertir · próximamente"
        icon="▲"
        description="Compra fracciones del S&P 500 y Bitcoin desde tu celular, sin comisiones ocultas."
        bullets={[
          "S&P 500 y ETFs en dólares desde $100",
          "Bitcoin al momento con precios claros",
          "Portafolio consolidado en un vistazo",
        ]}
        waitlistKey="invertir"
      />
      <p className="px-5 pb-24 text-[10px] text-ink-muted">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros.
      </p>
    </>
  );
}
