<script setup>
import { nextTick, onMounted, ref, watch } from 'vue'

const props = defineProps({
  profile: { type: Object, required: true },
  items: { type: Array, required: true },
  activeId: { type: String, default: '' },
  socials: { type: Array, default: () => [] }
})
const emit = defineEmits(['navigate'])

// One highlight that slides to the active item, instead of each item switching its own background.
const itemRefs = {}
const indicator = ref({ y: 0, visible: false, animate: false })

function placeIndicator() {
  const el = itemRefs[props.activeId]
  indicator.value = { ...indicator.value, y: el ? el.offsetTop : 0, visible: Boolean(el) }
}

onMounted(async () => {
  placeIndicator()
  await nextTick()
  requestAnimationFrame(() => (indicator.value = { ...indicator.value, animate: true })) // no slide on first paint
})
watch(() => props.activeId, placeIndicator)
</script>

<template>
  <div class="flex h-full flex-col">
    <a href="#overview" class="mx-3 mt-5 mb-6 flex items-center gap-3 rounded-lg px-2" @click="emit('navigate')">
      <img
        :src="profile.ImageLink"
        alt=""
        width="40"
        height="40"
        class="size-10 shrink-0 rounded-[10px] bg-ink-3 object-cover ring-1 ring-white/10"
      />
      <span class="min-w-0 leading-tight">
        <span class="block truncate text-[15px] font-semibold tracking-[-0.01em] text-white">{{ profile.Name }}</span>
        <span class="block truncate text-[12px] text-white/55">{{ profile.Designation }}</span>
      </span>
    </a>

    <nav aria-label="Sections" class="scroll-ink flex-1 overflow-y-auto px-3 pb-4">
      <ul class="relative space-y-0.5">
        <li
          v-show="indicator.visible"
          class="pointer-events-none absolute inset-x-0 top-0 h-10 rounded-[10px] bg-ink-3"
          :class="indicator.animate && 'transition-transform duration-[420ms] ease-[var(--ease-out)] motion-reduce:transition-none'"
          :style="{ transform: `translateY(${indicator.y}px)` }"
          aria-hidden="true"
        ></li>
        <li v-for="item in items" :key="item.id" :ref="(el) => (itemRefs[item.id] = el)" class="relative">
          <a
            :href="`#${item.id}`"
            :aria-current="activeId === item.id ? 'location' : undefined"
            class="group flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] transition-colors duration-150"
            :class="activeId === item.id ? 'text-white' : 'text-white/70 hover:bg-ink-2 hover:text-white'"
            @click="emit('navigate')"
          >
            <i
              :class="[
                item.icon,
                'shrink-0 text-[18px]',
                activeId === item.id ? 'text-accent-soft' : 'text-white/55 group-hover:text-white/80'
              ]"
              aria-hidden="true"
            ></i>
            <span class="flex-1 truncate">{{ item.label }}</span>
          </a>
        </li>
      </ul>

      <div class="mt-4 border-t border-ink-line pt-4">
        <a
          href="/devprep/"
          class="group flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-white/70 transition-colors hover:bg-ink-2 hover:text-white"
        >
          <i class="las la-book-reader shrink-0 text-[18px] text-white/55 group-hover:text-accent-soft" aria-hidden="true"></i>
          <span class="flex-1 leading-tight">
            <span class="block text-[14px]">DevPrep</span>
            <span class="block text-[12px] text-white/45">Interview preparation app</span>
          </span>
        </a>
      </div>
    </nav>

    <div class="border-t border-ink-line px-3 py-3">
      <a
        :href="profile.ResumeLink"
        target="_blank"
        rel="noopener"
        class="flex h-10 items-center gap-3 rounded-[10px] px-3 text-[14px] text-white/70 transition-colors hover:bg-ink-2 hover:text-white"
      >
        <i class="las la-file-alt shrink-0 text-[18px] text-white/55" aria-hidden="true"></i>
        <span class="flex-1">Résumé</span>
        <i class="las la-external-link-alt text-[14px] text-white/40" aria-hidden="true"></i>
        <span class="sr-only">(opens in a new tab)</span>
      </a>
      <ul v-if="socials.length" class="mt-2 flex flex-wrap gap-1 px-1.5" aria-label="Profiles">
        <li v-for="s in socials" :key="s.label">
          <a
            :href="s.href"
            target="_blank"
            rel="noopener"
            :aria-label="s.label"
            :title="s.label"
            class="grid size-9 place-items-center rounded-lg text-[19px] text-white/55 transition-colors hover:bg-ink-2 hover:text-white"
          >
            <i :class="s.icon" aria-hidden="true"></i>
          </a>
        </li>
      </ul>
    </div>
  </div>
</template>
