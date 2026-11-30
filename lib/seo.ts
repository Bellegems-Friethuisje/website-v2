export interface Seo {
  title: string
  description: string
  canonical?: string
  image?: string
  imageAlt?: string
  type?: 'article' | 'website'
  noindex?: boolean
  jsonLd?: object[]
  alternates?: Array<{ lang: string; href: string }>
  feed?: string
  publishedAt?: string
  updatedAt?: string
}

const PAGE_META: Record<string, { title: string; description: string }> = {
  '/': {
    title: 'Bellegems Friethuisje – Meer dan een frituur alleen',
    description: 'Bellegems Friethuisje in Bellegem – kwaliteitskeuken, verse kroketten en goudgele frietjes. Al meer dan 20 jaar langs de steenweg Kortrijk–Doornik. 250+ zitplaatsen.',
  },
  '/menu': {
    title: 'Menu – Bellegems Friethuisje',
    description: 'Bekijk het volledige menu van Bellegems Friethuisje. Verse frietjes, kroketten, maaltijden, sauzen en meer. Vers bereid, elke dag opnieuw.',
  },
  '/locaties': {
    title: 'Locaties & Openingsuren – Bellegems Friethuisje',
    description: 'Bellegems Friethuisje vind je op Doornikserijksweg 134, 8510 Bellegem. Bekijk onze openingsuren, telefoonnummer en routebeschrijving.',
  },
  '/reservaties': {
    title: 'Reserveer een tafel – Bellegems Friethuisje',
    description: 'Kom je met een grote groep? Reserveer een tafel bij Bellegems Friethuisje. Aanbevolen voor 10 of meer personen. Wij zorgen voor de rest.',
  },
}

const FALLBACK = { title: 'Bellegems Friethuisje', description: 'Meer dan een frituur alleen – Bellegems Friethuisje' }

/** Pages with their own data provide `seo`; the rest use the table above. */
export function seoFor(pageContext: any): Seo {
  // Error pages (404, 503) must stay out of search results.
  if (pageContext.is404 || pageContext.abortStatusCode) return { ...FALLBACK, noindex: true }
  return pageContext.data?.seo ?? PAGE_META[pageContext.urlPathname ?? '/'] ?? FALLBACK
}
