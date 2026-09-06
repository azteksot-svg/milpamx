import type { Metadata } from "next";
import ConfirmacionClient from "./_client";

export const metadata: Metadata = { title: "Cofre · ¡Listo!" };

export default function ConfirmacionPage() {
  return <ConfirmacionClient />;
}
