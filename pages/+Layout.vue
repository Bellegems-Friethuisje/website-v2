<template>
  <div id="page-content">
    <Navbar />
    <main>
      <slot />
    </main>
    <Footer />
    <OrderBar />
    <PreorderInfoModal :open="showIntro" :source="introSource" @close="closeIntro" />
    <CookieBanner />
  </div>
</template>

<script setup lang="ts">
import Navbar from '../components/Navbar.vue'
import Footer from '../components/Footer.vue'
import OrderBar from '../components/OrderBar.vue'
import CookieBanner from '../components/CookieBanner.vue'
import PreorderInfoModal from '../components/PreorderInfoModal.vue'
import { useOrder } from '../composables/useOrder'
import { onMounted, watch } from 'vue'
import { usePageContext } from 'vike-vue/usePageContext'
import { useLang } from '../composables/useLang'

const { showIntro, introSource, closeIntro } = useOrder()

// Keep the chosen language when leaving a page that has a language in its URL.
const pageContext = usePageContext()
const { setLang } = useLang()
onMounted(() => {
  watch(
    () => (pageContext.data as { lang?: 'nl' | 'fr' } | undefined)?.lang,
    (lang) => lang && setLang(lang),
    { immediate: true },
  )
})
</script>
