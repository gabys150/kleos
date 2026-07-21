import type { Metadata } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";

import { Providers } from "@/components/providers";

import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Portail client — Noesis Systems",
    template: "%s · Noesis Systems",
  },
  description:
    "Supervision, validation et paramétrage de votre stratégie de publication.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // Dark-only assumé : la classe est posée en dur, il n'y a pas de bascule de
    // thème dans ce produit.
    <html lang="fr" className={`dark ${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
