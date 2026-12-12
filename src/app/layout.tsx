import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "VeriMilestone AI — Smart Escrow, Scope-Creep Guard & Automated Deliverable Verification",
  description: "Platform escrow cerdas, penjaga scope-creep, dan verifikasi deliverable berbasis AI untuk freelancer, agensi, dan klien di Indonesia.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className="h-full antialiased light">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[#F5F7FB] text-slate-900 selection:bg-emerald-100 selection:text-emerald-900">
        {children}
      </body>
    </html>
  );
}
