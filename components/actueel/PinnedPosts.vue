<template>
  <!-- The date is checked again here, because the list may be a few minutes old. -->
  <!-- Links to the overview, not the post, so Google is less likely to show posts as sitelinks. -->
  <section v-if="posts.length" class="mx-auto max-w-5xl px-4 pt-10 lg:px-0">
    <div class="flex flex-col gap-3">
      <a v-for="post in posts" :key="post.id" :href="lang === 'fr' ? '/fr/actualites' : '/actueel'" class="flex items-center gap-4 rounded-2xl border border-orange-200 bg-orange-50 p-4 transition-colors hover:border-orange-400">
        <span class="text-2xl" aria-hidden="true">📣</span>
        <span class="min-w-0 flex-1">
          <span class="block font-extrabold text-gray-900">{{ post.title }}</span>
          <span v-if="post.excerpt" class="block truncate text-sm text-gray-600">{{ post.excerpt }}</span>
        </span>
        <span class="text-sm font-bold text-orange-500" aria-hidden="true">→</span>
      </a>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vike-vue/useData'
import { useLang } from '../../composables/useLang'
import type { PostSummary } from './types'

const data = useData<{ pinned?: Record<'nl' | 'fr', PostSummary[]> }>()
const { lang } = useLang()
const posts = computed(() => data?.pinned?.[lang.value] ?? [])
</script>
