import { onMounted, ref } from 'vue'

/**
 * Loads a list once on mount and exposes loading / ready / error states plus a retry.
 * @param {() => Promise<any[]>} loader
 */
export function useRemoteList(loader) {
  const status = ref('loading')
  const items = ref([])
  const error = ref('')

  async function load() {
    status.value = 'loading'
    error.value = ''
    try {
      items.value = await loader()
      status.value = 'ready'
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e)
      status.value = 'error'
    }
  }

  onMounted(load)

  return { status, items, error, reload: load }
}
