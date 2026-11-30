<template>
  <div class="mx-auto max-w-md px-4 py-20 text-center">
    <p class="mb-3 text-4xl" aria-hidden="true">✉️</p>
    <h1 class="text-2xl font-extrabold text-gray-900">{{ t('Nieuwsbrief', 'Lettre d’information') }}</h1>
    <p v-if="state === 'confirmed'" role="status" class="mt-4 text-gray-600">{{ t('Je inschrijving is bevestigd.', 'Votre inscription est confirmée.') }}</p>
    <p v-else-if="state === 'removed'" role="status" class="mt-4 text-gray-600">{{ t('Je bent uitgeschreven en je adres is gewist.', 'Vous êtes désinscrit et votre adresse est effacée.') }}</p>
    <p v-else-if="state === 'invalid'" role="alert" class="mt-4 text-red-600">{{ t('Deze link is ongeldig of verlopen.', 'Ce lien est invalide ou expiré.') }}</p>

    <!-- A button, not an automatic call: mail scanners open links too. -->
    <div v-if="state === 'ready' || state === 'confirmed'" class="mt-6 flex flex-col items-center gap-3">
      <button v-if="state === 'ready'" type="button" :disabled="busy" class="rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white hover:bg-orange-600 disabled:opacity-50" @click="send('confirm')">
        {{ t('Bevestig mijn inschrijving', 'Confirmer mon inscription') }}
      </button>
      <button type="button" :disabled="busy" class="text-sm text-gray-400 underline" @click="send('unsubscribe')">{{ t('Uitschrijven', 'Se désinscrire') }}</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useData } from 'vike-vue/useData'
import { visitorApi, type Lang } from './types'

const data = useData<{ lang: Lang }>()
const t = (nl: string, fr: string) => (data.lang === 'fr' ? fr : nl)
const state = ref<'loading' | 'ready' | 'confirmed' | 'removed' | 'invalid'>('loading')
const busy = ref(false)
let link = { id: '', token: '' }

onMounted(() => {
  const query = new URLSearchParams(window.location.search)
  link = { id: query.get('id') ?? '', token: query.get('token') ?? '' }
  state.value = link.id && link.token ? 'ready' : 'invalid'
})

async function send(action: 'confirm' | 'unsubscribe') {
  busy.value = true
  try {
    await visitorApi(`/newsletter/${action}`, link)
    state.value = action === 'confirm' ? 'confirmed' : 'removed'
  } catch {
    state.value = 'invalid'
  } finally {
    busy.value = false
  }
}
</script>
