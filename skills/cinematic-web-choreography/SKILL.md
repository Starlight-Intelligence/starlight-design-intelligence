---
name: cinematic-web-choreography
description: Coordinate GSAP ScrollTrigger, React Three Fiber, Paper Shaders, Motion, and Rive in Next.js 16 under the 1-GPU-surface and 8 ms probe law.
license: Apache-2.0
open_source: true
distribution: skills.sh
---

# Cinematic Web Choreography

Use when adding motion, scroll choreography, interactive 3D, or procedural shaders to Next.js 16 landing pages and product experiences.

## Runtime Selection Matrix

- **GSAP + ScrollTrigger:** Pinned scroll narratives and multi-beat scene progression (Patterns 01, 03, 04). Wrap in `gsap.context()` and revert cleanly on unmount.
- **Motion:** Layout geometry transitions, filter pills, and drawers (Pattern 02, Pattern 06). Wrap in `<MotionConfig reducedMotion="user">`.
- **React Three Fiber + Drei:** Sculptural 3D focal reveals only when interactive inspection adds product proof. Always dynamically import after `gpuPlan()` returns `webgl`.
- **starlight-liquid vs GlassSurface:** Never mount both on the same route. One GPU surface per route is a hard invariant.
- **Paper Shaders / ShaderGradient / Rive:** Subtle ambient backdrops or stateful vector diagrams paired with instant static posters.

## Performance & Accessibility Laws

1. Static Server Component HTML and the `<= 350 KB` WebP poster must render the full first viewport before JavaScript initializes.
2. Target Core Web Vitals `LCP <= 2500 ms` at the 75th percentile.
3. Animate `transform`, `opacity`, and SVG `stroke` only. Never animate `backdrop-filter`, `filter`, or layout geometry.
4. Author a `motion-score.md` beside every animated route documenting each beat and its reduced-motion equivalent.
