import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/**
 * Makes Open Graph / canonical URLs absolute when VITE_SITE_URL is set
 * (e.g. https://sparsh-singh.vercel.app). Without it, the OG image stays root-relative.
 */
function siteUrl(site: string): Plugin {
  return {
    name: 'site-url',
    transformIndexHtml(html) {
      let out = html.replaceAll('__SITE_URL__', site)
      if (site) {
        out = out.replace(
          '</head>',
          `  <link rel="canonical" href="${site}/" />\n    <meta property="og:url" content="${site}/" />\n  </head>`,
        )
      }
      return out
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const site = (env.VITE_SITE_URL ?? '').trim().replace(/\/+$/, '')
  return {
    base: './',
    plugins: [react(), tailwindcss(), siteUrl(site)],
    // three.js lives in its own lazily-loaded HeroScene chunk, so a larger limit is expected.
    build: { chunkSizeWarningLimit: 1000 },
  }
})
