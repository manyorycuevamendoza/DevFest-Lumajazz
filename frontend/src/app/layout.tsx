import type { Metadata } from "next";
import {
  Instrument_Sans,
  Plus_Jakarta_Sans,
  Spline_Sans_Mono,
} from "next/font/google";
import "@/styles/globals.css";
import { AppProvider } from "@/lib/store";
import { BottomNav } from "@/components/layout/BottomNav";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-instrument",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
});

const splineSansMono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["600"],
  variable: "--font-spline-mono",
});

export const metadata: Metadata = {
  title: "IronCoach — Nutrición Materno-Infantil",
  description:
    "Asistente nutricional inteligente para maximizar el hierro absorbible y prevenir la anemia infantil en Perú.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${instrumentSans.variable} ${plusJakartaSans.variable} ${splineSansMono.variable}`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="bg-background text-foreground font-body antialiased">
        <AppProvider>
          {children}
          <BottomNav />
        </AppProvider>
      </body>
    </html>
  );
}
