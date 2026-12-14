import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Jost, Six_Caps } from "next/font/google";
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

const jost = Jost({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-slate",
  display: "swap",
  fallback: ["Poppins", "Arial", "sans-serif"],
});

const sixCaps = Six_Caps({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-credits",
  display: "swap",
  fallback: ["Arial Narrow", "sans-serif"],
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-clean",
  display: "swap",
  fallback: ["system-ui", "sans-serif"],
});

export const metadata: Metadata = {
  title: "Christian Sandoval — Independent Video Editor",
  description:
    "Corporate films, brand stories and short-form content crafted through precise editing and cinematic visual storytelling.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${harmera.variable} ${jost.variable} ${sixCaps.variable} ${inter.variable}`}
      >
        <SmoothScrollProvider />
        {children}
      </body>
    </html>
  );
}
