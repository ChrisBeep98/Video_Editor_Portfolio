export type ServiceBandTone = "paper" | "cobalt" | "amber" | "obsidian";

export type ServiceBandAlignment =
  | "split"
  | "indent-left"
  | "offset-right"
  | "split-stagger";

export interface ServiceBandItem {
  id: string;
  index: string;
  tone: ServiceBandTone;
  alignment: ServiceBandAlignment;
  leftWord: string;
  rightWord: string;
  communicates: string;
  tag: string;
  formatBadge: string;
  summary: string;
  deliverables: string[];
  actionLabel: string;
  actionHref: string;
}

export interface ServicesContent {
  eyebrow: string;
  specsMeta: string;
  bands: ServiceBandItem[];
  footerTagline: string;
  footerCue: string;
}

export const SERVICES_CONTENT: ServicesContent = {
  eyebrow: "(03) — SERVICIOS & CAPACIDADES",
  specsMeta: "CAPACIDAD / QUÉ COMUNICA",
  bands: [
    {
      id: "edicion-video",
      index: "01",
      tone: "paper",
      alignment: "split",
      leftWord: "EDICIÓN",
      rightWord: "DE VIDEO",
      communicates: "Montaje, ritmo y estructura narrativa",
      tag: "CAPACIDAD 01",
      formatBadge: "MONTAJE & RITMO",
      summary:
        "Cortes precisos, ritmo y arquitectura narrativa para films corporativos, reels de Instagram/TikTok y piezas de turismo.",
      deliverables: [
        "Films Corporativos",
        "Reels · TikTok",
        "Turismo & Viajes",
      ],
      actionLabel: "Ver trabajo en Reel ↑",
      actionHref: "#work",
    },
    {
      id: "edicion-dinamica",
      index: "02",
      tone: "cobalt",
      alignment: "indent-left",
      leftWord: "EDICIÓN",
      rightWord: "DINÁMICA",
      communicates: "Animación gráfica y elementos visuales",
      tag: "CAPACIDAD 02",
      formatBadge: "ANIMACIÓN & REELS",
      summary:
        "Cortes ágiles, tipografía cinética y elementos visuales diseñados para sostener la retención desde el primer segundo.",
      deliverables: [
        "Animación Gráfica",
        "Elementos Visuales",
        "Retención Vertical",
      ],
      actionLabel: "Ver piezas en Reel ↑",
      actionHref: "#work",
    },
    {
      id: "etalonaje-color",
      index: "03",
      tone: "amber",
      alignment: "offset-right",
      leftWord: "ETALONAJE",
      rightWord: "Y COLOR",
      communicates: "Tratamiento y coherencia cromática",
      tag: "CAPACIDAD 03",
      formatBadge: "COLOR 4K",
      summary:
        "Balance tonal, carácter cinematográfico y consistencia visual plano a plano respetando la luz original de cada rodaje.",
      deliverables: [
        "Coherencia Cromática",
        "Estilo Cinematográfico",
        "Etalonaje 4K",
      ],
      actionLabel: "Explorar color ↑",
      actionHref: "#work",
    },
    {
      id: "diseno-sonoro",
      index: "04",
      tone: "obsidian",
      alignment: "split-stagger",
      leftWord: "DISEÑO",
      rightWord: "SONORO",
      communicates: "Diseño sonoro y construcción de atmósfera",
      tag: "CAPACIDAD 04",
      formatBadge: "ATMÓSFERA",
      summary:
        "Capas ambientales, transiciones sonoras y textura acústica que dan peso físico y pulso emocional a cada corte.",
      deliverables: [
        "Diseño Sonoro",
        "Atmósfera & Texturas",
        "Dinámica de Corte",
      ],
      actionLabel: "Escuchar en Reel ↑",
      actionHref: "#work",
    },
    {
      id: "direccion-creativa",
      index: "05",
      tone: "paper",
      alignment: "split",
      leftWord: "DIRECCIÓN",
      rightWord: "CREATIVA",
      communicates: "Dirección visual y concepto creativo",
      tag: "CAPACIDAD 05",
      formatBadge: "CONCEPTO",
      summary:
        "Criterio visual de inicio a fin: desde la idea y el lenguaje estético hasta el montaje final para marcas y creadores.",
      deliverables: [
        "Concepto Creativo",
        "Dirección Visual",
        "Montaje Integral",
      ],
      actionLabel: "Agendar proyecto →",
      actionHref: "#contact",
    },
  ],
  footerTagline:
    "Corporativos, Reels/TikTok, Turismo y edición dinámica con dirección integral.",
  footerCue: "05 CAPACIDADES · TOCA PARA EXPLORAR",
};
