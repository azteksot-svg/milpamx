import type { Metadata } from "next";
import TuClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Tu perfil" };

export default function TuPage() {
  return <TuClient />;
}
