<template>
  <a :href="`${lang === 'fr' ? '/fr/actualites' : '/actueel'}/${post.slug}`"
    :class="['group flex overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition-all hover:shadow-md', featured ? 'flex-col md:col-span-2 md:flex-row lg:col-span-3' : 'flex-col']">
    <div :class="['relative shrink-0 overflow-hidden bg-gradient-to-br from-orange-50 to-orange-100', featured ? 'h-56 md:h-auto md:min-h-72 md:w-1/2' : 'h-44']">
      <img v-if="post.cover" :src="post.cover.url" :alt="post.cover.alt" :loading="featured ? 'eager' : 'lazy'" class="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
      <span v-else class="absolute inset-0 flex items-center justify-center text-5xl" aria-hidden="true">🍟</span>
    </div>
    <div :class="['flex flex-1 flex-col', featured ? 'justify-center p-8' : 'p-6']">
      <p class="text-xs font-bold uppercase tracking-wider text-gray-400">
        <span v-if="post.pinned" class="mr-2 text-orange-500">📌 {{ lang === 'fr' ? 'À la une' : 'In de kijker' }}</span>
        <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt, lang) }}</time>
      </p>
      <component :is="heading" :class="['mt-2 font-extrabold text-gray-900 group-hover:text-orange-500', featured ? 'text-2xl' : 'text-lg']">{{ post.title }}</component>
      <p v-if="post.excerpt" class="mt-2 line-clamp-3 text-sm text-gray-500">{{ post.excerpt }}</p>
      <span class="mt-4 text-sm font-bold text-orange-500">{{ lang === 'fr' ? 'Lire la suite' : 'Lees meer' }} →</span>
    </div>
  </a>
</template>

<script setup lang="ts">
import { formatDate, type Lang, type PostSummary } from './types'

withDefaults(defineProps<{ post: PostSummary; lang: Lang; featured?: boolean; heading?: string }>(), { featured: false, heading: 'h2' })
</script>
