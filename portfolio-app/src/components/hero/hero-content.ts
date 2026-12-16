import { withBasePath } from "@/lib/asset-path";

export interface HeroNavItem {
  index: string;
  label: string;
  href: string;
}

export interface HeroCopySegment {
  text: string;
  highlight?: boolean;
}

export interface HeroContent {
  wordmarkLines: [string, string, string];
  nav: HeroNavItem[];
  headerCta: {
    label: string;
    href: string;
  };
  timelineTicks: string[];
  timecodeRec: string;
  servicesLabel: string;
  services: string[];
  reelMeta: string;
  introCard: {
    title: string;
    subtitle: string;
    thumbSrc: string;
  };
  supportingSegments: HeroCopySegment[];
  headlineText: string;
  mobileSlate: {
    eyebrow: string;
    titleLines: [string, string];
    credits: [string, string][];
  };
  media: {
    src: string;
    alt: string;
    poster: string;
    type: "image" | "video";
  };
}

export const HERO_CONTENT: HeroContent = {
  wordmarkLines: ["Christian", "Sandoval", "Moná"],
  nav: [
    { index: "01", label: "Trabajo", href: "#work" },
    { index: "02", label: "Reels", href: "#reels" },
    { index: "03", label: "Servicios", href: "#services" },
    { index: "04", label: "Sobre mí", href: "#about" },
  ],
  headerCta: {
    label: "Agendar llamada",
    href: "#contact",
  },
  timelineTicks: ["00:00", "00:30", "01:00", "01:30", "02:00"],
  timecodeRec: "REC 00:14:08:00",
  servicesLabel: "(01) — SERVICIOS",
  services: [
    "Films Corporativos",
    "Contenido de Marca",
    "Reels Cortos",
    "Videos de Producto",
    "Entrevistas",
  ],
  reelMeta: "(EST. 2026 — REEL V1.0)",
  introCard: {
    title: "Hola, soy Christian",
    subtitle: "Editor & Colorista",
    thumbSrc: withBasePath("/media/hero-reel.webp"),
  },
  supportingSegments: [
    { text: "Edición cinematográfica", highlight: true },
    { text: " para marcas y creadores — ", highlight: false },
    { text: "films corporativos y formato corto,", highlight: true },
    { text: " editados para ", highlight: false },
    { text: "retención", highlight: true },
    { text: " y etalonados como ", highlight: false },
    { text: "cine.", highlight: true },
  ],
  headlineText: "FRAME A FRAME",
  mobileSlate: {
    eyebrow: "EDITOR & COLORISTA",
    titleLines: ["FRAME", "A FRAME"],
    credits: [
      ["EDICIÓN DE CINE", "MARCAS Y CREADORES"],
      ["FILMS CORPORATIVOS", "FORMATO CORTO"],
      ["PARA RETENCIÓN", "ETALONADO COMO CINE"],
    ],
  },
  media: {
    src: withBasePath("/media/hero-cinema-still.webp"),
    alt: "Fotograma cinematográfico en 35mm con iluminación ámbar direccional y sombras azul profundo",
    poster: withBasePath("/media/hero-cinema-still.webp"),
    type: "image",
  },
};

export const HEADLINE_PRESETS: string[] = [
  "FRAME A FRAME",
  "CORTE PRECISO",
  "LUZ Y MONTAJE",
  "SECUENCIA VIVA",
  "HISTORIA VIVA",
  "OBRA EN CORTE",
  "CINE SIN PAUSA",
  "EDICIÓN PURA",
];
