import { withBasePath } from "@/lib/asset-path";

export interface ContactCreditItem {
  roleLines: [string, string];
  name: string;
}

export type ContactSocialPlatform = "instagram" | "whatsapp" | "facebook";

export interface ContactSocialCircle {
  platform: ContactSocialPlatform;
  label: string;
  href: string;
}

export interface ContactSectionContent {
  visual: {
    src: string;
    alt: string;
  };
  inquiries: {
    label: string;
    display: string;
    email: string;
  };
  social: {
    label: string;
    display: string;
    links: ContactSocialCircle[];
  };
  credits: {
    eyebrow: string;
    rowOne: ContactCreditItem[];
    rowTwo: ContactCreditItem[];
  };
  footer: {
    leftLabel: string;
    leftHref: string;
    copyright: string;
    rightLabel: string;
  };
}

export const CONTACT_CONTENT: ContactSectionContent = {
  visual: {
    src: withBasePath("/media/contact-film-strip.webp"),
    alt: "Tira de película analógica Kodak de 35 mm en blanco y negro con perforaciones",
  },
  inquiries: {
    label: "CONSULTAS",
    display: "PROYECTOS",
    email: "christiansandovaldesign@gmail.com",
  },
  social: {
    label: "REDES",
    display: "SOCIALES",
    links: [
      {
        platform: "instagram",
        label: "Instagram",
        href: "https://www.instagram.com/christiansandovalmona/",
      },
      {
        platform: "whatsapp",
        label: "WhatsApp",
        href: "https://api.whatsapp.com/send/?phone=573107135820&text&type=phone_number&app_absent=0",
      },
    ],
  },
  credits: {
    eyebrow: "HISTORIAS VISUALES A TRAVÉS DE EDICIÓN Y COLOR",
    rowOne: [
      { roleLines: ["EDITADO", "POR"], name: "CHRISTIAN SANDOVAL" },
      { roleLines: ["COLOR", "POR"], name: "CHRISTIAN SANDOVAL" },
      { roleLines: ["DISEÑO DE", "MOTION"], name: "CHRISTIAN SANDOVAL" },
    ],
    rowTwo: [
      { roleLines: ["POST", "PRODUCCIÓN"], name: "CHRISTIAN SANDOVAL" },
      { roleLines: ["DIRECCIÓN", "CREATIVA"], name: "CHRISTIAN SANDOVAL" },
    ],
  },
  footer: {
    leftLabel: "VER PORTAFOLIO",
    leftHref: "#work",
    copyright: "© 2026 CHRISTIAN SANDOVAL. TODOS LOS DERECHOS RESERVADOS.",
    rightLabel: "VOLVER ARRIBA ↑",
  },
};
