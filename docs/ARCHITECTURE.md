# Architecture

The React entry point mounts a single page. Vite builds hashed assets and static metadata. Tailwind's Vite integration and the custom tokens in src/styles.css supply the shared styling. Inter, Space Grotesk and IBM Plex Mono are served locally. Lucide supplies UI icons. Motion respects the system motion preference.

| Path | Responsibility |
| --- | --- |
| src/App.tsx | Navigation, hero, research chart, product solution, capabilities, proposed workflow, specifications, concept validation, company, team, FAQ and footer |
| src/data.ts | Product facts, preliminary percentages, study dates, specifications, configurable team profiles and FAQs |
| src/Viewer.tsx and src/three/ | Static poster, keyboard-accessible exterior component guide, optional WebGL scene, local lights, model loading, camera and fallback |
| src/Pacer.tsx and src/simulation/ | Shared activity context, training controls, heads-up preview, metric formatting and distance integration |
| src/styles.css, src/viewer.css and src/simulation/pacer.css | Responsive layout, state styling, design tokens and reduced motion |
| tests/ | Vitest, React Testing Library, Playwright and automated axe checks |
| public/ | Publishable visuals, provisional mark, robots and Pages response headers |
| vite.config.ts and index.html | Build configuration, static social metadata, structured data, optional canonical URL and sitemap |

The landing page displays a responsive image before the visitor opens 3D. The largest module contains the WebGL engine and is dynamically imported on viewer activation. Native details and summary elements support keyboard access to FAQ and team content.

The simulation integrates athlete and pacer distances independently in metres. Running speed is 1000 divided by seconds per kilometre. Cycling speed is kilometres per hour divided by 3.6. Timing uses a monotonic clock. Changing a speed settles the previous interval at the previous speed. A one-metre tolerance represents “on target.” Switching sport starts a new session. The HUD uses the same session and illustrative heart-rate and navigation values.

All visitors use the same static assets. The application has no authentication, database, telemetry, external maps, sensor permissions or runtime API. The security headers in public/_headers apply on Pages. Immutable caching is restricted to hashed build assets.
