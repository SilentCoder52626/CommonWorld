import { createSpring, hasFinePointer, prefersReducedMotion, springLoop } from '@/composables/useSpring'

/**
 * v-tilt: the element leans toward the pointer in 3D and catches a soft highlight where the pointer is.
 * Mouse/trackpad only; skipped entirely when the visitor prefers reduced motion.
 * Usage: <div v-tilt> or <div v-tilt="{ max: 4 }">
 */
export const vTilt = {
  mounted(el, binding) {
    if (!hasFinePointer() || prefersReducedMotion()) return
    const max = binding.value?.max ?? 5
    const config = { response: 0.45, dampingRatio: 0.78 }
    const rx = createSpring(0, config)
    const ry = createSpring(0, config)
    const lift = createSpring(0, config)

    const loop = springLoop([rx, ry, lift], () => {
      el.style.transform = `perspective(900px) rotateX(${rx.value}deg) rotateY(${ry.value}deg) translateZ(${lift.value}px)`
    })

    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      const px = (e.clientX - r.left) / r.width
      const py = (e.clientY - r.top) / r.height
      ry.target = (px - 0.5) * 2 * max
      rx.target = -(py - 0.5) * 2 * max
      lift.target = 8
      el.style.setProperty('--gx', `${px * 100}%`)
      el.style.setProperty('--gy', `${py * 100}%`)
      loop.kick()
    }
    const onLeave = () => {
      rx.target = ry.target = lift.target = 0
      loop.kick()
    }

    el.classList.add('tilt')
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    el._tiltCleanup = () => {
      loop.stop()
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
    }
  },
  unmounted(el) {
    el._tiltCleanup?.()
  }
}
