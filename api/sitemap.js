import { BASE_URL, PATHS, listPosts } from '../lib/actueel.js'

// Google ignores <priority> and <changefreq>; they are kept for other crawlers.
const STATIC = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: '/menu', priority: '0.9', changefreq: 'weekly' },
  { path: '/locaties', priority: '0.8', changefreq: 'monthly' },
  { path: '/reservaties', priority: '0.7', changefreq: 'monthly' },
]

const escape = (s) => String(s).replace(/[<>&'"]/g, (c) => `&#${c.charCodeAt(0)};`)

function url({ path, priority, changefreq, lastmod, alternates = [] }) {
  return [
    '  <url>',
    `    <loc>${escape(BASE_URL + path)}</loc>`,
    lastmod && `    <lastmod>${lastmod.slice(0, 10)}</lastmod>`,
    changefreq && `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    ...alternates.map(([lang, href]) => `    <xhtml:link rel="alternate" hreflang="${lang}" href="${escape(BASE_URL + href)}"/>`),
    '  </url>',
  ].filter(Boolean).join('\n')
}

export default async function handler(req, res) {
  const entries = [...STATIC]
  let complete = true

  for (const lang of ['nl', 'fr']) {
    try {
      const posts = (await listPosts(lang)).filter((p) => p.indexable)
      if (!posts.length) continue
      const newest = posts.map((p) => p.updatedAt).sort().pop()
      entries.push({ path: PATHS[lang], priority: '0.3', changefreq: 'weekly', lastmod: newest })
      for (const post of posts) {
        const { nl, fr } = post.alternates
        entries.push({
          path: `${PATHS[lang]}/${post.slug}`,
          priority: '0.3',
          lastmod: post.updatedAt,
          alternates: fr ? [['nl-BE', `${PATHS.nl}/${nl}`], ['fr-BE', `${PATHS.fr}/${fr}`]] : [],
        })
      }
    } catch (err) {
      complete = false
      console.error('sitemap:', err.message)
    }
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...entries.map(url),
    '</urlset>',
  ].join('\n')

  res.setHeader('Content-Type', 'application/xml; charset=utf-8')
  res.setHeader('Cache-Control', complete ? 'public, max-age=0, s-maxage=60' : 'no-store')
  res.statusCode = 200
  res.end(xml)
}
