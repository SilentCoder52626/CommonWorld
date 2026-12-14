<script setup>
defineProps({
  message: { type: String, required: true },
  link: { type: String, default: '' },
  linkLabel: { type: String, default: '' }
})
const emit = defineEmits(['retry'])
</script>

<template>
  <div role="alert" class="flex flex-col items-start gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card sm:flex-row sm:items-center">
    <span class="grid size-9 shrink-0 place-items-center rounded-[10px] bg-difficult-tint text-[18px] text-difficult">
      <i class="las la-exclamation-triangle" aria-hidden="true"></i>
    </span>
    <p class="flex-1 text-[14px] text-fg-muted">{{ message }}</p>
    <div class="flex gap-2">
      <a
        v-if="link"
        :href="link"
        target="_blank"
        rel="noopener"
        class="inline-flex h-8 items-center rounded-lg px-3 text-[13px] font-medium text-fg-muted hover:bg-surface-2 hover:text-fg"
        >{{ linkLabel }}</a
      >
      <button
        type="button"
        class="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-surface px-3 text-[13px] font-medium text-fg transition-colors hover:bg-surface-2"
        @click="emit('retry')"
      >
        <i class="las la-redo-alt" aria-hidden="true"></i>Try again
      </button>
    </div>
  </div>
</template>
