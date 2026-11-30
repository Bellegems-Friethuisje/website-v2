import { purgeCache } from '../lib/actueel.js'

// Called by ordermailing after a post changes.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' })
  const secret = process.env.ACTUEEL_SECRET
  if (!secret || req.headers.authorization !== `Bearer ${secret}`) {
    return res.status(401).json({ error: 'Unauthorized' })
  }
  await purgeCache()
  return res.status(200).json({ ok: true })
}
