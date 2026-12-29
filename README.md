# Rahul Dev Pradhan — 3D Battlefield Portfolio

A cinematic, scroll-driven 3D portfolio built with **React**, **Vite**, **TypeScript**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), and **GSAP ScrollTrigger**.

**Live Site:** [https://rahuldevpradhan99.github.io/doomsday-portfolio/](https://rahuldevpradhan99.github.io/doomsday-portfolio/)

---

## Experience

Visitors open on a sunlit slate-ivory **Brand New Day loader** with a direct **Open Reader View** shortcut, then land in the 60 FPS WebGL skyline:

- **Brand New Day (3D)** *(default)*: Bright golden-hour 60 FPS WebGL rooftop skyline built with hardware MSAA, a Poly Haven daylight HDRI, original smooth crimson/cobalt silk-tension arcs, and locally bundled CC0 NYC skyline GLBs (Art Deco spires, cobalt glass towers, wooden water tower). Zero pixelation, zero heavy postprocessing blur.
- **Reader View**: Instant zero-WebGL light-mode scrollable portfolio showcasing Hero, Featured Repositories, Technical Stack, and Contact.

The full-screen **Menu** drawer (`=`) also lets visitors switch anytime between:

- **Brand New Day (3D)** *(default)*
- **Reader View** *(zero-WebGL fast-track)*
- **Throne Hall (3D)** — Emerald-and-gold gothic cathedral with 13 sculpted CC0 GLB models
- **Battlefield (3D)** — Scorched horizon battlefield with lava fissures, storm vortex, and war machine
- **Video BG** — Official online-only `youtube-nocookie.com` embeds + client-only **Local Video** picker with Apple-style **Scroll Flow** scrubbing

Scrolling in any 3D scene flies the camera along a smooth `CatmullRomCurve3` spline with subtle mouse parallax across five stops:

1. **Overview**: Sunlit skyline vista with `Instrument Serif` headline (`Rahul Dev Pradhan.`).
2. **Background**: Editorial profile card introducing Rahul's 3+ years shipping production systems across enterprise healthcare, backend APIs, and applied AI.
3. **Stack**: Five smooth titanium-and-glass orbital spheres synced two-way with **React**, **Python / FastAPI**, **LangChain**, **MongoDB**, and **Angular**.
4. **Projects**: Four floating high-DPI editorial glass project slabs for flagship repositories from [`@rahuldevpradhan99`](https://github.com/rahuldevpradhan99):
   - [`Ai-Agent-PDF-Buddy`](https://github.com/rahuldevpradhan99/Ai-Agent-PDF-Buddy) — Chat with uploaded PDFs via the Gemini API
   - [`ForgeJSON`](https://github.com/rahuldevpradhan99/ForgeJSON) — Privacy-first local JSON developer workspace
   - [`inojson-clientscript-diff`](https://github.com/rahuldevpradhan99/inojson-clientscript-diff) — Compare, edit, merge, and convert escaped JS in low-code JSON bundles
   - [`game-tracker`](https://github.com/rahuldevpradhan99/game-tracker) — Video game library & PlayStation Network analytics dashboard (Angular 21 Signals & Node.js)
5. **Contact**: Serene sunlit finale (`Let's build something reliable.`) with one-click email copy (`rahuldevpradhan99@gmail.com`), GitHub link, and note form.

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
- Direct deep-linking via `?scene=dawn|work|throne|battlefield|video` and `?stop=about|skills|projects|contact` (or pinned preview via `?preview=<stop>`)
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
