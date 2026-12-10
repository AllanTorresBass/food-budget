import type { Metadata } from "next";
import { Fraunces, Source_Sans_3 } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { CostingProvider } from "@/lib/costing-context";
import "./globals.css";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const body = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: "Food Budget — Costear para crecer",
  description:
    "Plataforma de costeo gastronómico: insumos, rendimiento, fichas técnicas, precio por canal y auditoría teórico vs real.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body className={`${display.variable} ${body.variable} antialiased`}>
        <CostingProvider>
          <AppShell>{children}</AppShell>
        </CostingProvider>
      </body>
    </html>
  );
}
