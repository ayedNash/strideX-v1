import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd())
  const base = env.VITE_SITE_BASE || '/'
  const origin = env.VITE_SITE_URL
  const url = origin ? new URL(base, origin).href : ''
  if (url && !url.startsWith('https://'))
    throw Error('VITE_SITE_URL must use HTTPS')
  return {
    base,
    build: { rollupOptions: { input: ['index.html', 'app/index.html'] } },
    plugins: [
      react(),
      tailwind(),
      {
        name: 'production-metadata',
        transformIndexHtml(html) {
          return url
            ? html
                .replace(
                  '<!-- canonical -->',
                  '<link rel="canonical" href="' +
                    url +
                    '"><meta property="og:url" content="' +
                    url +
                    '">',
                )
                .replaceAll(
                  'content="/images/og-image.webp"',
                  'content="' + url + 'images/og-image.webp"',
                )
            : html
        },
        generateBundle() {
          if (url)
            this.emitFile({
              type: 'asset',
              fileName: 'sitemap.xml',
              source:
                '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
                url +
                '</loc></url></urlset>',
            })
        },
      },
    ],
  }
})
