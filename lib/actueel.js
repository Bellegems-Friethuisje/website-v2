// Server only. Posts are written in ordermailing and cached here in Redis, with a
// stale copy so the site keeps working when ordermailing is unreachable.
import menu from '../data/locations/bellegems.json' with { type: 'json' }
import allergenData from '../data/allergens.json' with { type: 'json' }

export const BASE_URL = 'https://www.bellegemsfriethuisje.be'
const apiBase = () => process.env.ORDERMAILING_URL || 'https://ordermailing.bellegemsfriethuisje.be'

export const PATHS = { nl: '/actueel', fr: '/fr/actualites' }
export const SLUG = /^[a-z0-9-]{1,100}$/

const FRESH_SECONDS = 300
const STALE_SECONDS = 30 * 24 * 60 * 60

export async function redis(...args) {
  const URL = process.env.UPSTASH_REDIS_REST_URL
  const TOKEN = process.env.UPSTASH_REDIS_REST_TOKEN
  if (!URL || !TOKEN) return null
  try {
    const res = await fetch(URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(args),
      signal: AbortSignal.timeout(3000),
    })
    return (await res.json()).result
  } catch {
    return null
  }
}

async function request(path, timeout) {
  const res = await fetch(`${apiBase()}/api/public/actueel${path}`, { signal: AbortSignal.timeout(timeout) })
  if (res.status === 404) return { notFound: true }
  if (res.status === 403) return { forbidden: true }
  if (!res.ok) throw new Error(`Actueel API ${res.status}`)
  // A missing endpoint answers with the app's HTML page, which must not count as data.
  return await res.json()
}

async function cached(path, timeout = 6000) {
  const version = (await redis('GET', 'actueel_version')) || '0'
  const freshKey = `actueel:${version}:${path}`
  const staleKey = `actueel_stale:${path}`

  const fresh = await redis('GET', freshKey)
  if (fresh) return JSON.parse(fresh)

  try {
    const data = await request(path, timeout)
    await redis('SETEX', freshKey, data.notFound ? 60 : FRESH_SECONDS, JSON.stringify(data))
    if (data.notFound) await redis('DEL', staleKey)
    else await redis('SETEX', staleKey, STALE_SECONDS, JSON.stringify(data))
    return data
  } catch (err) {
    const stale = await redis('GET', staleKey)
    if (stale) return JSON.parse(stale)
    throw err
  }
}

export const listPosts = async (lang, timeout) => (await cached(`/posts?lang=${lang}`, timeout)).posts ?? []
export const getPost = (lang, slug) => cached(`/posts/${lang}/${slug}`)
export const getPreview = (id, token, lang) =>
  request(`/preview/${encodeURIComponent(id)}?${new URLSearchParams({ token, lang })}`, 8000)
export const purgeCache = () => redis('INCR', 'actueel_version')

/** Menu with the price and visibility changes made in the website's admin. */
export async function menuProducts() {
  const stored = await redis('GET', 'menu_state_bellegems')
  const state = stored ? JSON.parse(stored) : {}
  const hidden = new Set((state.hidden ?? []).map(String))
  return [...menu.menu, ...(state.custom ?? [])]
    .filter((item) => item.id !== undefined && item.nl?.name && !hidden.has(String(item.id)))
    .map((item) => ({ ...item, price: state.prices?.[item.id] ?? item.price }))
}

/** Product blocks only store an id; name, price and allergens always come from the menu. */
export async function attachProducts(blocks, lang) {
  if (!blocks.some((b) => b.type === 'product')) return blocks
  const products = await menuProducts()
  return blocks.map((block) => {
    if (block.type !== 'product') return block
    const item = products.find((p) => String(p.id) === block.data.productId)
    if (!item) return { ...block, product: null }
    return {
      ...block,
      product: {
        name: item[lang]?.name || item.nl.name,
        description: item[lang]?.description || '',
        price: Number(item.price) || 0,
        image: item.image || '',
        // Custom products have no allergen list: say "ask us" instead of implying none.
        allergens: item.allergens
          ? item.allergens.map((key) => allergenData._legend[key]?.[lang] ?? key)
          : null,
      },
    }
  })
}
