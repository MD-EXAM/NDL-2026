import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CopilotWidget } from "@/inventions/copilote/components/copilot-widget";

export const metadata: Metadata = {
  title: "Le Musée des possibles",
  description: "Un musée numérique des inventions passées et futures.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <CopilotWidget />
      </body>
    </html>
  );
}
