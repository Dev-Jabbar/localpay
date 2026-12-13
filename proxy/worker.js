const CURRENCIES = ['ngn', 'usd', 'eur', 'gbp', 'cny', 'inr']
const HEADERS = { 'content-type': 'application/json', 'access-control-allow-origin': '*' }
const reply = (body, status = 200, extra = {}) =>
  new Response(JSON.stringify(body), { status, headers: { ...HEADERS, ...extra } })

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    if (url.pathname !== '/rate') return reply({ error: 'not found' }, 404)
    const currency = (url.searchParams.get('currency') || 'ngn').toLowerCase()
    if (!CURRENCIES.includes(currency)) return reply({ error: 'unsupported currency' }, 400)

    const cacheKey = new Request(url.origin + '/rate?currency=' + currency)
    const hit = await caches.default.match(cacheKey)
    if (hit) return hit

    const res = await fetch(
      'https://pro-api.coingecko.com/api/v3/simple/price?ids=usd-coin,solana&vs_currencies=' + currency,
      { headers: { 'x-cg-pro-api-key': env.CG_KEY, accept: 'application/json' } },
    )
    if (!res.ok) return reply({ error: 'upstream ' + res.status }, 502)
    const prices = await res.json()
    const rate = prices['usd-coin']?.[currency]
    const sol = prices['solana']?.[currency]
    if (!rate) return reply({ error: 'no rate' }, 502)

    const body = { currency, rate, sol, fetched_at: new Date().toISOString(), source: 'Data by Coingecko API' }
    if (currency === 'ngn') body.usdc_ngn = rate // keeps the older app working
    const out = reply(body, 200, { 'cache-control': 'public, max-age=30' })
    ctx.waitUntil(caches.default.put(cacheKey, out.clone()))
    return out
  },
}
