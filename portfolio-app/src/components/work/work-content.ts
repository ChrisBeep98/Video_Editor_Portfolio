import { withBasePath } from "@/lib/asset-path";

export interface WorkProjectItem {
  id: string;
  index: string;
  /** Concise title displayed along the circular wheel */
  title: string;
  /** Left bottom metadata: editorial discipline */
  discipline: string;
  /** Center bottom metadata: craft / format tag */
  category: string;
  /** Production / reel year shown in top-right corner */
  year: string;
  /** Initial aspect ratio (width / height); automatically refined from loaded video metadata */
  aspectRatio: number;
  media: {
    src: string;
    alt: string;
    type: "image" | "video";
    poster?: string;
    videoSrc?: string;
  };
  /** Subtle fallback atmospheric tint aligned with the frame grade */
  backdropTint: string;
}

export interface WorkSectionContent {
  sectionTag: string;
  modalCloseLabel: string;
  placeholderBadge: string;
  projects: WorkProjectItem[];
}

export const WORK_CONTENT: WorkSectionContent = {
  sectionTag: "(02) — TRABAJO DESTACADO",
  modalCloseLabel: "CERRAR ✕",
  placeholderBadge: "CORTE EN PRUEBA",
  projects: [
    {
      id: "mente-podcast",
      index: "01",
      title: "Podcast",
      discipline: "ENTREVISTAS & PODCAST",
      category: "MOBILE · 9:16",
      year: "2026",
      aspectRatio: 9 / 16,
      media: {
        src: withBasePath("/media/work-05-entrevistas.webp"),
        poster: withBasePath("/media/work-05-entrevistas.webp"),
        videoSrc: "https://res.cloudinary.com/dnx0dmhq3/video/upload/v1797443951/Mente_Podcast_01_zm0acw.mp4",
        alt: "Clip editorial de podcast en formato vertical 9:16",
        type: "video",
      },
      backdropTint: "rgb(79 131 232 / 0.2)",
    },
    {
      id: "nodo-arquitectura",
      index: "02",
      title: "Arquitectura",
      discipline: "FILM CORPORATIVO",
      category: "DESKTOP · 16:9",
      year: "2026",
      aspectRatio: 16 / 9,
      media: {
        src: withBasePath("/media/work-01-corporativo.webp"),
        poster: withBasePath("/media/work-01-corporativo.webp"),
        videoSrc: "https://res.cloudinary.com/dnx0dmhq3/video/upload/v1797444027/Nodo_Arquitecture_01_euxr5d.mp4",
        alt: "Pieza de arquitectura en formato horizontal 16:9",
        type: "video",
      },
      backdropTint: "rgb(49 95 203 / 0.24)",
    },
    {
      id: "reel-01",
      index: "03",
      title: "Reel 01",
      discipline: "REELS CORTOS",
      category: "MOBILE · 9:16",
      year: "2026",
      aspectRatio: 9 / 16,
      media: {
        src: withBasePath("/media/work-03-reels.webp"),
        poster: withBasePath("/media/work-03-reels.webp"),
        videoSrc: "https://res.cloudinary.com/dnx0dmhq3/video/upload/v1797394050/Reel_01_Long-part_ml11vu.mp4",
        alt: "Reel corto dinámico en formato vertical 9:16",
        type: "video",
      },
      backdropTint: "rgb(242 204 92 / 0.2)",
    },
    {
      id: "reel-02",
      index: "04",
      title: "Reel 02",
      discipline: "CONTENIDO DE MARCA",
      category: "MOBILE · 9:16",
      year: "2026",
      aspectRatio: 9 / 16,
      media: {
        src: withBasePath("/media/work-02-marca.webp"),
        poster: withBasePath("/media/work-02-marca.webp"),
        videoSrc: "https://res.cloudinary.com/dnx0dmhq3/video/upload/v1797394030/Reel_02_Second-part_n3zzxe.mp4",
        alt: "Segunda pieza de reel corto en formato vertical 9:16",
        type: "video",
      },
      backdropTint: "rgb(145 174 255 / 0.22)",
    },
    {
      id: "corte-vertical",
      index: "05",
      title: "Montaje",
      discipline: "EDICIÓN VERTICAL",
      category: "MOBILE · 9:16",
      year: "2026",
      aspectRatio: 9 / 16,
      media: {
        src: withBasePath("/media/work-04-producto.webp"),
        poster: withBasePath("/media/work-04-producto.webp"),
        videoSrc: "https://res.cloudinary.com/dnx0dmhq3/video/upload/v1797394021/VID-20261117-WA0004_ha4cph.mp4",
        alt: "Pieza de montaje vertical en formato 9:16",
        type: "video",
      },
      backdropTint: "rgb(217 169 40 / 0.18)",
    },
  ],
};
