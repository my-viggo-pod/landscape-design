# 2.5D Parallax Layers Directory (`public/layers/`)

`ParallaxHeroStage.tsx` supports real ZoeDepth / MiDaS + SAM transparent PNG depth slices (inspired by `JudyZZ/threejs-parallax-skill` & `provos/parallax-maker`).

To upgrade any project from the built-in 5-plane parallax effect to custom transparent PNG slices:
1. Export 5–8 transparent PNG layers (back-to-front) into `public/layers/red-hill/layer-1.png` ... `layer-6.png`.
2. Add `parallaxLayers: ['/layers/red-hill/layer-1.png', ...]` to that project in `src/config/site.config.ts`.
3. `ParallaxHeroStage.tsx` will automatically render your custom depth layers with pointer + mobile gyroscope tracking.
