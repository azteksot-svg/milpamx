import type { Metadata } from "next";
import { Poppins, Inter } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Cofre — Tu dinero, en un solo lugar",
  description:
    "Recibe remesas, ahorra en CETES e invierte en el S&P 500 y Bitcoin. Todo desde una sola app hecha para ti.",
  openGraph: {
    title: "Cofre — Tu dinero, en un solo lugar",
    description:
      "Recibe remesas, ahorra en CETES e invierte en el S&P 500 y Bitcoin desde una sola app.",
    locale: "es_MX",
    type: "website",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es-MX"
      className={`${poppins.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
