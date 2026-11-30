import { menuProducts } from '../lib/actueel.js'

// Public product list for the post editor in ordermailing.
export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' })
  const products = await menuProducts()
  return res.status(200).json({
    products: products
      .map((p) => ({ id: p.id, name: p.nl.name, price: Number(p.price) || 0 }))
      .sort((a, b) => a.name.localeCompare(b.name, 'nl')),
  })
}
