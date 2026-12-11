"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis } from "lenis/react";

function LenisScrollTriggerBridge() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.refresh();
  }, []);

  useLenis(() => {
    ScrollTrigger.update();
  });

  return null;
}

/** Mounts the single document-level Lenis instance synced with GSAP ScrollTrigger. */
export function SmoothScrollProvider() {
  return (
    <ReactLenis root options={{ anchors: true }}>
      <LenisScrollTriggerBridge />
    </ReactLenis>
  );
}
