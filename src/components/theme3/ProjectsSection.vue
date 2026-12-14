<script setup>
import { fetchTopRepos } from '@/services/portfolioApi'
import { useRemoteList } from '@/composables/useRemoteList'
import SectionHeading from './SectionHeading.vue'
import RemoteError from './RemoteError.vue'

const props = defineProps({
  username: { type: String, required: true },
  count: { type: Number, default: 4 },
  profileLink: { type: String, default: '' }
})

const { status, items, error, reload } = useRemoteList(() => fetchTopRepos(props.username, props.count))

const updated = (iso) => new Date(iso).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })
</script>

<template>
  <section id="projects" aria-labelledby="projects-title" class="scroll-mt-20">
    <SectionHeading id="projects-title" title="Projects" description="Public repositories on GitHub, most starred first.">
      <template #aside>
        <a
          v-if="profileLink"
          :href="profileLink"
          target="_blank"
          rel="noopener"
          class="inline-flex items-center gap-1.5 font-medium text-accent hover:text-accent-hover"
        >
          All repositories <i class="las la-external-link-alt" aria-hidden="true"></i>
        </a>
      </template>
    </SectionHeading>

    <RemoteError
      v-if="status === 'error'"
      :message="`Projects could not be loaded: ${error}`"
      :link="profileLink"
      link-label="Open GitHub"
      @retry="reload"
    />

    <div v-else class="overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
      <ul v-if="status === 'loading'" class="divide-y divide-line" aria-busy="true" aria-label="Loading projects">
        <li v-for="n in count" :key="n" class="space-y-2.5 p-5">
          <div class="skeleton h-4 w-48"></div>
          <div class="skeleton h-3 w-full max-w-md"></div>
        </li>
      </ul>

      <p v-else-if="items.length === 0" class="p-6 text-[14px] text-fg-muted">No public repositories to show yet.</p>

      <ul v-else class="divide-y divide-line">
        <li v-for="repo in items" :key="repo.id">
          <a
            :href="repo.html_url"
            target="_blank"
            rel="noopener"
            class="group flex items-start gap-4 p-5 transition-colors hover:bg-surface-2"
          >
            <span class="mt-0.5 grid size-9 shrink-0 place-items-center rounded-[10px] bg-accent-tint text-[18px] text-accent">
              <i class="las la-code-branch" aria-hidden="true"></i>
            </span>
            <span class="min-w-0 flex-1">
              <span class="flex items-baseline gap-2">
                <span class="truncate text-[15.5px] font-semibold text-fg group-hover:text-accent">{{ repo.name }}</span>
                <span class="sr-only">(opens in a new tab)</span>
              </span>
              <span class="mt-1 line-clamp-2 block text-[14px] leading-relaxed text-fg-muted">
                {{ repo.description || 'No description provided.' }}
              </span>
              <span class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-fg-subtle">
                <span v-if="repo.language" class="inline-flex items-center gap-1.5">
                  <span class="size-2 rounded-full bg-accent" aria-hidden="true"></span>{{ repo.language }}
                </span>
                <span class="inline-flex items-center gap-1 tabular-nums">
                  <i class="las la-star" aria-hidden="true"></i>{{ repo.stargazers_count }}
                  <span class="sr-only">stars</span>
                </span>
                <span>Updated {{ updated(repo.pushed_at) }}</span>
              </span>
            </span>
            <i class="las la-arrow-right mt-2 text-[16px] text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent" aria-hidden="true"></i>
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>
