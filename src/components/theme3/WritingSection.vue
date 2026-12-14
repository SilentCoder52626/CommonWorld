<script setup>
import { fetchTopPosts } from '@/services/portfolioApi'
import { useRemoteList } from '@/composables/useRemoteList'
import SectionHeading from './SectionHeading.vue'
import RemoteError from './RemoteError.vue'
import { vTilt } from '@/directives/tilt'

const props = defineProps({
  username: { type: String, required: true },
  count: { type: Number, default: 6 }
})

const profileLink = `https://dev.to/${props.username}`
const { status, items, error, reload } = useRemoteList(() => fetchTopPosts(props.username, props.count))
</script>

<template>
  <section id="writing" aria-labelledby="writing-title" class="scroll-mt-20">
    <SectionHeading id="writing-title" title="Writing" description="Articles published on dev.to.">
      <template #aside>
        <a :href="profileLink" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 font-medium text-accent hover:text-accent-hover">
          All articles <i class="las la-external-link-alt" aria-hidden="true"></i>
        </a>
      </template>
    </SectionHeading>

    <RemoteError
      v-if="status === 'error'"
      :message="`Articles could not be loaded: ${error}`"
      :link="profileLink"
      link-label="Open dev.to"
      @retry="reload"
    />

    <ul v-else-if="status === 'loading'" class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-busy="true" aria-label="Loading articles">
      <li v-for="n in 3" :key="n" class="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <div class="skeleton aspect-[2/1] rounded-none"></div>
        <div class="space-y-2.5 p-5">
          <div class="skeleton h-3 w-24"></div>
          <div class="skeleton h-4 w-4/5"></div>
        </div>
      </li>
    </ul>

    <p v-else-if="items.length === 0" class="rounded-2xl border border-line bg-surface p-6 text-[14px] text-fg-muted shadow-card">
      No articles published yet.
    </p>

    <ul v-else class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <li v-for="post in items" :key="post.id">
        <a
          v-tilt
          :href="post.url"
          target="_blank"
          rel="noopener"
          class="group flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-card transition-colors hover:border-line-strong"
        >
          <img
            v-if="post.cover_image"
            :src="post.cover_image"
            alt=""
            loading="lazy"
            width="1000"
            height="420"
            class="aspect-[2/1] w-full border-b border-line bg-surface-2 object-cover"
          />
          <span v-else class="grid aspect-[2/1] place-items-center border-b border-line bg-accent-tint text-[32px] text-accent" aria-hidden="true">
            <i class="las la-pen-nib"></i>
          </span>
          <span class="flex flex-1 flex-col p-5">
            <span class="text-[12.5px] text-fg-subtle">{{ post.readable_publish_date }} · {{ post.reading_time_minutes }} min read</span>
            <span class="mt-1.5 line-clamp-2 text-[16px] font-semibold leading-snug text-fg title-snug group-hover:text-accent">{{ post.title }}</span>
            <span class="mt-2 line-clamp-3 text-[14px] leading-relaxed text-fg-muted">{{ post.description }}</span>
            <span class="mt-auto inline-flex items-center gap-1.5 pt-4 text-[13.5px] font-medium text-accent">
              Read article <i class="las la-arrow-right transition-transform group-hover:translate-x-0.5" aria-hidden="true"></i>
              <span class="sr-only">(opens in a new tab)</span>
            </span>
          </span>
        </a>
      </li>
    </ul>
  </section>
</template>
