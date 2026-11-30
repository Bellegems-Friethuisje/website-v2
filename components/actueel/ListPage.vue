<template>
  <section class="relative h-56 overflow-hidden">
    <picture>
      <source srcset="/site/locaties.avif" type="image/avif" />
      <img src="/site/locaties.webp" alt="Bellegems Friethuisje" class="h-full w-full object-cover object-center" />
    </picture>
    <div class="absolute inset-0 flex items-center bg-gray-950/65">
      <div class="mx-auto w-full max-w-5xl px-4 lg:px-0">
        <p class="mb-2 text-sm font-bold uppercase tracking-widest text-orange-400">Frietpraat</p>
        <h1 class="text-5xl font-extrabold text-white">{{ fr ? 'Actualités' : 'Actueel' }}</h1>
      </div>
    </div>
  </section>

  <div class="mx-auto max-w-5xl px-4 py-14 lg:px-0">
    <p v-if="!data.posts.length" class="py-16 text-center text-gray-500">
      {{ data.unavailable
        ? (fr ? 'Les actualités ne sont pas disponibles pour le moment.' : 'De berichten zijn even niet beschikbaar. Probeer straks opnieuw.')
        : (fr ? 'Pas encore d’actualités.' : 'Nog geen berichten. Kom snel terug!') }}
    </p>
    <div v-else class="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
      <PostCard v-for="(post, i) in data.posts" :key="post.id" :post="post" :lang="data.lang" :featured="data.page === 1 && i === 0" />
    </div>

    <nav v-if="data.pages > 1" class="mt-10 flex justify-center gap-2" :aria-label="fr ? 'Pages' : 'Pagina’s'">
      <a v-for="n in data.pages" :key="n" :href="n === 1 ? base : `${base}?page=${n}`" :aria-current="n === data.page ? 'page' : undefined"
        :class="['rounded-xl px-4 py-2 text-sm font-bold', n === data.page ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']">{{ n }}</a>
    </nav>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useData } from 'vike-vue/useData'
import PostCard from './PostCard.vue'
import type { listData } from './data'

const data = useData<Awaited<ReturnType<typeof listData>>>()
const fr = computed(() => data.lang === 'fr')
const base = computed(() => (fr.value ? '/fr/actualites' : '/actueel'))
</script>
