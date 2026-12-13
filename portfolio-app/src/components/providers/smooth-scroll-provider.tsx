"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ReactLenis, useLenis } from "lenis/react";

function LenisScrollTriggerBridge() {
  const lenis = useLenis(() => {
    ScrollTrigger.update();
  });

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.refresh();
  }, []);

  useEffect(() => {
    if (!lenis) return;
    const win = window as unknown as { lenis?: typeof lenis };
    win.lenis = lenis;
    return () => {
      if (win.lenis === lenis) {
        win.lenis = undefined;
      }
    };
  }, [lenis]);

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
