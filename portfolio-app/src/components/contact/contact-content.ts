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
  headerNav: {
    label: string;
    href: string;
  }[];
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
    copyright: string;
    rightLabel: string;
  };
}

export const CONTACT_CONTENT: ContactSectionContent = {
  headerNav: [
    { label: "PORTAFOLIO", href: "#work" },
    { label: "ARCHIVO", href: "#process" },
  ],
  visual: {
    src: "/media/contact-film-strip.jpg",
    alt: "Tira de película analógica Kodak de 35 mm en blanco y negro con perforaciones",
  },
  inquiries: {
    label: "CONSULTAS",
    display: "PROYECTOS",
    email: "hola@christiansandoval.art",
  },
  social: {
    label: "REDES",
    display: "SOCIALES",
    links: [
      {
        platform: "instagram",
        label: "Instagram",
        href: "mailto:hola@christiansandoval.art",
      },
      {
        platform: "whatsapp",
        label: "WhatsApp",
        href: "mailto:hola@christiansandoval.art",
      },
      {
        platform: "facebook",
        label: "Facebook",
        href: "mailto:hola@christiansandoval.art",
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
    leftLabel: "PRIVACIDAD",
    copyright: "© 2026 CHRISTIAN SANDOVAL. TODOS LOS DERECHOS RESERVADOS.",
    rightLabel: "TÉRMINOS",
  },
};
