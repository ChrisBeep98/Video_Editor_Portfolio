# Project Context: Video Editor Portfolio

## Current status
The workspace contains `Graph-Design-Framework/` and the Next.js app at `portfolio-app/`. Next.js + React + TypeScript + Tailwind v4 + Lenis are installed. The `/design-system` route presents shared JSON tokens with a Light/Dark switch. Media and portfolio content have not been supplied.

## Goal and visual direction
Create a top-tier visual portfolio for a video editor, led by cinematic work, oversized editorial typography, purposeful image masks, and a polished responsive experience. The current design direction uses Harmera for display, Poppins for reading, a cool blue-white Light theme, a near-black Dark theme, cobalt blue and amber yellow as brand colors, and gradients pairing amber with deep blue. The film references guide interface color only; preserve the original grade of portfolio work.

## Guardrails
- Do not carry over Epicare/GO AMS brand or content.
- Preserve reusable design skills and general protocols.
- Never invent clients, awards, metrics, credits, biography, or project descriptions.
- Target stack confirmed: Next.js App Router, React, TypeScript, Tailwind CSS v4, and one global Lenis provider. GSAP/ScrollTrigger are reserved for motion scenes that need them. Deployment/rendering mode, languages, routes for project details, and media host remain undecided.
- Keep the broad color-token count and semantic status ramps.
- Treat new foundation tokens as proposals until explicitly approved. The preview must read token values from JSON, not duplicate them as a second source of truth.

## Pending source material
Editor name/contact, specialties and audience, reel and project footage/credits, React toolchain/deployment, media host, languages, and preferred references.

## Decisions
- Active context migrated from Epicare/GO AMS.
- Harmera chosen for display (replacing Gondens for full Spanish accent/numeral support; commercial license pending before launch); display line-heights (`0.82`–`0.95`), subtle positive scale tracking (`0.005em`–`0.012em`, `0.01em` on `display-6xl`), and monumental display tiers (`display-4xl` to `display-6xl` up to `28rem`) calibrated to Harmera's anatomy in `Foundations.tokens.json`; Poppins 300 (Light) adopted as primary reading weight with expanded small tokens (`body-xs`, `overline`, `micro`, `timecode`) to counterbalance Harmera.
- Gradient tokens updated in `Foundations.tokens.json` to restore the 9 gradients from the original standalone HTML preview (`citrus-frame`, `afterglow`, `electric-cut`, `velvet-sunset`, `night-signal`, `soft-punch`, `analog-bloom`, `film-still`, `mask-capsule`).
- Light theme shifts to cool blue neutrals. Brand colors shift to cobalt blue and amber yellow. Dark theme keeps near-black surfaces and warm light text.
- A shared token proposal now covers typography scale, named gradients, spacing, layout, shape/elevation, motion, initial component dimensions, and accessibility targets. See `design-system/Foundations.tokens.json` and `sections/design-system/Design-System.md`.
- Next.js App Router + React + TypeScript + Tailwind CSS v4 + global Lenis scaffolded in `portfolio-app/`. Deployment/rendering details remain pending; see `command-prompts/codebase-architecture-protocol.md`.
