# Verification report

Measured on 4 December 2026 on Windows using the local Vite production preview. Node v26.13.1, npm 11.20.0, Vite 7.3.8, Vitest 4.1.12 and Lighthouse 13.7.0.

| Check | Result |
| --- | --- |
| Clean npm install from lockfile | Passed in an isolated directory using npm ci and the local package cache |
| TypeScript and ESLint | Passed |
| Vitest and React Testing Library | 20 passed in five files |
| Production build | Passed, generating static dist/ |
| Playwright | 14 passed, one skipped across Chromium, Firefox and WebKit |
| Functional browser coverage | Navigation and CTAs, both sports, start/pause/reset, HUD toggle, FAQ keyboard access, mobile menu, images, live viewer, camera presets, hotspots and WebGL fallback |
| Responsive layout | No horizontal overflow at 320, 360, 375, 390, 768, 1024, 1440 and 1920 px |
| Automated accessibility | Chromium and WebKit passed the configured WCAG 2 A/AA, 2.1 AA and 2.2 AA axe checks. Firefox passed the functional checks; its content process crashed inside the axe scan on repeated attempts, so that scan is explicitly skipped. |

## Performance

Final Lighthouse mobile lab run against the local production preview:

| Metric | Result |
| --- | --- |
| Performance / Accessibility / Best Practices / SEO | 100 / 100 / 100 / 100 |
| First Contentful Paint | 0.76 s |
| Largest Contentful Paint | 1.73 s |
| Cumulative Layout Shift | 0.002 |
| Total Blocking Time | 27 ms |

The main JavaScript entry is 319.19 kB minified, 103.34 kB gzipped. Initial entry CSS is 5.02 kB gzipped. Viewer and simulator UI have small separate chunks. The optional Three.js scene is 980.90 kB minified, 267.80 kB gzipped and triggers Vite's chunk-size warning. It loads on explicit activation. Hero assets are 73,104 and 23,152 bytes. The build preloads the responsive hero and uses a smaller set of Motion features.

Lab scores describe one simulated mobile run. Production CDN behavior, field INP and real-device GPU frame rates remain unmeasured. A valid approved GLB and real hardware measurements were unavailable.

## Visual review

- [Desktop hero](screenshots/hero-1440.png)
- [Mobile hero](screenshots/hero-390.png)
- [Interactive showroom](screenshots/showroom.png)
- [Pacer and AR HUD](screenshots/pacer.png)

Browser QA identified a hotspot mounting race in the 3D renderer and an accessible-name error on the HUD group. Both fixes are included. The current build keeps component descriptions available when WebGL is unavailable. The static preview and live 3D illustration are independent interpretations of the concept.

## Model replacement and production URL

A separate production build included a synthetic GLB at the documented model path and an example HTTPS origin. Chromium verified that the viewer selected the file-backed model, preserved the component guide after a deliberately corrupt model response, and rendered the valid fixture after retry. A pixel check confirmed visible fixture geometry. The scene contained no unverified component pins. The build also emitted the configured canonical URL, social image origin and sitemap. Neither the fixture nor the example origin is present in the release.