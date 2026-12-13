export interface ProcessStep {
  index: string;
  title: string;
  details: string;
  closing: string;
}

export interface ProcessContent {
  headlineLines: [string, string];
  ctaLabel: string;
  ctaHref: string;
  backgroundImage: {
    src: string;
    alt: string;
  };
  steps: ProcessStep[];
}

export const PROCESS_CONTENT: ProcessContent = {
  headlineLines: ["MI", "PROCESO"],
  ctaLabel: "Explorar proyectos",
  ctaHref: "#work",
  backgroundImage: {
    src: "/media/process-bts-still.jpg",
    alt: "Escena nocturna de rodaje cinematográfico con iluminación cálida, C-stand y difusor softbox",
  },
  steps: [
    {
      index: "01",
      title: "DISCOVER",
      details: "Brief, objetivos, audiencia y dirección creativa.",
      closing: "Entender qué queremos comunicar.",
    },
    {
      index: "02",
      title: "STORY",
      details: "Selección de material, narrativa y estructura.",
      closing: "Encontrar la historia que merece ser contada.",
    },
    {
      index: "03",
      title: "EDIT",
      details: "Montaje, ritmo, transiciones y motion graphics.",
      closing: "Construir la experiencia visual.",
    },
    {
      index: "04",
      title: "REFINE",
      details: "Color grading, sound design y detalles finales.",
      closing: "Perfeccionar cada elemento.",
    },
    {
      index: "05",
      title: "DELIVER",
      details: "Exportación, formatos y entrega final.",
      closing: "La pieza lista para su plataforma.",
    },
  ],
};
