<script setup>
// Hero 3D object: the three layers of the work (SQL query, ASP.NET Core controller, API response)
// stacked in depth. They assemble on load, lean toward the pointer, and fan apart as the page scrolls.
// Decorative: hidden from assistive technology (the page text says the same things).
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { createSpring, hasFinePointer, prefersReducedMotion, springLoop } from '@/composables/useSpring'
import { useScrollFrame } from '@/composables/useScrollProgress'
import { highlight } from './codeHighlight'

const BASE = { rx: 16, ry: -24 }

const layers = [
  {
    id: 'sql',
    file: 'active-loans.sql',
    dot: 'bg-[#e6c07b]',
    lang: 'sql',
    pos: 'left-0 top-0 w-[76%]',
    z: -90,
    code: `SELECT l.LoanId, c.FullName, l.Outstanding
FROM   Loans l
JOIN   Customers c ON c.Id = l.CustomerId
WHERE  l.Status = 'Active'
ORDER  BY l.DisbursedOn DESC;`
  },
  {
    id: 'cs',
    file: 'LoansController.cs',
    dot: 'bg-[#7fc4dc]',
    lang: 'cs',
    pos: 'left-[10%] top-[21%] w-[84%]',
    z: 0,
    code: `[ApiController, Route("api/loans")]
public class LoansController(
    ILoanService loans) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<IActionResult> Get(int id)
        => await loans.FindAsync(id) is { } loan
            ? Ok(loan) : NotFound();
}`
  },
  {
    id: 'http',
    file: 'GET /api/loans/1042',
    dot: 'bg-[#63c79a]',
    lang: 'json',
    pos: 'left-[28%] top-[58%] w-[70%]',
    z: 100,
    front: true,
    code: `{
  "loanId": 1042,
  "status": "Active",
  "outstanding": 245000.00
}`
  }
].map((l) => ({ ...l, html: highlight(l.code, l.lang) }))

const rootRef = ref(null)
const stageRef = ref(null)
const floorRef = ref(null)
const frontRef = ref(null)
const panelRefs = []

function setPanel(i, el, isFront) {
  panelRefs[i] = el
  if (isFront) frontRef.value = el?.firstElementChild ?? null
}

// Springs start "exploded" and rotated away; the load animation is them settling on their targets.
const rx = createSpring(BASE.rx + 18, { response: 0.8, dampingRatio: 0.72 })
const ry = createSpring(BASE.ry - 40, { response: 0.8, dampingRatio: 0.72 })
const scrollTilt = createSpring(0, { response: 0.6, dampingRatio: 1 })
const spread = createSpring(4, { response: 1.1, dampingRatio: 0.78 })

function render() {
  if (!stageRef.value) return
  stageRef.value.style.transform = `rotateX(${rx.value + scrollTilt.value}deg) rotateY(${ry.value}deg)`
  layers.forEach((layer, i) => {
    const el = panelRefs[i]
    if (el) el.style.transform = `translate3d(0, 0, ${layer.z * spread.value}px)`
  })
  if (floorRef.value) {
    const s = Math.max(0.6, 1 + (spread.value - 1) * 0.18)
    floorRef.value.style.transform = `scaleX(${s})`
    floorRef.value.style.opacity = String(Math.min(1, 1 / spread.value))
  }
}

const loop = springLoop([rx, ry, scrollTilt, spread], render)
const reduced = prefersReducedMotion()
let inView = true
let observer

function onPointerMove(e) {
  if (!inView || e.pointerType !== 'mouse' || !stageRef.value) return
  const r = rootRef.value.getBoundingClientRect()
  const nx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth / 2)))
  const ny = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight / 2)))
  ry.target = BASE.ry + nx * 18
  rx.target = BASE.rx - ny * 12
  loop.kick()

  // Light catches the front panel where the pointer is.
  const front = frontRef.value
  if (front) {
    const fr = front.getBoundingClientRect()
    front.style.setProperty('--gx', `${((e.clientX - fr.left) / fr.width) * 100}%`)
    front.style.setProperty('--gy', `${((e.clientY - fr.top) / fr.height) * 100}%`)
  }
}

function onPointerLeaveWindow() {
  rx.target = BASE.rx
  ry.target = BASE.ry
  loop.kick()
}

// Scrolling the hero away separates the layers, like pulling the stack apart.
useScrollFrame(() => {
  if (reduced) return
  const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight * 0.9)))
  spread.target = 1 + p * 1.2
  scrollTilt.target = p * 14
  loop.kick()
})

onMounted(() => {
  if (reduced) {
    rx.snap(BASE.rx)
    ry.snap(BASE.ry)
    spread.snap(1)
    render()
    return
  }
  rx.target = BASE.rx
  ry.target = BASE.ry
  spread.target = 1
  render()
  loop.kick()

  observer = new IntersectionObserver(([entry]) => (inView = entry.isIntersecting))
  observer.observe(rootRef.value)
  if (hasFinePointer()) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onPointerLeaveWindow)
  }
})

onBeforeUnmount(() => {
  loop.stop()
  observer?.disconnect()
  window.removeEventListener('pointermove', onPointerMove)
  document.documentElement.removeEventListener('pointerleave', onPointerLeaveWindow)
})
</script>

<template>
  <div ref="rootRef" class="code-stack relative mx-auto h-[330px] w-full max-w-[440px] sm:h-[370px]" aria-hidden="true">
    <div class="absolute inset-0 [perspective:1400px]">
      <div class="stack-float absolute inset-0 [transform-style:preserve-3d]">
        <div ref="stageRef" class="absolute inset-0 [transform-style:preserve-3d]">
          <div
            v-for="(layer, i) in layers"
            :key="layer.id"
            :ref="(el) => setPanel(i, el, layer.front)"
            :class="['absolute', layer.pos]"
            :style="{ '--d': `${120 + i * 140}ms` }"
          >
            <div :class="['code-panel layer-in', layer.front && 'code-panel-front']">
              <div class="flex h-8 items-center gap-2 border-b border-white/[0.06] px-3.5 text-[11px] text-white/55">
                <span :class="['size-1.5 rounded-full', layer.dot]"></span>
                <span class="truncate font-mono">{{ layer.file }}</span>
                <template v-if="layer.front">
                  <span class="ml-auto rounded-md bg-[#13302a] px-1.5 py-px font-mono text-[10.5px] text-[#63c79a]">200 OK</span>
                  <span class="font-mono text-[10.5px] text-white/40">38 ms</span>
                </template>
              </div>
              <pre class="code-body" v-html="layer.html"></pre>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div ref="floorRef" class="code-floor pointer-events-none absolute inset-x-[8%] -bottom-2 h-10"></div>
  </div>
</template>
