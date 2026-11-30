import { BASE_URL, PATHS, listPosts } from '../lib/actueel.js'

const escape = (s) => String(s ?? '').replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)

export default async function handler(req, res) {
  const url = req.originalUrl || req.url || ''
  const lang = url.includes('/fr/') || url.includes('lang=fr') ? 'fr' : 'nl'
  let posts
  try {
    posts = (await listPosts(lang)).filter((p) => p.indexable)
  } catch {
    res.statusCode = 503
    return res.end()
  }
  const items = [...posts]
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .slice(0, 20)
    .map((p) => {
      const link = escape(`${BASE_URL}${PATHS[lang]}/${p.slug}`)
      return `<item><title>${escape(p.title)}</title><link>${link}</link><guid>${link}</guid><pubDate>${new Date(p.publishedAt).toUTCString()}</pubDate><description>${escape(p.excerpt)}</description></item>`
    })
  const title = lang === 'fr' ? 'Actualités – Bellegems Friethuisje' : 'Actueel – Bellegems Friethuisje'
  res.setHeader('Content-Type', 'application/rss+xml; charset=utf-8')
  res.statusCode = 200
  res.end(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${title}</title><link>${BASE_URL}${PATHS[lang]}</link><description>${title}</description><language>${lang}-BE</language>${items.join('')}</channel></rss>`)
}
