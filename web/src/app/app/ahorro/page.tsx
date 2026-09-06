import type { Metadata } from "next";
import AhorroClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Ahorro" };

export default function AhorroPage() {
  return <AhorroClient />;
}
