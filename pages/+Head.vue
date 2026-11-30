<template>
  <link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>🍟</text></svg>" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
  <link href="https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />

  <!-- title and description come from +title.ts and +description.ts -->
  <meta name="robots" :content="seo.noindex ? 'noindex, follow' : 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'" />
  <link rel="canonical" :href="canonicalUrl" />
  <link v-for="a in seo.alternates" :key="a.lang" rel="alternate" :hreflang="a.lang" :href="a.href" />
  <link v-if="seo.feed" rel="alternate" type="application/rss+xml" title="RSS" :href="seo.feed" />

  <meta property="og:type" :content="seo.type ?? 'restaurant'" />
  <meta property="og:site_name" content="Bellegems Friethuisje" />
  <meta property="og:title" :content="seo.title" />
  <meta property="og:description" :content="seo.description" />
  <meta property="og:url" :content="canonicalUrl" />
  <meta property="og:image" :content="image" />
  <meta property="og:image:alt" :content="seo.imageAlt || 'Bellegems Friethuisje – buiten'" />
  <meta v-if="!seo.image" property="og:image:width" content="1200" />
  <meta v-if="!seo.image" property="og:image:height" content="800" />
  <meta property="og:locale" :content="isFrench ? 'fr_BE' : 'nl_BE'" />
  <meta property="og:locale:alternate" :content="isFrench ? 'nl_BE' : 'fr_BE'" />
  <meta v-if="seo.publishedAt" property="article:published_time" :content="seo.publishedAt" />
  <meta v-if="seo.updatedAt" property="article:modified_time" :content="seo.updatedAt" />

  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" :content="seo.title" />
  <meta name="twitter:description" :content="seo.description" />
  <meta name="twitter:image" :content="image" />

  <JsonLd :data="business" />
  <JsonLd v-for="(entry, i) in seo.jsonLd" :key="i" :data="entry" />

  <!-- Google Analytics loader (bootstrap runs in +onCreateApp.ts) -->
  <component
    v-if="gaId"
    :is="'script'"
    :async="true"
    :src="`https://www.googletagmanager.com/gtag/js?id=${gaId}`"
  />
</template>

<script setup lang="ts">
import './tailwind.css'
import { computed } from 'vue'
import { usePageContext } from 'vike-vue/usePageContext'
import { seoFor } from '../lib/seo'
import JsonLd from '../components/JsonLd'

const ctx = usePageContext()
const BASE_URL = 'https://www.bellegemsfriethuisje.be'

const seo = computed(() => seoFor(ctx))
const canonicalUrl = computed(() => seo.value.canonical ?? BASE_URL + (ctx.urlPathname ?? '/'))
const image = computed(() => seo.value.image || `${BASE_URL}/site/hero.webp`)
const isFrench = computed(() => (ctx.data as { lang?: string } | undefined)?.lang === 'fr')

const _rawGaId = import.meta.env.PUBLIC_ENV__GOOGLE_ANALYTICS as string | undefined
const gaId = _rawGaId && !_rawGaId.includes('XXXX') ? _rawGaId : null

const business = {
  '@context': 'https://schema.org',
  '@type': 'FoodEstablishment',
  name: 'Bellegems Friethuisje',
  alternateName: "Bellegem's Friethuisje",
  description: 'Meer dan een frituur alleen. Kwaliteitskeuken, verse kroketten en goudgele frietjes. Al meer dan 20 jaar langs de steenweg Kortrijk–Doornik.',
  url: BASE_URL,
  telephone: '+3256229995',
  image: [
    `${BASE_URL}/site/hero.webp`,
    `${BASE_URL}/site/locaties.webp`,
    `${BASE_URL}/site/story-hall.webp`,
  ],
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Doornikserijksweg 134',
    addressLocality: 'Bellegem',
    postalCode: '8510',
    addressRegion: 'West-Vlaanderen',
    addressCountry: 'BE',
  },
  geo: {
    '@type': 'GeoCoordinates',
    latitude: 50.7775904,
    longitude: 3.3042113,
  },
  hasMap: 'https://www.google.com/maps/place/Bellegem%27s+Friethuisje/@50.7772452,3.3040134',
  openingHoursSpecification: [
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '11:00', closes: '14:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '17:00', closes: '22:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday'], opens: '11:00', closes: '14:30' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Friday'], opens: '17:00', closes: '23:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday'], opens: '11:00', closes: '23:00' },
    { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Sunday'], opens: '11:00', closes: '22:00' },
  ],
  servesCuisine: ['Belgian', 'Frituur'],
  priceRange: '€€',
  currenciesAccepted: 'EUR',
  paymentAccepted: 'Cash, Credit Card',
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.5',
    bestRating: '5',
    worstRating: '1',
    reviewCount: '2854',
  },
  foundingDate: '2004',
  numberOfEmployees: { '@type': 'QuantitativeValue', value: 30 },
  amenityFeature: [
    { '@type': 'LocationFeatureSpecification', name: 'Seating', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'Takeout', value: true },
    { '@type': 'LocationFeatureSpecification', name: 'GroupsAllowed', value: true },
  ],
}
</script>
