<template>
  <div v-if="bannerOpen" role="region" :aria-label="t({ nl: 'Cookies', fr: 'Cookies' })"
    class="fixed inset-x-3 bottom-3 z-[60] mx-auto max-w-2xl rounded-2xl border border-gray-100 bg-white p-5 shadow-2xl">
    <p class="font-extrabold text-gray-900">🍪 {{ t({ nl: 'Mogen we meten?', fr: 'Pouvons-nous mesurer ?' }) }}</p>
    <p class="mt-1 text-sm text-gray-600">
      {{ t({
        nl: 'Met jouw toestemming gebruiken we cookies van Google Analytics om te zien welke pagina’s bezocht worden. Weigeren mag: de website werkt dan gewoon.',
        fr: 'Avec votre accord, nous utilisons les cookies de Google Analytics pour voir quelles pages sont visitées. Vous pouvez refuser : le site fonctionne normalement.',
      }) }}
    </p>
    <!-- Both buttons look equally important, as Belgian privacy rules ask. -->
    <div class="mt-4 grid grid-cols-2 gap-3">
      <button type="button" :class="button" @click="choose('denied')">{{ t({ nl: 'Weigeren', fr: 'Refuser' }) }}</button>
      <button type="button" :class="button" @click="choose('granted')">{{ t({ nl: 'Accepteren', fr: 'Accepter' }) }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useConsent } from '../composables/useConsent'
import { useLang } from '../composables/useLang'

const { t } = useLang()
const { bannerOpen, init, choose } = useConsent()
const button = 'rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition-colors hover:bg-orange-600'
onMounted(init)
</script>
