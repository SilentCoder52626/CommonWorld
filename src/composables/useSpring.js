// Small spring physics for interactive, interruptible motion (no animation library needed).
// A spring is described the way Apple describes it: response (seconds to reach the target)
// and damping ratio (1 = no overshoot, below 1 = a little bounce).
// Changing `target` mid-flight continues from the current value and velocity, so motion never snaps.

export function createSpring(value, { response = 0.4, dampingRatio = 1 } = {}) {
  const omega = (2 * Math.PI) / response
  const stiffness = omega * omega
  const damping = 2 * dampingRatio * omega

  const spring = {
    value,
    target: value,
    velocity: 0,
    /** Advances by dt seconds; returns true once the spring has come to rest. */
    step(dt) {
      const force = -stiffness * (spring.value - spring.target) - damping * spring.velocity
      spring.velocity += force * dt
      spring.value += spring.velocity * dt
      if (Math.abs(spring.velocity) < 0.002 && Math.abs(spring.value - spring.target) < 0.002) {
        spring.value = spring.target
        spring.velocity = 0
        return true
      }
      return false
    },
    snap(to = spring.target) {
      spring.value = spring.target = to
      spring.velocity = 0
    }
  }
  return spring
}

/** Runs the springs on requestAnimationFrame only while any of them is moving. */
export function springLoop(springs, render) {
  let raf = 0
  let last = 0

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 1 / 30) // clamp after tab switches / long frames
    last = now
    let settled = true
    for (const s of springs) settled = s.step(dt) && settled
    render()
    raf = settled ? 0 : requestAnimationFrame(frame)
  }

  return {
    kick() {
      if (raf) return
      last = performance.now()
      raf = requestAnimationFrame(frame)
    },
    stop() {
      cancelAnimationFrame(raf)
      raf = 0
    }
  }
}

export const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const hasFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches
