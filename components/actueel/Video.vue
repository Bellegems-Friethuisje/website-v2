<template>
  <figure v-if="videoId" class="overflow-hidden rounded-2xl border border-gray-100 bg-gray-950">
    <iframe v-if="playing" class="aspect-video w-full" :src="`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1`" :title="title || 'Video'" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen />
    <button v-else type="button" class="flex aspect-video w-full flex-col items-center justify-center gap-3 p-4 text-white" @click="playing = true">
      <span class="flex h-16 w-16 items-center justify-center rounded-full bg-orange-500 text-2xl" aria-hidden="true">▶</span>
      <span class="font-bold">{{ title || (lang === 'fr' ? 'Voir la vidéo' : 'Bekijk de video') }}</span>
      <span class="text-xs text-gray-400">{{ lang === 'fr' ? 'La vidéo est chargée depuis YouTube après le clic.' : 'De video wordt na het klikken van YouTube geladen.' }}</span>
    </button>
  </figure>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import type { Lang } from './types'

const props = defineProps<{ url: string; title: string; lang: Lang }>()
const playing = ref(false)
const videoId = computed(() => props.url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/)?.[1])
</script>
