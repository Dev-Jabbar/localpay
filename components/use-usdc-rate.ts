import { useEffect, useState } from 'react'
import { Currency } from '@/components/currencies'

const RATE_URL = 'https://localpay-proxy.momohabduljabbar.workers.dev/rate'

export function useUsdcRate(currency: Currency) {
  const [data, setData] = useState<{ currency: Currency; rate: number | null; sol: number | null; at: string; error: string } | null>(null)
  useEffect(() => {
    let current = true
    const save = (rate: number | null, at: string, error: string, sol: number | null = null) => {
      if (current) setData({ currency, rate, sol, at, error })
    }
    setData(null)
    fetch(RATE_URL + '?currency=' + currency.toLowerCase())
      .then((r) => r.json())
      .then((d) => {
        if (d.currency === currency.toLowerCase() && d.rate) save(d.rate, d.fetched_at, '', d.sol ?? null)
        else save(null, '', d.error || 'no rate')
      })
      .catch(() => save(null, '', 'network error'))
    return () => {
      current = false
    }
  }, [currency])
  const fresh = data?.currency === currency ? data : null
  return { rate: fresh?.rate ?? null, sol: fresh?.sol ?? null, at: fresh?.at ?? '', error: fresh?.error ?? '' }
}
