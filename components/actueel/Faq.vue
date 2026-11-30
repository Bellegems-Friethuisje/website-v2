<template>
  <div class="flex flex-col gap-3">
    <div v-for="item in items" :key="item._id"
      :class="['overflow-hidden rounded-2xl border shadow-sm transition-all duration-300', isOpen(item._id) ? 'border-orange-300 bg-orange-50/60 shadow-md' : 'border-gray-100 bg-white hover:border-orange-200 hover:shadow-md']">
      <h3>
        <button :id="`faq-q-${item._id}`" type="button" class="group flex w-full cursor-pointer items-center gap-4 p-5 text-left"
          :aria-expanded="isOpen(item._id)" :aria-controls="`faq-a-${item._id}`" @click="toggle(item._id)">
          <span class="flex-1 font-bold text-gray-900">{{ item.question }}</span>
          <!-- The plus turns into a cross. -->
          <span :class="['flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all duration-300 motion-reduce:transition-none', isOpen(item._id) ? 'rotate-[135deg] bg-orange-500 text-white' : 'bg-orange-50 text-orange-500 group-hover:scale-110']" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="h-4 w-4"><path stroke-linecap="round" d="M12 5v14M5 12h14" /></svg>
          </span>
        </button>
      </h3>
      <!-- Animating a grid row from 0fr to 1fr slides to the real height. The answer
           stays in the HTML (for Google); "invisible" hides it from keyboard and screen reader. -->
      <div :id="`faq-a-${item._id}`" role="region" :aria-labelledby="`faq-q-${item._id}`"
        :class="['grid transition-all duration-300 ease-out motion-reduce:transition-none', isOpen(item._id) ? 'visible grid-rows-[1fr]' : 'invisible grid-rows-[0fr]']">
        <div class="overflow-hidden">
          <p :class="['whitespace-pre-line px-5 pb-5 text-sm leading-relaxed text-gray-600 transition-all duration-300 motion-reduce:transition-none', isOpen(item._id) ? 'translate-y-0 opacity-100 delay-100' : '-translate-y-2 opacity-0']">{{ item.answer }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

defineProps<{ items: Array<{ _id: string; question: string; answer: string }> }>()
const opened = ref(new Set<string>())
const isOpen = (id: string) => opened.value.has(id)
function toggle(id: string) {
  const next = new Set(opened.value)
  if (!next.delete(id)) next.add(id)
  opened.value = next
}
</script>
