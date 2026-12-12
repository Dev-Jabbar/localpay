import { useEffect, useState } from 'react'

const RATE_URL = 'https://localpay-proxy.momohabduljabbar.workers.dev/rate'

export function useUsdcRate() {
  const [rate, setRate] = useState<number | null>(null)
  const [at, setAt] = useState('')
  const [error, setError] = useState('')
  useEffect(() => {
    fetch(RATE_URL)
      .then((r) => r.json())
      .then((d) => {
        if (d.usdc_ngn) {
          setRate(d.usdc_ngn)
          setAt(d.fetched_at)
        } else {
          setError(d.error || 'no rate')
        }
      })
      .catch(() => setError('network error'))
  }, [])
  return { rate, at, error }
}
