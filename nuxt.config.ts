import { Configuration } from '@nuxt/types'

const config: Configuration = {
  srcDir: 'app/',

  // Global page headers
  head: {
    title: 'Bluise',
    titleTemplate: '%s | Bluise',
    meta: [
      { charset: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { hid: 'description', name: 'description', content: 'Bluise blog and platform' }
    ],
    link: [
      { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }
    ]
  },

  // Global CSS
  css: ['@/assets/css/main.scss'],

  // Plugins to run before rendering page
  plugins: [],

  // Auto import components (if using Nuxt 2.13+)
  components: true,

  // Nuxt.js dev-modules
  buildModules: [
    '@nuxt/typescript-build',
    '@nuxtjs/tailwindcss'
  ],

  // Nuxt.js modules
  modules: [
    '@nuxtjs/pwa',
    '@nuxtjs/style-resources',
    '@nuxtjs/markdownit'
  ],

  // Style resources for SCSS
  styleResources: {
    scss: [
      '@/assets/css/_variables.scss',
      '@/assets/css/_mixins.scss'
    ]
  },

  // Markdown-it configuration
  markdownit: {
    preset: 'default',
    injected: true,
    breaks: true,
    html: true,
    typographer: true
  },

  // PWA module configuration
  pwa: {
    manifest: {
      name: 'Bluise',
      short_name: 'Bluise',
      lang: 'en'
    }
  },

  // Build configuration
  build: {
    extend(config, ctx) {
      // Custom webpack config here
    }
  }
}

export default config
