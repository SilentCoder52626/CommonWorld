import { onBeforeUnmount, onMounted, ref } from 'vue'

// One passive scroll/resize listener shared by every subscriber, batched into a single animation frame.
const subscribers = new Set()
let scheduled = false

function flush() {
  scheduled = false
  for (const fn of subscribers) fn()
}
function schedule() {
  if (scheduled) return
  scheduled = true
  requestAnimationFrame(flush)
}

/** Calls fn on every frame in which the page scrolled or resized (and once on mount). */
export function useScrollFrame(fn) {
  onMounted(() => {
    if (subscribers.size === 0) {
      window.addEventListener('scroll', schedule, { passive: true })
      window.addEventListener('resize', schedule, { passive: true })
    }
    subscribers.add(fn)
    fn()
  })
  onBeforeUnmount(() => {
    subscribers.delete(fn)
    if (subscribers.size === 0) {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  })
}

/**
 * How far a reading line (a fraction of the viewport height from the top) has travelled through an element:
 * 0 before the line reaches the element's top, 1 once it passes the bottom.
 */
export function useScrollProgress(elRef, line = 0.55) {
  const progress = ref(0)
  useScrollFrame(() => {
    const el = elRef.value
    if (!el) return
    const rect = el.getBoundingClientRect()
    const y = window.innerHeight * line - rect.top
    progress.value = Math.min(1, Math.max(0, y / Math.max(1, rect.height)))
  })
  return progress
}
