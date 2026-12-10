import type { Metadata } from "next";
import { DesignSystemExperience } from "@/components/design-system/DesignSystemExperience";
import foundations from "../../../../Graph-Design-Framework/design-system/Foundations.tokens.json";
import light from "../../../../Graph-Design-Framework/design-system/Light.tokens.json";
import dark from "../../../../Graph-Design-Framework/design-system/Dark.tokens.json";

export const metadata: Metadata = {
  title: "Design system — Video Editor Portfolio",
  description: "Explorador interactivo de tokens, tipografía y fundamentos visuales del portfolio.",
};

export default function DesignSystemPage() {
  return (
    <DesignSystemExperience
      foundations={foundations}
      themes={{ light, dark }}
    />
  );
}
