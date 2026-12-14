<script setup>
defineProps({
  id: { type: String, required: true },
  title: { type: String, required: true },
  description: { type: String, default: '' }
})
</script>

<template>
  <div class="mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-6">
    <div class="min-w-0">
      <h2 :id="id" class="text-[22px] font-semibold text-fg title-snug">{{ title }}</h2>
      <p v-if="description" class="mt-1 max-w-2xl text-[14px] leading-relaxed text-fg-muted">{{ description }}</p>
    </div>
    <div v-if="$slots.aside" class="shrink-0 text-[13px] text-fg-muted"><slot name="aside" /></div>
  </div>
</template>
