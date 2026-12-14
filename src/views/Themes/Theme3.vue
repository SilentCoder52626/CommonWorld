<script setup>
// Theme3: the portfolio in DevPrep's design language (ink-navy sidebar, teal accent, light and dark).
// Select it with "Theme": "Theme3" in config.json.
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import Config from '/config.json'
import '@/assets/css/theme3.css'
import { useColorScheme } from '@/composables/useColorScheme'
import { useScrollSpy } from '@/composables/useScrollSpy'
import SidebarContent from '@/components/theme3/SidebarContent.vue'
import SectionHeading from '@/components/theme3/SectionHeading.vue'
import ExperienceItem from '@/components/theme3/ExperienceItem.vue'
import ProjectsSection from '@/components/theme3/ProjectsSection.vue'
import WritingSection from '@/components/theme3/WritingSection.vue'
import ContactSection from '@/components/theme3/ContactSection.vue'
import CodeStack from '@/components/theme3/CodeStack.vue'
import { useScrollProgress } from '@/composables/useScrollProgress'
import { vTilt } from '@/directives/tilt'

const profile = Config.PersonalInformation
const services = Config.ServiceInformation ?? []
const education = Config.EducationInformation ?? []
const experience = Config.ExperienceInformation ?? []
const skills = Config.SkillInformation ?? []

const navItems = [
  { id: 'overview', label: 'Overview', icon: 'las la-user' },
  { id: 'experience', label: 'Experience', icon: 'las la-briefcase' },
  { id: 'skills', label: 'Skills', icon: 'las la-layer-group' },
  Config.GithubUserName && { id: 'projects', label: 'Projects', icon: 'las la-code-branch' },
  services.length && { id: 'services', label: 'Services', icon: 'las la-tools' },
  education.length && { id: 'education', label: 'Education', icon: 'las la-graduation-cap' },
  Config.DevToUserName && { id: 'writing', label: 'Writing', icon: 'las la-pen-nib' },
  Config.ContactMeEmail && { id: 'contact', label: 'Contact', icon: 'las la-envelope' }
].filter(Boolean)

const socials = [
  { label: 'GitHub', href: Config.GithubLink, icon: 'lab la-github' },
  { label: 'LinkedIn', href: Config.LinkedInLink, icon: 'lab la-linkedin' },
  { label: 'dev.to', href: Config.DevToUserName && `https://dev.to/${Config.DevToUserName}`, icon: 'lab la-dev' },
  { label: 'Twitter', href: Config.TwitterLink, icon: 'lab la-twitter' },
  { label: 'Instagram', href: Config.InstagramLink, icon: 'lab la-instagram' },
  { label: 'YouTube', href: Config.YoutubeLink, icon: 'lab la-youtube' }
].filter((s) => s.href)

const { isDark, toggle: toggleScheme } = useColorScheme()
const activeId = useScrollSpy(navItems.map((i) => i.id))
const activeLabel = computed(() => navItems.find((i) => i.id === activeId.value)?.label)

// "At a glance" facts, all derived from config.json.
const currentRole = experience.find((e) => /present/i.test(e.EndYear ?? '')) ?? experience[0]
const firstYear = Math.min(...experience.map((e) => Number(String(e.StartYear).match(/\d{4}/)?.[0])).filter(Boolean))
const glance = [
  Number.isFinite(firstYear) && ['Working since', String(firstYear)],
  ['Roles', experience.length],
  ['Skills', new Set(skills.flatMap((g) => g.Skills)).size],
  ['Based in', profile.Address]
].filter(Boolean)

// Experience timeline: the line fills as the reading line moves through the roles.
const timelineRef = ref(null)
const timelineProgress = useScrollProgress(timelineRef)

const yearRange = (e) => [e.StartYear, e.EndYear].filter(Boolean).join(' – ')

// ---- Mobile drawer: focus moves in, Tab is trapped, Escape closes and returns focus. ----
const drawerOpen = ref(false)
const drawerRef = ref(null)
const menuButtonRef = ref(null)

function closeDrawer({ restoreFocus = true } = {}) {
  drawerOpen.value = false
  if (restoreFocus) menuButtonRef.value?.focus()
}

function onDrawerKey(e) {
  if (e.key === 'Escape') return closeDrawer()
  if (e.key !== 'Tab' || !drawerRef.value) return
  const focusable = drawerRef.value.querySelectorAll('a[href], button:not([disabled])')
  const first = focusable[0]
  const last = focusable[focusable.length - 1]
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault()
    last?.focus()
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault()
    first?.focus()
  }
}

watch(drawerOpen, async (open) => {
  document.body.style.overflow = open ? 'hidden' : ''
  if (open) {
    window.addEventListener('keydown', onDrawerKey)
    await nextTick()
    drawerRef.value?.querySelector('a, button')?.focus()
  } else {
    window.removeEventListener('keydown', onDrawerKey)
  }
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onDrawerKey)
  document.body.style.overflow = ''
})

const iconButton =
  'inline-flex size-10 shrink-0 items-center justify-center rounded-[10px] text-[19px] text-fg-muted transition-colors duration-150 hover:bg-surface-2 hover:text-fg'
const buttonBase =
  'inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] px-4 text-sm font-medium transition-[background-color,color,border-color,transform] duration-150 active:scale-[0.98]'
const primaryButton = `${buttonBase} bg-accent text-accent-fg shadow-card hover:bg-accent-hover`
const secondaryButton = `${buttonBase} border border-line-strong bg-surface text-fg hover:border-fg-subtle hover:bg-surface-2`
</script>

<template>
  <div class="min-h-dvh">
    <a
      href="#main"
      class="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-surface focus:px-3 focus:py-2 focus:shadow-lift"
    >
      Skip to content
    </a>

    <!-- Desktop sidebar -->
    <aside class="fixed inset-y-0 left-0 z-30 hidden w-[264px] bg-ink lg:block" aria-label="Sidebar">
      <SidebarContent :profile="profile" :items="navItems" :active-id="activeId" :socials="socials" />
    </aside>

    <!-- Mobile / tablet drawer -->
    <div v-if="drawerOpen" class="fixed inset-0 z-50 lg:hidden">
      <div class="fade-enter absolute inset-0 bg-[rgb(8_12_22/0.55)]" aria-hidden="true" @click="closeDrawer()"></div>
      <div
        ref="drawerRef"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        class="drawer-enter absolute inset-y-0 left-0 w-[min(86vw,300px)] bg-ink shadow-lift"
      >
        <button
          type="button"
          aria-label="Close navigation"
          class="absolute right-3 top-5 z-10 grid size-9 place-items-center rounded-lg text-[20px] text-white/70 hover:bg-ink-2 hover:text-white"
          @click="closeDrawer()"
        >
          <i class="las la-times" aria-hidden="true"></i>
        </button>
        <SidebarContent
          :profile="profile"
          :items="navItems"
          :active-id="activeId"
          :socials="socials"
          @navigate="closeDrawer({ restoreFocus: false })"
        />
      </div>
    </div>

    <div class="lg:pl-[264px]">
      <!-- Top bar -->
      <header class="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur-md supports-[backdrop-filter]:bg-surface/80">
        <div class="mx-auto flex h-14 max-w-[1120px] items-center gap-2 px-3 sm:px-6 lg:px-10">
          <button
            ref="menuButtonRef"
            type="button"
            aria-label="Open navigation"
            :aria-expanded="drawerOpen"
            :class="[iconButton, 'lg:hidden']"
            @click="drawerOpen = true"
          >
            <i class="las la-bars" aria-hidden="true"></i>
          </button>
          <a href="#overview" class="truncate rounded-lg text-[15px] font-semibold tracking-[-0.01em] text-fg lg:hidden">{{ profile.Name }}</a>

          <p class="hidden items-center gap-1 text-[13px] text-fg-subtle lg:flex" aria-hidden="true">
            Portfolio
            <template v-if="activeLabel">
              <i class="las la-angle-right text-[12px] opacity-70"></i>
              <span class="text-fg-muted">{{ activeLabel }}</span>
            </template>
          </p>

          <div class="ml-auto flex items-center gap-1">
            <a
              href="/devprep/"
              class="mr-1 inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium text-fg-subtle hover:bg-surface-2 hover:text-fg max-sm:hidden"
            >
              <i class="las la-book-reader text-[16px]" aria-hidden="true"></i>
              DevPrep
            </a>
            <button
              type="button"
              :class="iconButton"
              :aria-label="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
              :title="isDark ? 'Switch to light theme' : 'Switch to dark theme'"
              @click="toggleScheme"
            >
              <Transition name="icon-swap" mode="out-in">
                <i :key="isDark ? 'sun' : 'moon'" :class="['las', isDark ? 'la-sun' : 'la-moon']" aria-hidden="true"></i>
              </Transition>
            </button>
          </div>
        </div>
      </header>

      <main id="main" tabindex="-1" class="mx-auto w-full max-w-[1120px] space-y-14 px-4 pb-24 pt-6 outline-none sm:px-6 lg:px-10 lg:pt-10">
        <!-- Overview -->
        <section id="overview" aria-labelledby="overview-title" class="scroll-mt-20">
          <div class="grid items-center gap-x-10 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] xl:grid-cols-[minmax(0,1fr)_minmax(0,27rem)]">
          <div class="min-w-0">
          <div class="enter flex flex-col gap-6 sm:flex-row sm:items-start" style="--d: 0ms">
            <img
              :src="profile.ImageLink"
              alt=""
              width="96"
              height="96"
              class="size-20 shrink-0 rounded-2xl border border-line bg-surface-2 object-cover shadow-card sm:size-24"
            />
            <div class="min-w-0">
              <h1 id="overview-title" class="text-[30px] font-semibold text-fg title-display sm:text-[38px]">{{ profile.Name }}</h1>
              <p class="mt-1.5 text-[16px] text-fg-muted">
                {{ profile.Designation }}<template v-if="profile.Address">, {{ profile.Address }}</template>
              </p>
            </div>
          </div>

          <p class="enter mt-6 max-w-[62ch] text-[16.5px] leading-[1.7] text-fg-muted" style="--d: 120ms">I'm {{ profile.Name }}, {{ profile.ShortDescription }}</p>

          <div class="enter mt-6 flex flex-wrap gap-2" style="--d: 240ms">
            <a v-if="Config.ContactMeEmail" href="#contact" :class="primaryButton">
              <i class="las la-envelope text-[17px]" aria-hidden="true"></i>Get in touch
            </a>
            <a v-if="profile.ResumeLink" :href="profile.ResumeLink" target="_blank" rel="noopener" :class="secondaryButton">
              <i class="las la-file-alt text-[17px]" aria-hidden="true"></i>View résumé
              <span class="sr-only">(opens in a new tab)</span>
            </a>
            <a href="/devprep/" :class="secondaryButton">
              <i class="las la-book-reader text-[17px]" aria-hidden="true"></i>Open DevPrep
            </a>
          </div>

          </div>

          <!-- 3D: the layers of the work, SQL to controller to API response -->
          <CodeStack class="max-sm:-my-6 max-sm:scale-[0.82]" />
          </div>

          <!-- At a glance, styled like DevPrep's overview panel -->
          <div class="enter mt-10 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6" style="--d: 360ms">
            <div v-if="currentRole" class="flex flex-col gap-1">
              <p class="flex items-center gap-2 text-[13px] text-fg-muted">
                <span class="size-2 rounded-full bg-confident" aria-hidden="true"></span>
                Currently, since {{ currentRole.StartYear }}
              </p>
              <p class="text-[20px] font-semibold text-fg title-snug">
                {{ currentRole.JobTitle }} <span class="font-normal text-fg-muted">at</span> {{ currentRole.CompanyName }}
              </p>
            </div>
            <dl class="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-line pt-5 text-[13px] lg:grid-cols-4">
              <div v-for="[label, value] in glance" :key="label" class="min-w-0">
                <dt class="text-fg-muted">{{ label }}</dt>
                <dd class="mt-0.5 truncate text-[20px] font-semibold tabular-nums text-fg">{{ value }}</dd>
              </div>
            </dl>
          </div>
        </section>

        <!-- Experience -->
        <section id="experience" aria-labelledby="experience-title" class="scroll-mt-20">
          <SectionHeading id="experience-title" title="Experience" />
          <div ref="timelineRef" class="relative overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <!-- Timeline line: fills as you read down through the roles -->
            <div class="pointer-events-none absolute bottom-10 top-10 left-[27px] w-0.5 -translate-x-1/2 rounded-full bg-line sm:left-[31px]" aria-hidden="true">
              <div class="h-full origin-top rounded-full bg-accent" :style="{ transform: `scaleY(${timelineProgress})` }"></div>
            </div>
          <ol class="divide-y divide-line">
            <ExperienceItem v-for="role in experience" :key="`${role.CompanyName}-${role.StartYear}`" :role="role" />
          </ol>
          </div>
        </section>

        <!-- Skills -->
        <section id="skills" aria-labelledby="skills-title" class="scroll-mt-20">
          <SectionHeading id="skills-title" title="Skills" />
          <div class="grid gap-4 md:grid-cols-2">
            <div v-for="group in skills" :key="group.Category" class="rounded-2xl border border-line bg-surface p-5 shadow-card">
              <h3 class="text-[15px] font-semibold text-fg">{{ group.Category }}</h3>
              <ul class="mt-3 flex flex-wrap gap-1.5" :aria-label="group.Category">
                <li
                  v-for="skill in group.Skills"
                  :key="skill"
                  class="rounded-lg border border-line bg-surface-2 px-2.5 py-1 text-[13px] text-fg-muted"
                >
                  {{ skill }}
                </li>
              </ul>
            </div>
          </div>
        </section>

        <ProjectsSection
          v-if="Config.GithubUserName"
          :username="Config.GithubUserName"
          :count="Config.GithubProjectContToShow || 4"
          :profile-link="Config.GithubLink"
        />

        <!-- Services -->
        <section v-if="services.length" id="services" aria-labelledby="services-title" class="scroll-mt-20">
          <SectionHeading id="services-title" title="Services" description="The kind of work I take on." />
          <div class="grid gap-4 sm:grid-cols-2">
            <div v-for="service in services" :key="service.Topic" v-tilt="{ max: 4 }" class="flex gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
              <span class="grid size-10 shrink-0 place-items-center rounded-[10px] bg-accent-tint text-[21px] text-accent">
                <i :class="service.la_icon" aria-hidden="true"></i>
              </span>
              <div class="min-w-0">
                <h3 class="text-[15.5px] font-semibold text-fg title-snug">{{ service.Topic }}</h3>
                <p class="mt-1.5 text-[14px] leading-relaxed text-fg-muted">{{ service.ShortDescription }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Education -->
        <section v-if="education.length" id="education" aria-labelledby="education-title" class="scroll-mt-20">
          <SectionHeading id="education-title" title="Education" />
          <ul class="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
            <li
              v-for="edu in education"
              :key="edu.Course"
              class="grid gap-x-8 gap-y-1 p-5 sm:p-6 md:grid-cols-[9.5rem_minmax(0,1fr)]"
            >
              <p class="text-[13px] tabular-nums text-fg-subtle md:pt-0.5">{{ yearRange(edu) }}</p>
              <div class="min-w-0">
                <h3 class="text-[16px] font-semibold text-fg title-snug">{{ edu.Course }}</h3>
                <p class="mt-0.5 text-[14px] font-medium text-accent">{{ edu.University }}</p>
                <p v-if="edu.ShortDescription" class="mt-2 text-[14px] leading-relaxed text-fg-muted">{{ edu.ShortDescription }}</p>
              </div>
            </li>
          </ul>
        </section>

        <WritingSection v-if="Config.DevToUserName" :username="Config.DevToUserName" />

        <ContactSection v-if="Config.ContactMeEmail" :form-id="Config.ContactMeEmail" :links="socials.slice(0, 3)" />
      </main>

      <footer class="border-t border-line">
        <div class="mx-auto flex max-w-[1120px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-[13px] text-fg-subtle sm:px-6 lg:px-10">
          <p>© {{ new Date().getFullYear() }} {{ profile.Name }}</p>
          <a href="#overview" class="inline-flex items-center gap-1.5 rounded-lg hover:text-fg">
            <i class="las la-arrow-up" aria-hidden="true"></i>Back to top
          </a>
        </div>
      </footer>
    </div>
  </div>
</template>
