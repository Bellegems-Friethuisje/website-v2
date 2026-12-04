<template>
  <!-- Writing -->
  <RichText v-if="block.type === 'text'" :doc="d.body" />
  <component :is="d.level === '3' ? 'h3' : 'h2'" v-else-if="block.type === 'heading'" :class="d.level === '3' ? 'text-xl font-extrabold text-gray-900' : 'text-2xl font-extrabold text-gray-900'">{{ d.text }}</component>
  <blockquote v-else-if="block.type === 'quote'" class="border-l-4 border-orange-500 pl-5">
    <p class="whitespace-pre-line text-xl font-semibold italic text-gray-800">“{{ d.text }}”</p>
    <footer v-if="d.author" class="mt-2 text-sm text-gray-500">— {{ d.author }}</footer>
  </blockquote>
  <hr v-else-if="block.type === 'divider'" class="mx-auto w-24 border-t-4 border-orange-200" />

  <!-- Media -->
  <figure v-else-if="block.type === 'photo' && d.image">
    <img :src="d.image.url" :alt="d.image.alt" :width="d.image.width || undefined" :height="d.image.height || undefined" loading="lazy" class="h-auto w-full rounded-2xl" />
    <figcaption v-if="d.caption" class="mt-2 text-center text-sm text-gray-500">{{ d.caption }}</figcaption>
  </figure>
  <Gallery v-else-if="block.type === 'gallery'" :items="d.items" :lang="lang" />
  <div v-else-if="block.type === 'photoText'" class="grid items-center gap-6 sm:grid-cols-2">
    <img v-if="d.image" :src="d.image.url" :alt="d.image.alt" loading="lazy" :class="['h-auto w-full rounded-2xl', d.side === 'right' && 'sm:order-2']" />
    <RichText :doc="d.body" />
  </div>
  <Video v-else-if="block.type === 'video'" :url="d.url" :title="d.title" :lang="lang" />
  <a v-else-if="block.type === 'file' && d.file" :href="d.file.url" target="_blank" rel="noopener" :class="[card, 'flex items-center gap-4 p-5 hover:shadow-md']">
    <span class="text-3xl" aria-hidden="true">📎</span>
    <span class="min-w-0">
      <span class="block font-bold text-gray-900">{{ d.label || d.file.name }}</span>
      <span class="block text-xs text-gray-400">PDF · {{ Math.max(1, Math.round(d.file.size / 1024)) }} kB</span>
    </span>
  </a>
  <BeforeAfter v-else-if="block.type === 'beforeAfter'" :before="d.before" :after="d.after" :caption="d.caption" :lang="lang" />

  <!-- Restaurant -->
  <div v-else-if="block.type === 'notice'" :class="['flex gap-4 rounded-2xl border p-5', noticeStyle.box]">
    <span class="text-2xl" aria-hidden="true">{{ noticeStyle.icon }}</span>
    <div>
      <p v-if="d.title" class="font-extrabold text-gray-900">{{ d.title }}</p>
      <p class="whitespace-pre-line text-sm text-gray-700">{{ d.text }}</p>
    </div>
  </div>
  <div v-else-if="block.type === 'hours'" :class="[card, 'p-6']">
    <h3 :class="title">🕐 {{ d.title || t('Aangepaste openingsuren', 'Horaires adaptés') }}</h3>
    <dl class="mt-4 divide-y divide-gray-100">
      <div v-for="row in d.rows" :key="row._id" class="flex flex-wrap justify-between gap-x-4 py-2.5 text-sm">
        <dt class="font-semibold text-gray-700">{{ formatLocal(row.date, lang, { weekday: 'long', day: 'numeric', month: 'long' }) }}</dt>
        <dd :class="row.closed ? 'font-bold text-red-600' : 'text-gray-700'">{{ row.closed ? t('Gesloten', 'Fermé') : row.hours }}</dd>
        <dd v-if="row.note" class="w-full text-xs text-gray-400">{{ row.note }}</dd>
      </div>
    </dl>
  </div>
  <div v-else-if="block.type === 'product' && block.product" :class="[card, 'flex flex-col overflow-hidden sm:flex-row']">
    <img v-if="block.product.image" :src="block.product.image" :alt="block.product.name" loading="lazy" class="h-48 w-full object-cover sm:h-auto sm:w-48" />
    <div class="flex-1 p-6">
      <div class="flex items-start justify-between gap-3">
        <h3 :class="title">{{ block.product.name }}</h3>
        <span class="whitespace-nowrap font-extrabold text-orange-500">{{ euro(block.product.price) }}</span>
      </div>
      <p v-if="d.note || block.product.description" class="mt-2 whitespace-pre-line text-sm text-gray-600">{{ d.note || block.product.description }}</p>
      <p class="mt-3 text-xs text-gray-500">
        <b>{{ t('Allergenen', 'Allergènes') }}:</b>
        {{ block.product.allergens?.length ? block.product.allergens.join(', ') : t('vraag het even aan ons', 'demandez-nous') }}
      </p>
      <a href="/menu" class="mt-3 inline-block text-sm font-bold text-orange-500">{{ t('Bekijk het menu', 'Voir le menu') }} →</a>
    </div>
  </div>
  <div v-else-if="block.type === 'special'" :class="[card, 'overflow-hidden']">
    <img v-if="d.image" :src="d.image.url" :alt="d.image.alt" loading="lazy" class="h-56 w-full object-cover" />
    <div class="p-6">
      <p class="text-xs font-bold uppercase tracking-widest text-orange-500">⭐ {{ t('Suggestie', 'Suggestion') }}</p>
      <div class="mt-1 flex items-start justify-between gap-3">
        <h3 :class="title">{{ d.title }}</h3>
        <span class="whitespace-nowrap font-extrabold text-orange-500">{{ d.price }}</span>
      </div>
      <p class="mt-2 whitespace-pre-line text-sm text-gray-600">{{ d.description }}</p>
      <p v-if="d.until" class="mt-3 text-xs font-semibold text-gray-400">{{ t('Beschikbaar tot', 'Disponible jusqu’au') }} {{ formatLocal(d.until, lang) }}</p>
    </div>
  </div>
  <div v-else-if="block.type === 'menuCard'" class="rounded-2xl border-2 border-orange-200 bg-orange-50/40 p-8 text-center">
    <h3 class="text-2xl font-extrabold text-gray-900">{{ d.title }}</h3>
    <p v-if="d.price" class="mt-1 font-bold text-orange-500">{{ d.price }} {{ t('p.p.', 'p.p.') }}</p>
    <div v-for="course in d.courses" :key="course._id" class="mt-6">
      <h4 class="text-xs font-bold uppercase tracking-widest text-gray-400">{{ course.name }}</h4>
      <p class="mt-2 whitespace-pre-line text-gray-800">{{ course.items }}</p>
    </div>
    <p v-if="d.note" class="mt-6 whitespace-pre-line text-sm text-gray-500">{{ d.note }}</p>
  </div>
  <div v-else-if="block.type === 'event'" :class="[card, 'overflow-hidden']">
    <img v-if="d.image" :src="d.image.url" :alt="d.image.alt" loading="lazy" class="h-56 w-full object-cover" />
    <div class="p-6">
      <h3 :class="title">{{ d.name }}</h3>
      <p v-if="d.start" class="mt-2 text-sm font-semibold text-gray-700">
        📅 {{ formatLocal(d.start, lang, { dateStyle: 'full', timeStyle: 'short' }) }}
        <template v-if="d.end"> – {{ formatLocal(d.end, lang, d.end.slice(0, 10) === d.start.slice(0, 10) ? { timeStyle: 'short' } : { dateStyle: 'full', timeStyle: 'short' }) }}</template>
      </p>
      <p v-if="d.location" class="mt-1 text-sm text-gray-700">📍 {{ d.location }}</p>
      <p class="mt-3 whitespace-pre-line text-sm text-gray-600">{{ d.description }}</p>
    </div>
  </div>
  <div v-else-if="block.type === 'priceTable'" :class="[card, 'p-6']">
    <h3 v-if="d.title" :class="title">{{ d.title }}</h3>
    <ul class="mt-3 divide-y divide-gray-100">
      <li v-for="row in d.rows" :key="row._id" class="flex justify-between gap-4 py-3">
        <span><span class="block font-semibold text-gray-800">{{ row.name }}</span><span class="block text-sm text-gray-500">{{ row.description }}</span></span>
        <span class="whitespace-nowrap font-extrabold text-orange-500">{{ row.price }}</span>
      </li>
    </ul>
  </div>
  <Faq v-else-if="block.type === 'faq'" :items="d.items" />
  <div v-else-if="block.type === 'steps'">
    <h3 v-if="d.title" :class="[title, 'mb-4']">{{ d.title }}</h3>
    <ol class="flex flex-col gap-4">
      <li v-for="(item, i) in d.items" :key="item._id" class="flex gap-4">
        <span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-500 font-extrabold text-white" aria-hidden="true">{{ Number(i) + 1 }}</span>
        <div><p class="font-bold text-gray-900">{{ item.title }}</p><p class="whitespace-pre-line text-sm text-gray-600">{{ item.text }}</p></div>
      </li>
    </ol>
  </div>
  <div v-else-if="block.type === 'team'" class="grid gap-4 sm:grid-cols-2">
    <div v-for="m in d.members" :key="m._id" :class="[card, 'p-6 text-center']">
      <img v-if="m.photo" :src="m.photo.url" :alt="m.photo.alt" loading="lazy" class="mx-auto mb-3 h-28 w-28 rounded-full object-cover" />
      <p class="font-extrabold text-gray-900">{{ m.name }}</p>
      <p class="text-sm font-semibold text-orange-500">{{ m.role }}</p>
      <p class="mt-2 whitespace-pre-line text-sm text-gray-600">{{ m.text }}</p>
    </div>
  </div>
  <Countdown v-else-if="block.type === 'countdown'" :title="d.title" :target="d.target" :lang="lang" />

  <!-- Actions -->
  <div v-else-if="block.type === 'button' && d.url && d.label" class="text-center">
    <a :href="d.url" v-bind="external(d.url)" @click="trackEvent('actueel_button_click', { target: d.url, label: d.label })" :class="['inline-block rounded-xl px-7 py-3.5 text-sm font-bold', d.style === 'secondary' ? 'border border-gray-200 bg-white text-gray-800 hover:border-orange-300' : orange]">{{ d.label }}</a>
  </div>
  <div v-else-if="block.type === 'cta'" class="rounded-2xl bg-orange-500 p-7 text-white">
    <h3 class="text-xl font-extrabold">{{ d.kind === 'job' ? t('Kom je bij ons werken?', 'Envie de travailler chez nous ?') : t('Reserveren?', 'Réserver ?') }}</h3>
    <p class="mt-2 whitespace-pre-line text-sm text-orange-100">{{ d.text || (d.kind === 'job' ? t('Wij zoeken enthousiaste collega’s.', 'Nous cherchons des collègues enthousiastes.') : t('Zin om langs te komen met een grotere groep?', 'Envie de venir avec un groupe ?')) }}</p>
    <a :href="d.kind === 'job' ? '/sollicitatie' : '/reservaties'" @click="trackEvent(d.kind === 'job' ? 'job_click' : 'reservation_click', { source: 'actueel' })" class="mt-4 inline-block rounded-xl bg-white px-5 py-2.5 font-bold text-orange-500 hover:bg-orange-100">{{ d.kind === 'job' ? t('Solliciteer', 'Postuler') : t('Reserveer hier', 'Réservez ici') }}</a>
  </div>
  <div v-else-if="block.type === 'contact'" :class="[card, 'p-6']">
    <h3 :class="title">📍 {{ shop.name }}</h3>
    <p class="mt-2 text-sm text-gray-600">{{ shop.address }}</p>
    <p v-if="d.note" class="mt-2 whitespace-pre-line text-sm text-gray-600">{{ d.note }}</p>
    <div class="mt-4 flex flex-wrap gap-3">
      <a :href="shop.mapsUrl" target="_blank" rel="noopener" :class="['rounded-xl px-5 py-2.5 text-sm font-bold', orange]">{{ t('Route', 'Itinéraire') }}</a>
      <a :href="`tel:${shop.phone}`" class="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-800 hover:border-orange-300">{{ shop.phoneDisplay }}</a>
    </div>
  </div>
  <div v-else-if="block.type === 'social'" class="text-center">
    <h3 v-if="d.title" :class="[title, 'mb-3']">{{ d.title }}</h3>
    <div class="flex flex-wrap justify-center gap-3">
      <template v-for="[key, label] in socials" :key="key">
        <a v-if="d[key]" :href="d[key]" target="_blank" rel="noopener" class="rounded-full border border-gray-200 px-5 py-2.5 text-sm font-bold text-gray-800 hover:border-orange-400 hover:text-orange-500">{{ label }}</a>
      </template>
    </div>
  </div>

  <!-- Visitors -->
  <Poll v-else-if="block.type === 'poll'" :block="block" :post-id="postId" :lang="lang" :preview="preview" />
  <SignupForm v-else-if="block.type === 'contest' || block.type === 'newsletter'" :block="block" :post-id="postId" :lang="lang" :preview="preview" />
</template>

<script setup lang="ts">
import { computed } from 'vue'
import shop from '../../data/locations/bellegems.json'
import RichText from './RichText'
import Video from './Video.vue'
import { trackEvent } from '../../composables/useAnalytics'
import Gallery from './Gallery.vue'
import Faq from './Faq.vue'
import BeforeAfter from './BeforeAfter.vue'
import Countdown from './Countdown.vue'
import Poll from './Poll.vue'
import SignupForm from './SignupForm.vue'
import { formatLocal, type Block, type Lang } from './types'

const props = defineProps<{ block: Block; postId: string; lang: Lang; preview: boolean }>()
const d = computed(() => props.block.data)
const t = (nl: string, fr: string) => (props.lang === 'fr' ? fr : nl)
const card = 'rounded-2xl border border-gray-100 bg-white shadow-sm'
const title = 'text-lg font-extrabold text-gray-900'
const orange = 'bg-orange-500 text-white hover:bg-orange-600'
const socials = [['facebook', 'Facebook'], ['instagram', 'Instagram'], ['tiktok', 'TikTok']]
const external = (url: string) => (/^https?:/i.test(url) ? { target: '_blank', rel: 'noopener' } : {})
const euro = (value: number) => `€ ${value.toFixed(2).replace('.', ',')}`
const noticeStyle = computed(
  () =>
    ({
      info: { box: 'border-blue-100 bg-blue-50', icon: 'ℹ️' },
      success: { box: 'border-green-100 bg-green-50', icon: '🎉' },
    })[props.block.data.style as 'info' | 'success'] ?? { box: 'border-orange-200 bg-orange-50', icon: '⚠️' },
)
</script>
