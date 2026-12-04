# StrideX Interactive Digital Product Showroom

A static, interactive exhibition of PaceNova Technologies’ AR sports glasses concept for ENT600 at UiTM Perlis. Open the showroom to inspect an illustrative frame, then set a training target to try the Virtual Pacer and HUD together.

## Local development

Use a current Node.js release supported by Vite 7 (22.12+ recommended) and npm. From the repository root:

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. For the production output, run `npm run build` and `npm run preview`. The generated site is in `dist/`.

## Verify

```sh
npm run typecheck
npm run lint
npm test
npx playwright install chromium firefox webkit
npm run build
npm run test:e2e
```

Playwright starts a production preview automatically if one is not already serving on port 4173.

## Project files

- [Architecture and implementation](docs/ARCHITECTURE.md)
- [Missing product assets and source material](docs/ASSET_REQUIREMENTS.md)
- [Blender and GLB integration](docs/MODEL.md)
- [GitHub and Cloudflare Pages setup](docs/DEPLOYMENT.md)
- [Verification and measurements](docs/TEST_REPORT.md)

The supplied brief is the source for the project affiliation, intended capabilities and four preliminary survey findings. The concept imagery, provisional brand mark and virtual training environment are illustrative. No approved CAD, GLB, logo, source survey or NPD report accompanied the brief.
