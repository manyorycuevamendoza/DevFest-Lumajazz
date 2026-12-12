import type { Metadata } from "next";
import "@/styles/globals.css";
import { AppProvider } from "@/lib/store";

export const metadata: Metadata = {
  title: "HierroPi — Más hierro hoy, más futuro mañana.",
  description:
    "Asistente nutricional inteligente para maximizar el hierro absorbible y prevenir la anemia infantil en Perú.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700&family=Spline+Sans+Mono:wght@600&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="bg-light-surface text-light-on-surface font-body antialiased">
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  );
}
