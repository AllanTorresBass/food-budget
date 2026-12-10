import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Sans } from "next/font/google";
import { AppShell } from "@/components/app-shell";
import { ToastProvider } from "@/components/toast";
import { CostingProvider } from "@/lib/data/costing-store";
import "./globals.css";

const ui = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-ui",
});

const figures = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-figures",
});

export const metadata: Metadata = {
  title: {
    default: "Food Budget — Costear para crecer",
    template: "%s · Food Budget",
  },
  description:
    "Plataforma de costeo gastronómico: insumos, rendimiento, fichas técnicas, precio por canal y auditoría teórico vs real.",
  applicationName: "Food Budget",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f4f7f4" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1612" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es" className="bg-background">
      <body className={`${ui.variable} ${figures.variable} antialiased`}>
        <CostingProvider>
          <ToastProvider>
            <AppShell>{children}</AppShell>
          </ToastProvider>
        </CostingProvider>
      </body>
    </html>
  );
}
