# 3D Models Directory (`public/models/`)

`GardenShowroom3D.tsx` automatically checks for compressed `.glb` models here:
- `red-hill.glb`
- `mosman.glb`
- `bondi.glb`

When a `.glb` file is absent, the showroom seamlessly renders the procedural Three.js + GLSL architectural fallback scene. The moment you drop a compressed `.glb` with the matching filename into this folder, `<ExternalGlbModel>` loads it automatically via `@react-three/drei`'s `useGLTF`.

## Recommended Free 3D Asset Sources
- **Poly Haven**: https://polyhaven.com/ (CC0 rocks, foliage, HDRI skies, textures)
- **Sketchfab**: Filter by `Downloadable` + `Free` (glTF/GLB architectural pavilions & pools)
- **Kenney / Quaternius**: Lightweight stylized or low-poly garden assets

## Windows 10 PowerShell Draco Compression Pipeline
```powershell
npm install -g @gltf-transform/cli
gltf-transform optimize raw-red-hill.glb public/models/red-hill.glb --compress draco --texture-compress webp
```
Keep each `.glb` under **5 MB** for fast Cloudflare Pages / R2 loading.
