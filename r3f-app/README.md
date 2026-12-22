# Eucalyptus & Stone — React Three Fiber (R3F) Architectural Landing Page

Pure-static-exportable luxury Australian landscape architecture landing page built with **Vite + React 18 + TypeScript + Tailwind CSS + React Three Fiber (`@react-three/fiber` + `@react-three/drei`)**.

## Three Core Interactive Pillars
1. **Pillar 1 (`src/components/ParallaxHeroStage.tsx`)**: 2.5D multi-plane depth parallax stage (`threejs-parallax-skill` pattern) with desktop pointer + mobile gyroscope tracking, 6-state lighting cycler, optional ZoeDepth/SAM transparent PNG slices (`public/layers/`), and click-to-fullscreen 3D entry.
2. **Pillar 2 (`src/components/ExplodedLayers3D.tsx`)**: Scroll-driven 3D isometric exploded engineering view (`cnyaos/switch-exploded-threejs` pattern) with 5 interactive NSW construction layers (including `100mm Ag-Pipe + 20mm Blue Metal`), `<Html>` pins, manual explode slider, and synced spec panel.
3. **Pillar 3 (`src/components/GardenShowroom3D.tsx`)**: Fullscreen R3F + Drei 3D showroom with `<Environment>` HDRI lighting, `<OrbitControls>` anti-ground-clip (`maxPolarAngle`), `<ContactShadows>`, `<Html>` spatial hotspot bubbles, `<PerformanceMonitor>` automatic photo fallback, and automatic `useGLTF` loading for `public/models/*.glb`.

## Windows 10 Native Local Development (PowerShell)
Requires **Node.js 18+** (no WSL required):

```powershell
# 1. Enter project directory
cd r3f-app

# 2. Install dependencies
npm install

# 3. Start local dev server (http://localhost:5173)
npm run dev

# 4. Build 100% static production bundle into dist/
npm run build
```

## Replacing Procedural 3D with Real `.glb` Models
```powershell
npm install -g @gltf-transform/cli
gltf-transform optimize .\raw-garden.glb .\public\models\red-hill.glb --compress draco --texture-compress webp
```
Drop `red-hill.glb`, `mosman.glb`, or `bondi.glb` into `public/models/` and reload—`GardenShowroom3D.tsx` detects and renders them automatically.

## White-Label Customization (`src/config/site.config.ts`)
All brand names, NSW licence numbers, suburbs, projects, hotspots, exploded specs, and Stripe checkout URLs (validated against `https://buy.stripe.com/` and `https://checkout.stripe.com/`) are decoupled into `src/config/site.config.ts`.

## Static Deployment (Cloudflare Pages / Vercel / Netlify)
- **Build command**: `npm run build`
- **Output directory**: `dist`
- **Backend required**: None (zero server ports, zero secrets).
