<script setup>
import { computed, ref } from 'vue'
import { useScrollProgress } from '@/composables/useScrollProgress'

const props = defineProps({
  role: { type: Object, required: true },
  /** Responsibilities shown before "Show all". */
  previewCount: { type: Number, default: 4 }
})

const expanded = ref(false)
const lines = computed(() => props.role.ShortDescription ?? [])
const visible = computed(() => (expanded.value ? lines.value : lines.value.slice(0, props.previewCount)))
const hidden = computed(() => Math.max(0, lines.value.length - props.previewCount))
const isCurrent = computed(() => /present/i.test(props.role.EndYear ?? ''))
// The role's dot on the timeline lights up once the reading line reaches it.
const rootRef = ref(null)
const progress = useScrollProgress(rootRef)
const reached = computed(() => progress.value > 0.02)

const listId = computed(() => `duties-${props.role.CompanyName}-${props.role.StartYear}`.replace(/[^a-z0-9]+/gi, '-').toLowerCase())
</script>

<template>
  <li ref="rootRef" class="relative grid gap-x-8 gap-y-2 py-5 pl-12 pr-5 sm:py-6 sm:pl-14 sm:pr-6 md:grid-cols-[9.5rem_minmax(0,1fr)]">
    <span
      class="absolute left-[27px] top-[27px] grid size-3.5 -translate-x-1/2 place-items-center rounded-full border-2 bg-surface transition-[border-color,scale] duration-300 sm:left-[31px] sm:top-[31px]"
      :class="reached ? 'scale-110 border-accent' : 'border-line-strong'"
      aria-hidden="true"
    >
      <span class="size-1.5 rounded-full bg-accent transition-opacity duration-300" :class="reached ? 'opacity-100' : 'opacity-0'"></span>
    </span>
    <div class="text-[13px] tabular-nums text-fg-subtle md:pt-0.5">
      {{ role.StartYear }} – {{ role.EndYear }}
      <span
        v-if="isCurrent"
        class="ml-2 inline-flex items-center gap-1.5 rounded-md bg-confident-tint px-1.5 py-0.5 text-[12px] font-medium text-confident md:ml-0 md:mt-2 md:flex md:w-fit"
      >
        <span class="size-1.5 rounded-full bg-confident" aria-hidden="true"></span>Current
      </span>
    </div>
    <div class="min-w-0">
      <h3 class="text-[17px] font-semibold text-fg title-snug">{{ role.JobTitle }}</h3>
      <p class="mt-0.5 text-[14px] font-medium text-accent">{{ role.CompanyName }}</p>
      <ul :id="listId" class="mt-3 list-disc space-y-1.5 pl-5 text-[14.5px] leading-relaxed text-fg-muted marker:text-fg-subtle">
        <li v-for="(line, i) in visible" :key="i">{{ line }}</li>
      </ul>
      <button
        v-if="hidden > 0"
        type="button"
        :aria-expanded="expanded"
        :aria-controls="listId"
        class="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg px-2 -ml-2 text-[13px] font-medium text-accent transition-colors hover:bg-accent-tint"
        @click="expanded = !expanded"
      >
        {{ expanded ? 'Show fewer' : `Show ${hidden} more` }}
        <i :class="['las text-[14px] transition-transform', expanded ? 'la-arrow-up' : 'la-arrow-right rotate-90']" aria-hidden="true"></i>
      </button>
    </div>
  </li>
</template>
