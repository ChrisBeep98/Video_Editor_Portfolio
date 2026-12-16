import { withBasePath } from "@/lib/asset-path";

export interface AboutContent {
  roleTitle: string;
  roleSubtitle: string;
  ageLabel: string;
  ageValue: string;
  headlineWord1: string;
  headlineWord2: string;
  headlineWord3: string;
  headlineWord4: string;
  storyCol1: string;
  storyCol2: string;
  backgroundImage: {
    src: string;
    alt: string;
  };
  portraitImage: {
    src: string;
    alt: string;
  };
}

export const ABOUT_CONTENT: AboutContent = {
  roleTitle: "Christian Sandoval Moná",
  roleSubtitle: "Editor de Video y UI Designer",
  ageLabel: "Edad",
  ageValue: "27 años",
  headlineWord1: "DETRÁS",
  headlineWord2: "DE",
  headlineWord3: "LOS",
  headlineWord4: "CORTES",
  storyCol1:
    "Llegué a la edición de video atrapado por cómo el ritmo, la luz y un buen corte transforman por completo lo que sientes al ver una escena. Empecé probando secuencias hasta entender que montar es construir intención y pulso.",
  storyCol2:
    "Hoy trabajo mano a mano con marcas, creadores y proyectos de viaje, cuidando el montaje, el diseño sonoro y el etalonaje de principio a fin para que cada pieza retenga con identidad propia.",
  backgroundImage: {
    src: withBasePath("/media/About%20christian/Background.webp"),
    alt: "Fondo azul profundo con haces de luz ámbar y textura de película 35mm",
  },
  portraitImage: {
    src: withBasePath("/media/About%20christian/christian%20PNG.webp"),
    alt: "Retrato de Christian Sandoval Moná iluminado con luz lateral ámbar",
  },
};
