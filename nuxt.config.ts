import { getCaptions } from './scripts/storyblok'

const root = process.env.NUXT_APP_BASE_URL || '/'
const site = (
  process.env.NUXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && 'https://' + process.env.VERCEL_PROJECT_PRODUCTION_URL) ||
  'https://sabilahmad.my.id'
).replace(/\/$/, '')
const routes = ['/', '/work', '/work/musa', '/work/kompak', '/work/kontribusiq', '/lab', '/about']

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: false },
  vite: {
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'three-core', test: /three\/build\/three\.core/ },
              { name: 'three-webgl', test: /three\/build\/three\.module/ },
            ],
          },
        },
      },
    },
  },
  modules: ['@pinia/nuxt'],
  features: { inlineStyles: true },
  dir: { public: 'static' },
  css: ['~/assets/site.css'],
  app: {
    baseURL: root,
    head: {
      htmlAttrs: { lang: 'id' },
      link: [{ rel: 'icon', type: 'image/svg+xml', href: root + 'favicon.svg' }],
      meta: [{ name: 'theme-color', content: '#0e0e0e' }],
    },
    pageTransition: { name: 'route', mode: 'out-in' },
  },
  runtimeConfig: {
    public: { siteUrl: site, vimeoId: '' },
  },
  appConfig: { captions: await getCaptions() },
  nitro: {
    prerender: { routes: [...routes, '/robots.txt', '/sitemap.xml'], crawlLinks: true, failOnError: true },
  },
  typescript: { tsConfig: { exclude: ['../legacy/**'] } },
})
