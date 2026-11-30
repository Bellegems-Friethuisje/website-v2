// Data hooks, shared by the Dutch and French routes. Server only.
import type { PageContextServer } from 'vike/types'
import { redirect, render } from 'vike/abort'
// @ts-ignore plain JS module shared with the API routes
import { BASE_URL, PATHS, SLUG, attachProducts, getPost, getPreview, listPosts } from '../../lib/actueel.js'
import type { Lang, PostDetail, PostSummary } from './types'
import type { Seo } from '../../lib/seo'

const PER_PAGE = 9
const langOf = (ctx: PageContextServer): Lang => (ctx.urlPathname.startsWith('/fr/') ? 'fr' : 'nl')
const langPaths = (nl = '', fr = ''): Record<Lang, string> => ({
  nl: nl ? `${PATHS.nl}/${nl}` : PATHS.nl,
  fr: fr ? `${PATHS.fr}/${fr}` : PATHS.fr,
})

const alternates = (paths: Record<Lang, string>) => [
  { lang: 'nl-BE', href: BASE_URL + paths.nl },
  { lang: 'fr-BE', href: BASE_URL + paths.fr },
  { lang: 'x-default', href: BASE_URL + paths.nl },
]

const crumbs = (items: Array<[string, string]>) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: BASE_URL + path })),
})

export async function listData(pageContext: PageContextServer) {
  const lang = langOf(pageContext)
  const page = Math.max(1, Math.floor(Number(pageContext.urlParsed.search.page)) || 1)
  let posts: PostSummary[] = []
  let unavailable = false
  try {
    posts = await listPosts(lang)
  } catch (err) {
    console.error('actueel list:', err)
    unavailable = true
  }
  const pages = Math.max(1, Math.ceil(posts.length / PER_PAGE))
  if (page > pages && !unavailable) throw render(404)

  const title = lang === 'fr' ? 'Actualités – Bellegems Friethuisje' : 'Actueel – Bellegems Friethuisje'
  const path = PATHS[lang] + (page > 1 ? `?page=${page}` : '')
  const seo: Seo = {
    title: page > 1 ? `${title} (${page})` : title,
    description:
      lang === 'fr'
        ? 'Annonces, horaires adaptés, suggestions et événements du Bellegems Friethuisje.'
        : 'Aankondigingen, aangepaste openingsuren, suggesties en evenementen van Bellegems Friethuisje.',
    canonical: BASE_URL + path,
    type: 'website',
    noindex: !posts.some((p) => p.indexable),
    alternates: page === 1 ? alternates(langPaths()) : [],
    feed: `${PATHS[lang]}/feed.xml`,
    jsonLd: [crumbs([['Home', '/'], [lang === 'fr' ? 'Actualités' : 'Actueel', PATHS[lang]]])],
  }
  return {
    lang,
    seo,
    langPaths: langPaths(),
    posts: posts.slice((page - 1) * PER_PAGE, page * PER_PAGE),
    page,
    pages,
    unavailable,
  }
}

export async function articleData(pageContext: PageContextServer) {
  const lang = langOf(pageContext)
  const slug = pageContext.routeParams.slug
  if (!SLUG.test(slug)) throw render(404)

  let response: any
  try {
    response = await getPost(lang, slug)
  } catch (err) {
    console.error('actueel article:', err)
    throw render(503)
  }
  if (response.redirect) throw redirect(`${PATHS[lang]}/${response.redirect}` as `/${string}`, 301)
  const post: PostDetail | undefined = response.post
  if (!post) throw render(404)

  let related: PostSummary[] = []
  try {
    related = ((await listPosts(lang)) as PostSummary[]).filter((p) => p.id !== post.id && !p.expired).slice(0, 3)
  } catch {}

  return buildArticle(lang, post, related, false)
}

export async function previewData(pageContext: PageContextServer) {
  const lang = langOf(pageContext)
  const { id, token } = pageContext.urlParsed.search
  if (!id || !token) throw render(404)
  let response: any
  try {
    response = await getPreview(id, token, lang)
  } catch (err) {
    console.error('actueel preview:', err)
    throw render(503)
  }
  if (response.forbidden) throw render(403, 'Deze voorbeeldlink is verlopen. Klik opnieuw op "Voorbeeld".')
  if (!response.post) throw render(404)
  const article = await buildArticle(lang, response.post, [], true)
  // The language switch stays in the preview: a draft has no public URL yet.
  const query = `?${new URLSearchParams({ id, token })}`
  return { ...article, langPaths: { nl: `${PATHS.nl}/preview${query}`, fr: `${PATHS.fr}/preview${query}` } }
}

async function buildArticle(lang: Lang, post: PostDetail, related: PostSummary[], preview: boolean) {
  post.blocks = await attachProducts(post.blocks, lang)
  const paths = langPaths(post.alternates.nl, post.alternates.fr)
  const path = paths[lang]
  const sectionName = lang === 'fr' ? 'Actualités' : 'Actueel'
  const absolute = (url: string) => (url.startsWith('/') ? BASE_URL + url : url)
  const description = post.seoDescription || post.excerpt || `${post.title} – Bellegems Friethuisje`
  const publisher = { '@type': 'Organization', name: 'Bellegems Friethuisje', url: BASE_URL }

  const events = post.blocks
    .filter((b) => b.type === 'event' && b.data.name && b.data.start)
    .map((b) => {
      const image = b.data.image || post.cover
      return {
        '@context': 'https://schema.org',
        '@type': 'Event',
        name: b.data.name,
        startDate: b.data.start,
        ...(b.data.end && { endDate: b.data.end }),
        description: b.data.description || description,
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
        location: {
          '@type': 'Place',
          name: b.data.location || 'Bellegems Friethuisje',
          address: b.data.location || 'Doornikserijksweg 134, 8510 Bellegem',
        },
        ...(image && { image: absolute(image.url) }),
        organizer: publisher,
      }
    })

  const seo: Seo = {
    title: `${post.seoTitle || post.title} – ${sectionName}`,
    description,
    canonical: BASE_URL + path,
    type: 'article',
    noindex: preview || !post.indexable,
    ...(post.cover && { image: absolute(post.cover.url), imageAlt: post.cover.alt }),
    publishedAt: post.publishedAt,
    updatedAt: post.updatedAt,
    alternates: !preview && post.alternates.fr ? alternates(paths) : [],
    feed: `${PATHS[lang]}/feed.xml`,
    jsonLd: preview
      ? []
      : [
          {
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            headline: post.title,
            description,
            inLanguage: `${lang}-BE`,
            datePublished: post.publishedAt,
            dateModified: post.updatedAt,
            mainEntityOfPage: BASE_URL + path,
            ...(post.cover && { image: [absolute(post.cover.url)] }),
            author: publisher,
            publisher,
          },
          crumbs([['Home', '/'], [sectionName, PATHS[lang]], [post.title, path]]),
          ...events,
        ],
  }

  return {
    lang,
    seo,
    // Without a French version the switch leads to the French overview.
    langPaths: post.alternates.fr ? paths : { ...paths, fr: PATHS.fr },
    post,
    related,
    preview,
  }
}
