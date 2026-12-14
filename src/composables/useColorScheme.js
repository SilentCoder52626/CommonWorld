import { computed, onBeforeUnmount, ref, watchEffect } from 'vue'

const STORAGE_KEY = 'commonworld:color-scheme'

function readStored() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY)
    return value === 'light' || value === 'dark' ? value : null
  } catch {
    return null
  }
}

/**
 * Light / dark mode for themes that style themselves from html[data-theme].
 * Follows the OS until the visitor picks one; the choice is remembered in localStorage.
 */
export function useColorScheme() {
  const media = window.matchMedia('(prefers-color-scheme: dark)')
  const systemDark = ref(media.matches)
  const chosen = ref(readStored())

  const onSystemChange = (e) => (systemDark.value = e.matches)
  media.addEventListener('change', onSystemChange)
  onBeforeUnmount(() => media.removeEventListener('change', onSystemChange))

  const scheme = computed(() => chosen.value ?? (systemDark.value ? 'dark' : 'light'))
  const isDark = computed(() => scheme.value === 'dark')

  watchEffect(() => {
    const root = document.documentElement
    root.dataset.theme = scheme.value
    root.style.colorScheme = scheme.value
  })

  function toggle() {
    chosen.value = isDark.value ? 'light' : 'dark'
    try {
      window.localStorage.setItem(STORAGE_KEY, chosen.value)
    } catch {
      /* storage unavailable (private mode): the choice lasts for this visit */
    }
  }

  return { scheme, isDark, toggle }
}
