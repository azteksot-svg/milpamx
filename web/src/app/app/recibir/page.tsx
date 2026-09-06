import type { Metadata } from "next";
import RecibirClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Recibiste dinero" };

export default function RecibirPage() {
  return <RecibirClient />;
}
