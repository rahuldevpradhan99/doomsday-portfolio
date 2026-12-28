# Rahul Dev Pradhan — 3D Battlefield Portfolio

A cinematic, scroll-driven 3D portfolio built with **React**, **Vite**, **TypeScript**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), and **GSAP ScrollTrigger**.

**Live Site:** [https://rahuldevpradhan99.github.io/doomsday-portfolio/](https://rahuldevpradhan99.github.io/doomsday-portfolio/)

---

## Experience

The top-right HUD lets visitors cycle seamlessly between three live backgrounds:

- **Throne Hall** *(default)* — Scroll-driven emerald-and-gold gothic cathedral featuring **real sculpted CC0 GLB 3D models** (~19K triangles each, bundled locally for offline/fast GitHub Pages use): a carved medieval throne, hooded armored sovereign monarch, twin stone gargoyles, and 7 full-body captured warrior trophies housed inside illuminated glass stasis pods.
- **Battlefield** — Scroll-driven scorched apocalyptic battlefield with lava fissures, tilted ruined skyscrapers, storm vortex & forked lightning, and a colossal war machine on the horizon.
- **Video BG** — Official online-only YouTube embed switcher (`Throne Room`, `Collection Vault`, `Doomsday Teaser` via `youtube-nocookie.com`, never downloaded or re-hosted) synced with the HUD mute toggle.

Scrolling in either 3D scene flies the camera along a smooth `CatmullRomCurve3` spline with subtle mouse parallax across five stops:

1. **Hero**: Grand cathedral throne view *(or Battlefield horizon)* with Rahul's title rising into frame.
2. **About**: Left-wing **Stasis Vault I** relic pods *(or ruined command post)* introducing Rahul's background (3+ years in software & product engineering, moving deeper into backend and applied AI).
3. **Skills**: Right-wing **Stasis Vault II** five-pod interactive relic gallery *(or energy core array)* synced two-way with the UI panel for **React**, **Python / FastAPI**, **LangChain**, **MongoDB**, and **Angular**.
4. **Projects**: Central **Ritual Dais** *(or Holographic War-Table)* materializing four interactive holographic panels for flagship repositories from [`@rahuldevpradhan99`](https://github.com/rahuldevpradhan99):
   - [`Ai-Agent-PDF-Buddy`](https://github.com/rahuldevpradhan99/Ai-Agent-PDF-Buddy) — Chat with uploaded PDFs via the Gemini API
   - [`ForgeJSON`](https://github.com/rahuldevpradhan99/ForgeJSON) — Privacy-first local JSON developer workspace
   - [`inojson-clientscript-diff`](https://github.com/rahuldevpradhan99/inojson-clientscript-diff) — Compare, edit, merge, and convert escaped JS in low-code JSON bundles
   - [`game-tracker`](https://github.com/rahuldevpradhan99/game-tracker) — Video game library & PlayStation Network analytics dashboard (Angular 21 Signals & Node.js)
5. **Contact**: Close-up jump straight to the hooded monarch's sculpted mask at the **Sovereign Throne** *(or skyward signal beacon)* with one-click email copy (`rahuldevpradhan99@gmail.com`) and a compact message form.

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
- Direct deep-linking via `?scene=throne|battlefield|video` and `?stop=about|skills|projects|contact` (or pinned preview via `?preview=<stop>`)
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
- **Camera Path Stops**: Edit [`src/scene/throne/thronePath.ts`](src/scene/throne/thronePath.ts) (Throne Hall) and [`src/scene/cameraPath.ts`](src/scene/cameraPath.ts) (Battlefield)

---

## Deployment

Configured for automatic **GitHub Pages** deployment via [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml) on every push to `main`. Static paths use `base: './'` in `vite.config.ts` and `src/utils/assetUrl.ts` so all HDRI and PBR assets load reliably under project subpaths.

---

## Asset Licenses

All photographic HDRI and PBR textures are sourced from **Poly Haven** (`CC0 1.0`), and all 13 sculpted Throne Hall GLB models are sourced from **Mint Free 3D Models** (`mintdotgg/free-3d-models`, `CC0 1.0`). See [`public/assets/LICENSES.md`](public/assets/LICENSES.md) for the complete asset table. All cathedral architecture, terrain, shaders, particles, and UI panels are original designs.
