import { computed, getCurrentInstance, ref } from 'vue'
import { usePageContext } from 'vike-vue/usePageContext'

export type Lang = 'nl' | 'fr'

const lang = ref<Lang>('nl')

export function useLang() {
  // Pages with their own URL per language (/fr/actualites) override the toggle,
  // also during server rendering, without touching the shared ref.
  const pageContext = getCurrentInstance() ? usePageContext() : null
  const current = computed<Lang>(() => (pageContext?.data as { lang?: Lang } | undefined)?.lang ?? lang.value)
  const t = (translations: Record<Lang, string>): string => translations[current.value]
  const setLang = (l: Lang) => { lang.value = l }
  return { lang: current, t, setLang }
}
