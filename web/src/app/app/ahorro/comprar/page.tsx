import type { Metadata } from "next";
import ComprarClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Comprar CETES" };

export default function ComprarPage() {
  return <ComprarClient />;
}
