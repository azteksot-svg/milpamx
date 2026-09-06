import type { Metadata } from "next";
import InicioClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Inicio" };

export default function InicioPage() {
  return <InicioClient />;
}
