# Rahul Dev Pradhan — 3D Battlefield Portfolio

A cinematic, scroll-driven 3D portfolio built with **React**, **Vite**, **TypeScript**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), and **GSAP ScrollTrigger**.

**Live Site:** [https://rahuldevpradhan99.github.io/doomsday-portfolio/](https://rahuldevpradhan99.github.io/doomsday-portfolio/)

---

## Experience

Scrolling flies the camera along a smooth `CatmullRomCurve3` spline through an original, non-franchise apocalyptic battlefield with subtle mouse parallax, volumetric-style fog, storm lightning, drifting smoke, embers, and ash:

1. **Hero — Battlefield Horizon**: Scorched terrain with animated lava fissures, three parallax layers of ruined tilted skyscrapers, a torn storm vortex sky with forked lightning, foreground instanced debris & fires, and an original colossal war machine silhouetted on the horizon.
2. **About — Ruined Command Post**: Battered concrete bunker with sandbag barricades, glowing amber CRT terminal, flickering desk lamp, generator LED, snapped comms mast, and an overview of Rahul's background (3+ years in software & product engineering, moving deeper into backend and applied AI).
3. **Skills — Energy Core Array**: Five interactive 3D containment pedestals synced two-way with the UI panel for **Python / FastAPI**, **LangChain**, **MongoDB**, **React**, and **Angular**.
4. **Projects — Holographic War-Table**: Tactical steel map table projecting four interactive floating holographic panels for flagship repositories from [`@rahuldevpradhan99`](https://github.com/rahuldevpradhan99):
   - [`Ai-Agent-PDF-Buddy`](https://github.com/rahuldevpradhan99/Ai-Agent-PDF-Buddy) — Chat with uploaded PDFs via the Gemini API
   - [`ForgeJSON`](https://github.com/rahuldevpradhan99/ForgeJSON) — Privacy-first local JSON developer workspace
   - [`inojson-clientscript-diff`](https://github.com/rahuldevpradhan99/inojson-clientscript-diff) — Compare, edit, merge, and convert escaped JS in low-code JSON bundles
   - [`game-tracker`](https://github.com/rahuldevpradhan99/game-tracker) — Video game library & PlayStation Network analytics dashboard (Angular 21 Signals & Node.js)
5. **Contact — Skyward Signal Beacon**: Armored ground emitter firing a cold-green beam straight into the storm vortex with rising pulse rings, one-click email copy (`rahuldevpradhan99@gmail.com`), and a compact message form.

---

## Stack

- **Framework**: React 19 + Vite 6 + TypeScript
- **3D & Shaders**: Three.js, `@react-three/fiber`, `@react-three/drei`, custom GLSL shaders (sky vortex, lava fissures, flames)
- **Postprocessing**: `@react-three/postprocessing` (subtle Bloom, film grain Noise, Vignette)
- **Animation & Scroll**: GSAP + ScrollTrigger
- **Icons**: `lucide-react`

---

## Usability & Performance

- Loading screen with real progress tracking (`useProgress`)
- Keyboard-accessible **Skip to section** navigation menu and right-side waypoint rail
- Direct deep-linking via `?stop=about|skills|projects|contact` (or pinned preview via `?preview=<stop>`)
- **Muted-by-default** procedural Web Audio API storm ambience toggle
- `prefers-reduced-motion` support
- **Lite Mode** toggle (auto-enabled on mobile viewports `< 768px`) that disables heavy shadows & postprocessing and reduces DPR/instancing
- Instanced debris, rocks, and steel beams with compressed 1K HDRI & PBR maps

---

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

---

## Customization

- **Featured Projects**: Edit [`src/data/projectsPlaceholder.ts`](src/data/projectsPlaceholder.ts)
- **Core Skills**: Edit [`src/data/skillsData.ts`](src/data/skillsData.ts)
- **About / Contact Copy**: Edit [`src/components/AboutOverlay.tsx`](src/components/AboutOverlay.tsx) and [`src/components/ContactOverlay.tsx`](src/components/ContactOverlay.tsx)
- **Camera Path Stops**: Edit [`src/scene/cameraPath.ts`](src/scene/cameraPath.ts)

---

## Deployment

Configured for automatic **GitHub Pages** deployment via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) on every push to `main`. Static paths use `base: './'` in `vite.config.ts` and `src/utils/assetUrl.ts` so all HDRI and PBR assets load reliably under project subpaths.

---

## Asset Licenses

All photographic HDRI and PBR textures are sourced from **Poly Haven** under the **CC0 1.0 Universal (Public Domain)** license. See [`public/assets/LICENSES.md`](public/assets/LICENSES.md) for the full list. All 3D geometry, characters/machines, architecture, particles, and shaders are original designs.
