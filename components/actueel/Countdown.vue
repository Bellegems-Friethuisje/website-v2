<template>
  <!-- Rendered in the browser only: a countdown on the server would be stale. -->
  <div v-if="parts" class="rounded-2xl bg-orange-500 p-6 text-center text-white">
    <p v-if="title" class="mb-3 text-lg font-extrabold">{{ title }}</p>
    <div class="flex justify-center gap-3">
      <div v-for="p in parts" :key="p.label" class="min-w-16 rounded-xl bg-white/15 px-2 py-3">
        <span class="block text-2xl font-extrabold tabular-nums">{{ p.value }}</span>
        <span class="block text-xs text-orange-100">{{ p.label }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { brusselsNow, type Lang } from './types'

const props = defineProps<{ title: string; target: string; lang: Lang }>()
const remaining = ref(0)
let timer: ReturnType<typeof setInterval> | undefined

// Both sides are read as Belgian wall-clock time, so the visitor's zone is irrelevant.
const tick = () => {
  const now = Date.parse(`${brusselsNow()}:00Z`) + (Date.now() % 60_000)
  remaining.value = Math.max(0, Date.parse(`${props.target}:00Z`) - now)
}
onMounted(() => {
  if (!props.target) return
  tick()
  timer = setInterval(tick, 1000)
})
onBeforeUnmount(() => clearInterval(timer))

const parts = computed(() => {
  const s = Math.floor(remaining.value / 1000)
  if (!s) return null
  const labels = props.lang === 'fr' ? ['jours', 'heures', 'min', 'sec'] : ['dagen', 'uren', 'min', 'sec']
  return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60].map((value, i) => ({ value, label: labels[i] }))
})
</script>
