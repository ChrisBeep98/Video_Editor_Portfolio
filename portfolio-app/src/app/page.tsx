import { HeroSection } from "@/components/hero";
import { LiveEditorProvider } from "@/components/utils/LiveEditor";

export default function Home() {
  return (
    <main>
      <LiveEditorProvider>
        <HeroSection />
      </LiveEditorProvider>
    </main>
  );
}
