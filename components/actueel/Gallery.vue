<template>
  <div class="grid grid-cols-2 gap-3 sm:grid-cols-3">
    <figure v-for="(item, i) in photos" :key="item._id">
      <!-- Still a real link: it works without JavaScript and with Ctrl/middle click. -->
      <!-- data-vike="false": otherwise the client router follows the link too. -->
      <a :href="item.image.url" data-vike="false" class="block cursor-zoom-in overflow-hidden rounded-xl" @click.exact.prevent="open(i)">
        <img :src="item.image.url" :alt="item.image.alt" loading="lazy" class="aspect-square w-full object-cover transition-transform duration-300 hover:scale-105" />
      </a>
      <figcaption v-if="item.caption" class="mt-1 text-xs text-gray-500">{{ item.caption }}</figcaption>
    </figure>
  </div>

  <!-- A modal <dialog> sits above everything, traps focus and closes on Escape. -->
  <dialog ref="dialog" class="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none bg-gray-950/95 p-0 text-white backdrop:bg-transparent"
    :aria-label="t('Fotoweergave', 'Visionneuse de photos')"
    @close="closed" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)">
    <div v-if="current" class="flex h-full w-full touch-pan-y flex-col items-center justify-center gap-3 px-2 py-16 sm:px-20"
      @click.self="close" @pointerdown="swipeStart" @pointerup="swipeEnd">
      <img :key="current.image.url" :src="current.image.url" :alt="current.image.alt" draggable="false" class="min-h-0 max-w-full select-none rounded-lg object-contain" />
      <p v-if="current.caption" class="max-w-xl text-center text-sm text-gray-200">{{ current.caption }}</p>
    </div>

    <p v-if="photos.length > 1" class="absolute left-4 top-5 text-sm font-bold tabular-nums text-gray-300" aria-live="polite">{{ index + 1 }} / {{ photos.length }}</p>
    <button type="button" autofocus :class="[button, 'right-3 top-3']" :aria-label="t('Sluiten', 'Fermer')" @click="close">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="h-5 w-5"><path stroke-linecap="round" d="M6 18L18 6M6 6l12 12" /></svg>
    </button>
    <template v-if="photos.length > 1">
      <button type="button" :class="[button, arrow, 'left-3']" :aria-label="t('Vorige foto', 'Photo précédente')" @click="step(-1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="h-6 w-6"><path stroke-linecap="round" stroke-linejoin="round" d="M15 18l-6-6 6-6" /></svg>
      </button>
      <button type="button" :class="[button, arrow, 'right-3']" :aria-label="t('Volgende foto', 'Photo suivante')" @click="step(1)">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" class="h-6 w-6"><path stroke-linecap="round" stroke-linejoin="round" d="M9 18l6-6-6-6" /></svg>
      </button>
    </template>
  </dialog>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import type { Image, Lang } from './types'

const props = defineProps<{ items: Array<{ _id: string; image: Image | null; caption: string }>; lang: Lang }>()
const t = (nl: string, fr: string) => (props.lang === 'fr' ? fr : nl)
const photos = computed(() => props.items.filter((i): i is { _id: string; image: Image; caption: string } => !!i.image))

const dialog = ref<HTMLDialogElement>()
const index = ref(-1)
const current = computed(() => photos.value[index.value])

// Arrows sit at the bottom on phones, so they never cover the photo.
const button = 'absolute flex h-11 w-11 items-center justify-center rounded-full bg-white/15 transition-colors hover:bg-orange-500'
const arrow = 'bottom-3 sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2'

function open(i: number) {
  index.value = i
  dialog.value?.showModal()
  document.documentElement.style.overflow = 'hidden'
}
const close = () => dialog.value?.close()
function closed() {
  index.value = -1
  document.documentElement.style.overflow = ''
}
// Leaving the page with the viewer open must not leave scrolling locked.
onBeforeUnmount(() => {
  if (index.value >= 0) closed()
})

function step(direction: number) {
  const count = photos.value.length
  if (count) index.value = (index.value + direction + count) % count
}

let startX: number | null = null
const swipeStart = (event: PointerEvent) => (startX = event.pointerType === 'mouse' ? null : event.clientX)
function swipeEnd(event: PointerEvent) {
  if (startX === null) return
  const distance = event.clientX - startX
  if (Math.abs(distance) > 50) step(distance < 0 ? 1 : -1)
  startX = null
}
</script>
