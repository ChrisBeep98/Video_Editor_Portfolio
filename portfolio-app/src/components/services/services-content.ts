export type ServiceBandTone = "paper" | "cobalt" | "amber" | "obsidian";

export type ServiceBandAlignment =
  | "split"
  | "indent-left"
  | "offset-right"
  | "split-stagger";

export interface ServiceSummaryPart {
  text: string;
  bold?: boolean;
}

export interface ServiceBandItem {
  id: string;
  index: string;
  tone: ServiceBandTone;
  alignment: ServiceBandAlignment;
  leftWord: string;
  rightWord: string;
  communicates: string;
  formatBadge: string;
  summaryParts: ServiceSummaryPart[];
  deliverables: string[];
}

export interface ServicesContent {
  eyebrow: string;
  specsMeta: string;
  bands: ServiceBandItem[];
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
      formatBadge: "MONTAJE & RITMO",
      summaryParts: [
        { text: "Cortes precisos, " },
        { text: "ritmo y arquitectura narrativa", bold: true },
        { text: " para " },
        { text: "films corporativos, reels", bold: true },
        { text: " de Instagram/TikTok y piezas de turismo." },
      ],
      deliverables: [
        "Films Corporativos",
        "Reels · TikTok",
        "Turismo & Viajes",
      ],
    },
    {
      id: "edicion-dinamica",
      index: "02",
      tone: "cobalt",
      alignment: "indent-left",
      leftWord: "EDICIÓN",
      rightWord: "DINÁMICA",
      communicates: "Animación gráfica y elementos visuales",
      formatBadge: "ANIMACIÓN & REELS",
      summaryParts: [
        { text: "Cortes ágiles, " },
        { text: "tipografía cinética", bold: true },
        { text: " y elementos visuales diseñados para " },
        { text: "sostener la retención", bold: true },
        { text: " desde el primer segundo." },
      ],
      deliverables: [
        "Animación Gráfica",
        "Elementos Visuales",
        "Retención Vertical",
      ],
    },
    {
      id: "etalonaje-color",
      index: "03",
      tone: "amber",
      alignment: "offset-right",
      leftWord: "ETALONAJE",
      rightWord: "Y COLOR",
      communicates: "Tratamiento y coherencia cromática",
      formatBadge: "COLOR 4K",
      summaryParts: [
        { text: "Balance tonal, " },
        { text: "carácter cinematográfico", bold: true },
        { text: " y " },
        { text: "consistencia visual plano a plano", bold: true },
        { text: " respetando la luz original de cada rodaje." },
      ],
      deliverables: [
        "Coherencia Cromática",
        "Estilo Cinematográfico",
        "Etalonaje 4K",
      ],
    },
    {
      id: "diseno-sonoro",
      index: "04",
      tone: "obsidian",
      alignment: "split-stagger",
      leftWord: "DISEÑO",
      rightWord: "SONORO",
      communicates: "Diseño sonoro y construcción de atmósfera",
      formatBadge: "ATMÓSFERA",
      summaryParts: [
        { text: "Capas ambientales, " },
        { text: "transiciones sonoras", bold: true },
        { text: " y textura acústica que dan " },
        { text: "peso físico y pulso emocional", bold: true },
        { text: " a cada corte." },
      ],
      deliverables: [
        "Diseño Sonoro",
        "Atmósfera & Texturas",
        "Dinámica de Corte",
      ],
    },
    {
      id: "direccion-creativa",
      index: "05",
      tone: "paper",
      alignment: "split",
      leftWord: "DIRECCIÓN",
      rightWord: "CREATIVA",
      communicates: "Dirección visual y concepto creativo",
      formatBadge: "CONCEPTO",
      summaryParts: [
        { text: "Criterio visual de inicio a fin:", bold: true },
        { text: " desde la idea y el lenguaje estético hasta el " },
        { text: "montaje final", bold: true },
        { text: " para marcas y creadores." },
      ],
      deliverables: [
        "Concepto Creativo",
        "Dirección Visual",
        "Montaje Integral",
      ],
    },
  ],
};
