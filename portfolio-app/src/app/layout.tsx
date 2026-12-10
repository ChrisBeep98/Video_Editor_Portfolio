import type { Metadata } from "next";
import type { ReactNode } from "react";
import localFont from "next/font/local";
import "lenis/dist/lenis.css";
import "./globals.css";
import { SmoothScrollProvider } from "@/components/providers/smooth-scroll-provider";

const harmera = localFont({
  src: "./fonts/Harmera.otf",
  variable: "--font-display",
  display: "swap",
  weight: "400",
  fallback: ["Poppins", "Arial", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Video Editor Portfolio",
  description: "Portfolio de edición de video.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <body className={harmera.variable}>
        <SmoothScrollProvider />
        {children}
      </body>
    </html>
  );
}
