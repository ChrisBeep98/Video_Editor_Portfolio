"use client";

import { ReactLenis } from "lenis/react";

/** Mounts the single document-level Lenis instance. */
export function SmoothScrollProvider() {
  return <ReactLenis root options={{ anchors: true }} />;
}
