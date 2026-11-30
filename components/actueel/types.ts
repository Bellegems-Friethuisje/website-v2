export type Lang = 'nl' | 'fr'

export interface Image {
  url: string
  alt: string
  width: number
  height: number
}

export interface Block {
  id: string
  type: string
  data: any
  product?: {
    name: string
    description: string
    price: number
    image: string
    allergens: string[] | null
  } | null
}

export interface PostSummary {
  id: string
  title: string
  slug: string
  excerpt: string
  cover: Image | null
  publishedAt: string
  updatedAt: string
  pinned: boolean
  expired: boolean
  indexable: boolean
  alternates: { nl: string; fr: string }
}

export interface PostDetail extends PostSummary {
  blocks: Block[]
  seoTitle: string
  seoDescription: string
}

const locale = (lang: Lang) => (lang === 'fr' ? 'fr-BE' : 'nl-BE')

// Fixed time zones keep server and browser output identical.
export function formatDate(iso: string, lang: Lang): string {
  return new Intl.DateTimeFormat(locale(lang), { dateStyle: 'long', timeZone: 'Europe/Brussels' }).format(new Date(iso))
}

/** "2026-12-24" or "2026-12-24T18:00", both already Belgian wall-clock time. */
export function formatLocal(value: string, lang: Lang, options: Intl.DateTimeFormatOptions = { dateStyle: 'long' }): string {
  if (!value) return ''
  const date = new Date(value.length === 10 ? `${value}T12:00:00Z` : `${value}:00Z`)
  return new Intl.DateTimeFormat(locale(lang), { ...options, timeZone: 'UTC' }).format(date)
}

export function brusselsNow(): string {
  return new Date().toLocaleString('sv-SE', { timeZone: 'Europe/Brussels' }).replace(' ', 'T').slice(0, 16)
}

export const ORDERMAILING_URL: string =
  (import.meta.env.PUBLIC_ENV__ORDERMAILING_URL as string | undefined) || 'https://ordermailing.bellegemsfriethuisje.be'

export async function visitorApi(path: string, body?: unknown): Promise<any> {
  const res = await fetch(`${ORDERMAILING_URL}/api/public/actueel${path}`, {
    ...(body !== undefined && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }),
  })
  if (!res.ok) throw Object.assign(new Error(await res.text()), { status: res.status })
  return res.json()
}
