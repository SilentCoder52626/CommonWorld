import { createRouter, createWebHistory } from 'vue-router'

import Config from "/config.json"

// Set "Theme" in config.json to pick the portfolio design. Each theme is its own lazy chunk,
// so only the selected theme's code and styles are downloaded.
const themes = {
  Theme1: () => import('../views/Themes/HomeView.vue'), // Original design (Bootstrap)
  Theme2: () => import('../views/Themes/Theme2.vue'), // Placeholder
  Theme3: () => import('../views/Themes/Theme3.vue') // DevPrep-style design (Tailwind, light and dark)
}

const DEFAULT_THEME = 'Theme1'

if (!themes[Config.Theme]) {
  console.warn(`Unknown Theme "${Config.Theme}" in config.json; using ${DEFAULT_THEME}. Options: ${Object.keys(themes).join(', ')}.`)
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: themes[Config.Theme] ?? themes[DEFAULT_THEME]
    }
  ]
})
export default router
