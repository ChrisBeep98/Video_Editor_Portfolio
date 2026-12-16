import { withBasePath } from "@/lib/asset-path";

export type ProcessCardKind =
  | "import"
  | "sound"
  | "edit"
  | "enhance"
  | "color"
  | "motion"
  | "delivery";

export type ProcessSoundTrackId = "musica" | "ambiente" | "foley" | "sfx";

export interface ProcessSoundTrackSpec {
  id: ProcessSoundTrackId;
  label: string;
  pillLabel: string;
  badge: string;
  timecode: string;
  playheadPct: number;
  scrubberPct: number;
}

export type ProcessImportTab = "Vídeos" | "Imágenes" | "Audio";

export type ProcessImportSlotClass =
  | "importSlot1"
  | "importSlot2"
  | "importSlot3"
  | "importSlot4"
  | "importSlot5"
  | "importSlot6"
  | "importSlot7"
  | "importSlot8";

export interface ProcessImportTileSpec {
  id: string;
  slotClass: ProcessImportSlotClass;
  src: string;
  alt: string;
}

export interface ProcessStepItem {
  id: ProcessCardKind;
  index: string;
  title: string;
  description: string;
}

export type ProcessStep = ProcessStepItem;

export interface ProcessSliderSpec {
  id: string;
  label: string;
  defaultValue: number;
  activeDiamond?: boolean;
  showArrows?: boolean;
}

export interface ProcessTrackClip {
  id: string;
  icon: "text" | "carousel" | "audio";
  label: string;
  offsetClass: "clipA" | "clipB" | "clipC";
}

export interface ProcessColorLookPreset {
  id: "original" | "frio" | "calido" | "teal" | "nocturno";
  label: string;
  filter: string;
}

export interface ProcessColorWheelSpec {
  id: "sombras" | "medios" | "luces";
  label: string;
  hueAngle: number;
}

export interface ProcessMotionLayerSpec {
  id: string;
  glyph: "text" | "anim" | "transition" | "fx";
  label: string;
}

export type ProcessDeliveryPresetId = "master" | "web" | "social";

export interface ProcessDeliveryPreset {
  id: ProcessDeliveryPresetId;
  title: string;
  ratio: "16:9" | "9:16";
  badge: string;
  codec: string;
  resolution: string;
  fps: string;
  quality: string;
  fileName: string;
  sizeLabel: string;
  formatIdx: number;
  resolutionIdx: number;
  fpsIdx: number;
  qualityIdx: number;
}

export interface ProcessDeliverySettingSpec {
  label: string;
  options: readonly string[];
}

export interface ProcessContent {
  eyebrow: string;
  headline: string;
  subtitle: string;
  steps: ProcessStepItem[];
  importSuite: {
    tabs: readonly ProcessImportTab[];
    tiles: readonly ProcessImportTileSpec[];
  };
  soundSuite: {
    heroWaveSrc: string;
    heroWaveAlt: string;
    rippleThumbSrc: string;
    rippleThumbAlt: string;
    timecode: string;
    durationLabel: string;
    durationValue: string;
    durationUnit: string;
    rulerMarks: readonly string[];
    tracks: readonly ProcessSoundTrackSpec[];
  };
  timeline: {
    timecode: string;
    durationLabel: string;
    durationValue: string;
    durationUnit: string;
    rulerMarks: readonly string[];
    clips: ProcessTrackClip[];
    filmstripSrcs: readonly string[];
  };
  inspector: {
    title: string;
    subtitle: string;
    assets: readonly { src: string; alt: string }[];
    leftAction: string;
    rightAction: string;
    sliders: ProcessSliderSpec[];
  };
  colorSuite: {
    previewSrc: string;
    previewAlt: string;
    timecode: string;
    specBadge: string;
    wheels: readonly ProcessColorWheelSpec[];
    looks: readonly ProcessColorLookPreset[];
  };
  motionSuite: {
    previewGifSrc: string;
    previewGifAlt: string;
    timecode: string;
    playheadBadge: string;
    resolution: string;
    rulerMarks: readonly string[];
    params: readonly { label: string; value: string }[];
    layers: readonly ProcessMotionLayerSpec[];
  };
  deliverySuite: {
    previewSrc: string;
    previewVideoSrc: string;
    previewAlt: string;
    panelTitle: string;
    renderTitle: string;
    renderDoneTitle: string;
    defaultProgress: number;
    presets: readonly ProcessDeliveryPreset[];
    settings: {
      format: ProcessDeliverySettingSpec;
      resolution: ProcessDeliverySettingSpec;
      fps: ProcessDeliverySettingSpec;
      quality: ProcessDeliverySettingSpec;
    };
  };
}

export const PROCESS_CONTENT: ProcessContent = {
  eyebrow: "(04) — MI PROCESO",
  headline: "DE LA IDEA AL CORTE FINAL",
  subtitle:
    "De material bruto a pieza lista para publicar, en siete etapas claras.",
  steps: [
    {
      id: "import",
      index: "01",
      title: "Importar",
      description:
        "Reúno videos, fotografía, música y dirección creativa desde cualquier fuente, listos al instante.",
    },
    {
      id: "sound",
      index: "02",
      title: "Sound Design",
      description:
        "Diseño sonoro inmersivo. Música, ambientes, SFX y efectos sincronizados al frame.",
    },
    {
      id: "edit",
      index: "03",
      title: "Editar",
      description:
        "Montaje preciso en línea de tiempo con control de ritmo, velocidad, locución y motion graphics.",
    },
    {
      id: "enhance",
      index: "04",
      title: "Perfeccionar",
      description:
        "Capas de animación, transiciones y profundidad espacial para elevar cada frame.",
    },
    {
      id: "color",
      index: "05",
      title: "Color",
      description:
        "Corrección y color grading. Exposición, contraste, tonos y atmósfera cinematográfica.",
    },
    {
      id: "motion",
      index: "06",
      title: "Motion",
      description:
        "Motion graphics y animación. Transiciones, títulos, efectos y elementos gráficos.",
    },
    {
      id: "delivery",
      index: "07",
      title: "Delivery",
      description:
        "Exportación y entrega. Render, formatos, optimización y versiones finales.",
    },
  ],
  importSuite: {
    tabs: ["Vídeos", "Imágenes", "Audio"],
    tiles: [
      {
        id: "tile-1",
        slotClass: "importSlot1",
        src: withBasePath("/media/import-art-01.jpg"),
        alt: "Superficie 3D azul hielo inflada con trazo naranja en relieve",
      },
      {
        id: "tile-2",
        slotClass: "importSlot2",
        src: withBasePath("/media/work-03-reels.jpg"),
        alt: "Bailarina saltando bajo un haz de luz volumétrica dorada",
      },
      {
        id: "tile-3",
        slotClass: "importSlot3",
        src: withBasePath("/media/import-art-03.jpg"),
        alt: "Caballos al galope en trama de semitonos azul cobalto",
      },
      {
        id: "tile-4",
        slotClass: "importSlot4",
        src: withBasePath("/media/import-art-02.jpg"),
        alt: "Tipografía expresiva blanca WILD en contraste sobre negro",
      },
      {
        id: "tile-5",
        slotClass: "importSlot5",
        src: withBasePath("/media/import-art-04.jpg"),
        alt: "Texto JUSTIFIED tras vidrio estriado con refracción cromática",
      },
      {
        id: "tile-6",
        slotClass: "importSlot6",
        src: withBasePath("/media/work-01-corporativo.jpg"),
        alt: "Retrato editorial cinematográfico en primer plano con luz cálida",
      },
      {
        id: "tile-7",
        slotClass: "importSlot7",
        src: withBasePath("/media/import-art-05.jpg"),
        alt: "Gráfica tipográfica repetitiva DEPT. ART en tinta roja sobre papel",
      },
      {
        id: "tile-8",
        slotClass: "importSlot8",
        src: withBasePath("/media/work-02-marca.jpg"),
        alt: "Escena nocturna cinematográfica en callejón con lluvia y neón",
      },
    ],
  },
  soundSuite: {
    heroWaveSrc: withBasePath("/media/My%20process/sound.gif"),
    heroWaveAlt: "Animación de onda acústica en bucle sobre escenario oscuro",
    rippleThumbSrc: withBasePath("/media/sound-ripple-thumb.jpg"),
    rippleThumbAlt: "Ondas concéntricas monocromáticas de agua",
    timecode: "00:01.25 / 00:12",
    durationLabel: "Dur",
    durationValue: "5s",
    durationUnit: "sec",
    rulerMarks: ["0s", "1s", "2s", "3s", "4s"],
    tracks: [
      {
        id: "musica",
        label: "Música",
        pillLabel: "Música",
        badge: "MÚS",
        timecode: "00:42",
        playheadPct: 26,
        scrubberPct: 30,
      },
      {
        id: "ambiente",
        label: "Ambiente",
        pillLabel: "Ambiente",
        badge: "AMB",
        timecode: "01:18",
        playheadPct: 42,
        scrubberPct: 44,
      },
      {
        id: "foley",
        label: "SFX",
        pillLabel: "SFX",
        badge: "SFX",
        timecode: "01:55",
        playheadPct: 52,
        scrubberPct: 56,
      },
      {
        id: "sfx",
        label: "Efectos",
        pillLabel: "Efectos",
        badge: "FX",
        timecode: "02:34",
        playheadPct: 74,
        scrubberPct: 72,
      },
    ],
  },
  timeline: {
    timecode: "00:01.25 / 00:12",
    durationLabel: "Dur",
    durationValue: "5s",
    durationUnit: "sec",
    rulerMarks: ["0s", "1s"],
    clips: [
      { id: "clip-title", icon: "text", label: "Intro & Título", offsetClass: "clipA" },
      { id: "clip-3d", icon: "carousel", label: "3D Carousel", offsetClass: "clipB" },
      { id: "clip-audio", icon: "audio", label: "Honey on the Wind", offsetClass: "clipC" },
    ],
    filmstripSrcs: [
      withBasePath("/media/work-01-corporativo.jpg"),
      withBasePath("/media/work-02-marca.jpg"),
      withBasePath("/media/work-03-reels.jpg"),
      withBasePath("/media/work-04-producto.jpg"),
      withBasePath("/media/work-05-entrevistas.jpg"),
      withBasePath("/media/work-01-corporativo.jpg"),
      withBasePath("/media/work-03-reels.jpg"),
    ],
  },
  inspector: {
    title: "3D Carousel",
    subtitle: "Select up to 20 assets",
    assets: [
      { src: withBasePath("/media/work-04-producto.jpg"), alt: "Detalle macro luminoso para edición" },
      { src: withBasePath("/media/work-05-entrevistas.jpg"), alt: "Encuadre cálido de entrevista" },
      { src: withBasePath("/media/work-03-reels.jpg"), alt: "Composición dinámica vertical" },
      { src: withBasePath("/media/work-01-corporativo.jpg"), alt: "Encuadre cinematográfico en azul" },
      { src: withBasePath("/media/work-02-marca.jpg"), alt: "Toma de producto con luz lateral" },
    ],
    leftAction: "Manage",
    rightAction: "Remove BG",
    sliders: [
      { id: "rot-a", label: "Rotation", defaultValue: 73, activeDiamond: true, showArrows: true },
      { id: "rot-b", label: "Rotation", defaultValue: 38, activeDiamond: false, showArrows: false },
      { id: "tilt", label: "Tilt", defaultValue: 73, activeDiamond: false, showArrows: false },
    ],
  },
  colorSuite: {
    previewSrc: withBasePath("/media/work-01-corporativo.jpg"),
    previewAlt: "Comparativa Antes y Después de corrección cromática y look cinematográfico",
    timecode: "00:01:25 / 00:02:10",
    specBadge: "4K · 24 FPS",
    wheels: [
      { id: "sombras", label: "SOMBRAS", hueAngle: 0 },
      { id: "medios", label: "MEDIOS TONOS", hueAngle: 18 },
      { id: "luces", label: "ALTAS LUCES", hueAngle: -24 },
    ],
    looks: [
      {
        id: "original",
        label: "ORIGINAL",
        filter: "saturate(0.45) contrast(0.88) brightness(1.0)",
      },
      {
        id: "frio",
        label: "FRÍO",
        filter: "saturate(1.1) contrast(1.12) brightness(1.02) hue-rotate(-14deg)",
      },
      {
        id: "calido",
        label: "CÁLIDO",
        filter: "saturate(1.28) contrast(1.16) brightness(1.06) sepia(0.24)",
      },
      {
        id: "teal",
        label: "TEAL",
        filter: "saturate(1.32) contrast(1.18) brightness(1.03) hue-rotate(-22deg)",
      },
      {
        id: "nocturno",
        label: "NOCTURNO",
        filter: "saturate(1.15) contrast(1.2) brightness(0.92) hue-rotate(36deg)",
      },
    ],
  },
  motionSuite: {
    previewGifSrc: withBasePath("/media/motion-sphere-tunnel.gif"),
    previewGifAlt: "Animación tipográfica en bucle de esfera MOTION hacia túnel",
    timecode: "00:01:25 / 00:12",
    playheadBadge: "01:25",
    resolution: "4K",
    rulerMarks: ["0s", "1s", "2s", "3s", "4s"],
    params: [
      { label: "X", value: "0.00" },
      { label: "Y", value: "-12.00" },
      { label: "S", value: "108%" },
    ],
    layers: [
      { id: "layer-title", glyph: "text", label: "Título" },
      { id: "layer-anim", glyph: "anim", label: "Animación" },
      { id: "layer-trans", glyph: "transition", label: "Transición" },
      { id: "layer-fx", glyph: "fx", label: "Efectos" },
    ],
  },
  deliverySuite: {
    previewSrc: withBasePath("/media/work-01-corporativo.jpg"),
    previewVideoSrc: withBasePath("/media/Portfolio%20Videos/Nodo_Arquitecture_01.mp4"),
    previewAlt: "Pieza de arquitectura 16:9 lista para exportación y entrega",
    panelTitle: "Exportar",
    renderTitle: "Renderizando...",
    renderDoneTitle: "Entrega lista",
    defaultProgress: 78,
    presets: [
      {
        id: "master",
        title: "Master 4K",
        ratio: "16:9",
        badge: "4K",
        codec: "ProRes 422",
        resolution: "3840 × 2160",
        fps: "24 fps",
        quality: "Master",
        fileName: "Master_4K_Final.mov",
        sizeLabel: "6.8 GB",
        formatIdx: 1,
        resolutionIdx: 0,
        fpsIdx: 0,
        qualityIdx: 1,
      },
      {
        id: "web",
        title: "Web HD",
        ratio: "16:9",
        badge: "HD",
        codec: "H.264",
        resolution: "1920 × 1080",
        fps: "24 fps",
        quality: "Alta",
        fileName: "Web_HD_Stream.mp4",
        sizeLabel: "382 MB",
        formatIdx: 0,
        resolutionIdx: 1,
        fpsIdx: 0,
        qualityIdx: 0,
      },
      {
        id: "social",
        title: "Social 9:16",
        ratio: "9:16",
        badge: "9:16",
        codec: "H.265",
        resolution: "1080 × 1920",
        fps: "30 fps",
        quality: "Web",
        fileName: "Social_9x16_Cut.mp4",
        sizeLabel: "298 MB",
        formatIdx: 2,
        resolutionIdx: 2,
        fpsIdx: 1,
        qualityIdx: 2,
      },
    ],
    settings: {
      format: { label: "Formato", options: ["H.264", "ProRes 422", "H.265"] },
      resolution: {
        label: "Resolución",
        options: ["3840 × 2160", "1920 × 1080", "1080 × 1920"],
      },
      fps: { label: "FPS", options: ["24 fps", "30 fps", "60 fps"] },
      quality: { label: "Calidad", options: ["Alta", "Master", "Web"] },
    },
  },
};
