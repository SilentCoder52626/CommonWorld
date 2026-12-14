<script setup>
import { onBeforeUnmount, ref } from 'vue'
import SectionHeading from './SectionHeading.vue'

const props = defineProps({
  /** FormSubmit endpoint id (config.json ContactMeEmail). */
  formId: { type: String, required: true },
  links: { type: Array, default: () => [] }
})

const action = `https://formsubmit.co/${props.formId}`
const returnUrl = window.location.origin
const sending = ref(false)

// Coming back from FormSubmit with the browser's Back button restores this page from cache: re-enable the button.
const resetSending = () => (sending.value = false)
window.addEventListener('pageshow', resetSending)
onBeforeUnmount(() => window.removeEventListener('pageshow', resetSending))

const fields = [
  { name: 'name', label: 'Your name', type: 'text', autocomplete: 'name', half: true },
  { name: 'email', label: 'Email address', type: 'email', autocomplete: 'email', half: true },
  { name: 'subject', label: 'Subject', type: 'text', autocomplete: 'off' }
]

const inputClass =
  'w-full rounded-[10px] border border-line bg-surface-2 px-3 text-[14.5px] text-fg placeholder:text-fg-subtle transition-colors focus:border-accent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-accent/20'
</script>

<template>
  <section id="contact" aria-labelledby="contact-title" class="scroll-mt-20">
    <SectionHeading id="contact-title" title="Contact" />

    <div class="grid gap-6 rounded-2xl border border-line bg-surface p-5 shadow-card sm:p-6 lg:grid-cols-[minmax(0,18rem)_minmax(0,1fr)] lg:gap-10">
      <div>
        <p class="text-[17px] font-semibold text-fg title-snug">Interested in working together?</p>
        <p class="mt-2 text-[14px] leading-relaxed text-fg-muted">
          Send a message about a role, a project or a question, and I'll reply by email.
        </p>
        <ul v-if="links.length" class="mt-5 space-y-1">
          <li v-for="l in links" :key="l.label">
            <a
              :href="l.href"
              target="_blank"
              rel="noopener"
              class="-mx-2 flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[14px] text-fg-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              <i :class="[l.icon, 'text-[18px] text-fg-subtle']" aria-hidden="true"></i>{{ l.label }}
            </a>
          </li>
        </ul>
      </div>

      <form :action="action" method="POST" class="grid gap-4 sm:grid-cols-2" @submit="sending = true">
        <input type="hidden" name="_next" :value="returnUrl" />
        <input type="hidden" name="_captcha" value="false" />

        <div v-for="f in fields" :key="f.name" :class="f.half ? '' : 'sm:col-span-2'">
          <label :for="`contact-${f.name}`" class="mb-1.5 block text-[13px] font-medium text-fg">{{ f.label }}</label>
          <input
            :id="`contact-${f.name}`"
            :name="f.name"
            :type="f.type"
            :autocomplete="f.autocomplete"
            required
            :class="[inputClass, 'h-11']"
          />
        </div>

        <div class="sm:col-span-2">
          <label for="contact-message" class="mb-1.5 block text-[13px] font-medium text-fg">Message</label>
          <textarea id="contact-message" name="message" rows="5" required :class="[inputClass, 'resize-y py-2.5 leading-relaxed']"></textarea>
        </div>

        <div class="flex items-center gap-3 sm:col-span-2">
          <button
            type="submit"
            :disabled="sending"
            class="inline-flex h-11 items-center gap-2 rounded-[10px] bg-accent px-5 text-[14.5px] font-medium text-accent-fg shadow-card transition-[background-color,transform] duration-150 hover:bg-accent-hover active:scale-[0.98] disabled:opacity-60"
          >
            <i class="las la-paper-plane text-[17px]" aria-hidden="true"></i>
            {{ sending ? 'Sending…' : 'Send message' }}
          </button>
          <p class="text-[12.5px] text-fg-subtle">All fields are required.</p>
        </div>
      </form>
    </div>
  </section>
</template>
