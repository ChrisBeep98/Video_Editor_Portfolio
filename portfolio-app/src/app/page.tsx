import { AboutSection } from "@/components/about";
import { HeroSection } from "@/components/hero";
import { ServicesSection } from "@/components/services";
import { WorkSection } from "@/components/work";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <WorkSection />
      <ServicesSection />
      <AboutSection />
    </main>
  );
}
