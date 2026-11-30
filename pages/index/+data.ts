// @ts-ignore plain JS module shared with the API routes
import { listPosts } from '../../lib/actueel.js'
import type { PostSummary } from '../../components/actueel/types'

export async function data() {
  // A short timeout: the homepage must never wait for announcements.
  const pinned = async (lang: 'nl' | 'fr') => {
    try {
      const posts: PostSummary[] = await listPosts(lang, 1500)
      return posts.filter((p) => p.pinned).slice(0, 3)
    } catch {
      return []
    }
  }
  const [nl, fr] = await Promise.all([pinned('nl'), pinned('fr')])
  return { pinned: { nl, fr } }
}
