import { AboutSection } from "@/components/about";
import { ContactSection } from "@/components/contact";
import { HeroSection } from "@/components/hero";
import { ProcessSection } from "@/components/process";
import { ServicesSection } from "@/components/services";
import { WorkSection } from "@/components/work";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <WorkSection />
      <ServicesSection />
      <AboutSection />
      <ProcessSection />
      <ContactSection />
    </main>
  );
}
