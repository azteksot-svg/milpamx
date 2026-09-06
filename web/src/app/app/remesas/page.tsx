import type { Metadata } from "next";
import RemesasClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Remesas" };

export default function RemesasPage() {
  return <RemesasClient />;
}
