import type { Metadata } from "next";
import EnviarClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Enviar remesa" };

export default function EnviarPage() {
  return <EnviarClient />;
}
