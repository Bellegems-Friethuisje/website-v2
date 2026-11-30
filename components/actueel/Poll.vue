<template>
  <div class="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
    <h3 class="mb-4 text-lg font-extrabold text-gray-900">{{ block.data.question }}</h3>
    <div class="flex flex-col gap-2">
      <button v-for="o in block.data.options" :key="o._id" type="button" :disabled="!!counts || busy || preview"
        class="relative overflow-hidden rounded-xl border border-gray-200 px-4 py-3 text-left text-sm font-semibold text-gray-800 enabled:hover:border-orange-400 disabled:cursor-default"
        @click="vote(o._id)">
        <span v-if="counts" class="absolute inset-y-0 left-0 bg-orange-100" :style="{ width: `${share(o._id)}%` }" />
        <span class="relative flex justify-between gap-3"><span>{{ o.label }}</span><span v-if="counts">{{ share(o._id) }}%</span></span>
      </button>
    </div>
    <p v-if="counts" class="mt-3 text-xs text-gray-400">{{ total }} {{ lang === 'fr' ? 'votes' : 'stemmen' }}</p>
    <p v-if="preview" class="mt-3 text-xs text-gray-400">Stemmen werkt zodra het bericht online staat.</p>
    <p v-if="error" role="alert" class="mt-3 text-sm text-red-600">{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { visitorApi, type Block, type Lang } from './types'

const props = defineProps<{ block: Block; postId: string; lang: Lang; preview: boolean }>()
const counts = ref<Record<string, number> | null>(null)
const busy = ref(false)
const error = ref('')
const key = `actueel_poll_${props.postId}_${props.block.id}`

const total = computed(() => props.block.data.options.reduce((sum: number, o: any) => sum + (counts.value?.[o._id] ?? 0), 0))
const share = (id: string) => (total.value ? Math.round(((counts.value?.[id] ?? 0) / total.value) * 100) : 0)

onMounted(async () => {
  try {
    if (!props.preview && localStorage.getItem(key)) counts.value = (await visitorApi(`/poll/${props.postId}/${props.block.id}`)).counts
  } catch {}
})

async function vote(option: string) {
  busy.value = true
  error.value = ''
  try {
    counts.value = (await visitorApi('/poll', { postId: props.postId, blockId: props.block.id, option })).counts
    try {
      localStorage.setItem(key, '1')
    } catch {}
  } catch {
    error.value = props.lang === 'fr' ? 'Le vote a échoué. Réessayez plus tard.' : 'Stemmen is mislukt. Probeer later opnieuw.'
  } finally {
    busy.value = false
  }
}
</script>
