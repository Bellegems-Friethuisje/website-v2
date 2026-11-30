<template>
  <figure v-if="before && after">
    <div class="relative overflow-hidden rounded-2xl" :style="{ aspectRatio: `${after.width || 4} / ${after.height || 3}` }">
      <img :src="after.url" :alt="after.alt" loading="lazy" class="absolute inset-0 h-full w-full object-cover" />
      <img :src="before.url" :alt="before.alt" loading="lazy" class="absolute inset-0 h-full w-full object-cover" :style="{ clipPath: `inset(0 ${100 - position}% 0 0)` }" />
      <span class="absolute left-3 top-3 rounded-full bg-gray-950/70 px-3 py-1 text-xs font-bold text-white">{{ lang === 'fr' ? 'Avant' : 'Voor' }}</span>
      <span class="absolute right-3 top-3 rounded-full bg-orange-500 px-3 py-1 text-xs font-bold text-white">{{ lang === 'fr' ? 'Après' : 'Na' }}</span>
      <!-- The invisible range input does the dragging (mouse, touch and keyboard);
           the handle below only shows where it is. -->
      <input v-model.number="position" type="range" min="0" max="100" step="0.1" class="before-after-range peer absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y appearance-none opacity-0" :aria-label="lang === 'fr' ? 'Comparer avant et après' : 'Voor en na vergelijken'" />
      <div class="pointer-events-none absolute inset-y-0 w-1 -translate-x-1/2 bg-white shadow" :style="{ left: `${position}%` }" />
      <div class="pointer-events-none absolute top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-white bg-orange-500 text-white shadow-lg transition-transform peer-hover:scale-110 peer-focus-visible:ring-4 peer-focus-visible:ring-orange-300 peer-active:scale-95 motion-reduce:transition-none" :style="{ left: `${position}%` }" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="h-4 w-4"><path stroke-linecap="round" stroke-linejoin="round" d="M9 7l-5 5 5 5M15 7l5 5-5 5" /></svg>
      </div>
    </div>
    <figcaption v-if="caption" class="mt-2 text-center text-sm text-gray-500">{{ caption }}</figcaption>
  </figure>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { Image, Lang } from './types'

defineProps<{ before: Image | null; after: Image | null; caption: string; lang: Lang }>()
const position = ref(50)
</script>

<style scoped>
/* A hairline native thumb, so the handle stays exactly under the pointer. */
.before-after-range::-webkit-slider-thumb { appearance: none; width: 1px; height: 100%; }
.before-after-range::-moz-range-thumb { width: 1px; height: 100%; border: 0; }
</style>
