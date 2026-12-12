import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "@/styles/globals.css";
import { AppProvider } from "@/lib/store";
import { Header } from "@/components/layout/Header";
import { ActionBar } from "@/components/layout/ActionBar";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "IronCoach — Hierro absorbible para tu bebé",
  description:
    "Planner nutricional inteligente de alimentación, suplementación y presupuesto para combatir la anemia infantil en Perú.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-buttons="solid"
      className={`${jakarta.variable} ${inter.variable} ${jetbrains.variable}`}
    >
      <body className="min-h-dvh bg-g-main text-ink flex flex-col">
        <AppProvider>
          <Header />
          <main className="flex-1 w-full max-w-[480px] mx-auto px-6 pt-6 pb-24">
            {children}
            <p className="mt-8 pt-4 border-t border-[rgba(26,31,28,0.1)] text-[13px] text-muted text-center">
              Estimación nutricional orientativa basada en la Tabla Peruana de Alimentos (INS). No diagnostica anemia ni reemplaza la indicación médica.
            </p>
          </main>
          <ActionBar />
        </AppProvider>
      </body>
    </html>
  );
}
