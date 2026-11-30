<template>
  <!-- Keyed so block state (votes, forms) resets when moving between posts. -->
  <div :key="post.id">
    <p v-if="data.preview" class="bg-gray-900 px-4 py-2 text-center text-sm font-bold text-white">
      Voorbeeld — dit is nog niet zo zichtbaar voor bezoekers.
      <span v-if="fr && !post.alternates.fr" class="block font-normal text-orange-300">De Franse versie is nog niet nagekeken en opgeslagen. Tekst zonder vertaling staat in het Nederlands.</span>
    </p>
    <article class="mx-auto max-w-2xl px-4 py-10">
      <a :href="base" class="text-sm font-bold text-orange-500">← {{ fr ? 'Actualités' : 'Actueel' }}</a>
      <header class="mt-4">
        <p class="text-xs font-bold uppercase tracking-wider text-gray-400">
          <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt, data.lang) }}</time>
        </p>
        <h1 class="mt-2 break-words text-3xl font-extrabold text-gray-900 sm:text-4xl">{{ post.title }}</h1>
        <p v-if="post.excerpt" class="mt-3 text-lg text-gray-500">{{ post.excerpt }}</p>
      </header>

      <p v-if="post.expired" class="mt-6 rounded-xl bg-gray-100 px-4 py-3 text-sm font-semibold text-gray-600">
        {{ fr ? 'Cette annonce n’est plus d’actualité.' : 'Dit bericht is niet meer actueel.' }}
      </p>

      <img v-if="post.cover" :src="post.cover.url" :alt="post.cover.alt" :width="post.cover.width || undefined" :height="post.cover.height || undefined" fetchpriority="high" class="mt-8 h-auto w-full rounded-2xl" />

      <div class="mt-8 flex flex-col gap-8">
        <Block v-for="block in post.blocks" :key="block.id" :block="block" :post-id="post.id" :lang="data.lang" :preview="data.preview" />
      </div>

      <footer class="mt-12 flex flex-wrap items-center gap-3 border-t border-gray-100 pt-6">
        <a href="/menu" class="rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600">{{ fr ? 'Notre menu' : 'Ons menu' }}</a>
        <a href="/reservaties" class="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-800 hover:border-orange-300">{{ fr ? 'Réserver' : 'Reserveren' }}</a>
        <a href="/" class="text-sm font-semibold text-gray-500 hover:text-orange-500">Bellegems Friethuisje</a>
        <button type="button" class="ml-auto text-sm font-bold text-gray-500 hover:text-orange-500" @click="share">{{ copied ? (fr ? 'Lien copié ✓' : 'Link gekopieerd ✓') : (fr ? 'Partager' : 'Delen') }}</button>
      </footer>
    </article>

    <section v-if="data.related.length" class="mx-auto max-w-5xl px-4 pb-4 lg:px-0">
      <h2 class="mb-6 text-2xl font-extrabold text-gray-900">{{ fr ? 'À lire aussi' : 'Lees ook' }}</h2>
      <div class="grid gap-8 md:grid-cols-3">
        <PostCard v-for="item in data.related" :key="item.id" :post="item" :lang="data.lang" heading="h3" />
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vike-vue/useData'
import Block from './Block.vue'
import PostCard from './PostCard.vue'
import { formatDate } from './types'
import type { articleData } from './data'

const data = useData<Awaited<ReturnType<typeof articleData>>>()
// The same component instance is reused between posts, so read through computed.
const post = computed(() => data.post)
const fr = computed(() => data.lang === 'fr')
const base = computed(() => (fr.value ? '/fr/actualites' : '/actueel'))

const copied = ref(false)
async function share() {
  const url = window.location.href
  try {
    if (navigator.share) return await navigator.share({ title: data.post.title, url })
    await navigator.clipboard.writeText(url)
    copied.value = true
    setTimeout(() => (copied.value = false), 2500)
  } catch {}
}
</script>

<style>
.actueel-rich { color: #374151; line-height: 1.75; overflow-wrap: anywhere; }
.actueel-rich p { margin: 0 0 0.9em; }
.actueel-rich p:last-child { margin-bottom: 0; }
.actueel-rich ul { list-style: disc; padding-left: 1.4rem; margin-bottom: 0.9em; }
.actueel-rich ol { list-style: decimal; padding-left: 1.4rem; margin-bottom: 0.9em; }
.actueel-rich li p { margin: 0; }
.actueel-rich a { color: #f97316; font-weight: 600; text-decoration: underline; }
</style>
