import { onBeforeUnmount, onMounted, ref } from 'vue'

/** Returns the id of the section currently in the reading band near the top of the viewport. */
export function useScrollSpy(ids) {
  const activeId = ref(ids[0])
  let observer

  onMounted(() => {
    const visible = new Set()
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id)
          else visible.delete(entry.target.id)
        }
        // First section, in page order, that crosses the band.
        const current = ids.find((id) => visible.has(id))
        if (current) activeId.value = current
      },
      { rootMargin: '-20% 0px -60% 0px' }
    )
    for (const id of ids) {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    }
  })

  onBeforeUnmount(() => observer?.disconnect())

  return activeId
}
