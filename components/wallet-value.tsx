import React, { useCallback, useEffect, useRef, useState } from 'react'
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native'
import { useSeekerWallet } from '@/components/seeker-wallet-provider'
import { useUsdcRate } from '@/components/use-usdc-rate'
import { CURRENCIES, Currency } from '@/components/currencies'
import { Coin } from '@/components/localpay-art'
import { C } from '@/components/theme'

const RPC = 'https://api.devnet.solana.com'
const money = (v: number) => v.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')

export function WalletValue({ active }: { active: boolean }) {
  const { account } = useSeekerWallet()
  const [currency, setCurrency] = useState<Currency>('NGN')
  const { sol: price, error } = useUsdcRate(currency)
  const [balance, setBalance] = useState<number | null>(null)
  const [failed, setFailed] = useState(false)
  const [shown, setShown] = useState(0)
  const count = useRef(new Animated.Value(0)).current
  const pop = useRef(new Animated.Value(1)).current
  const owner = account ? String(account.address) : null

  const loadBalance = useCallback(() => {
    if (!owner) return setBalance(null)
    setFailed(false)
    fetch(RPC, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getBalance', params: [owner] }),
    })
      .then((r) => r.json())
      .then((d) => setBalance(d.result.value / 1e9))
      .catch(() => setFailed(true))
  }, [owner])

  useEffect(() => {
    setBalance(null)
  }, [owner])
  useEffect(() => {
    if (active) loadBalance()
  }, [active, loadBalance])

  const value = balance !== null && price ? balance * price : null

  // count up to the new value, with a little pop
  useEffect(() => {
    if (value === null || !active) return
    count.setValue(0)
    pop.setValue(0.85)
    const id = count.addListener((x) => setShown(x.value))
    Animated.timing(count, { toValue: value, duration: 800, useNativeDriver: false }).start(() => setShown(value))
    Animated.spring(pop, { toValue: 1, friction: 4, useNativeDriver: true }).start()
    return () => count.removeListener(id)
  }, [value, active, count, pop])

  if (!owner) return <Text style={s.hint}>Connect a wallet to see what your SOL is worth.</Text>

  return (
    <View style={s.card}>
      <View style={s.coin}>
        <Coin symbol={CURRENCIES[currency]} size={52} />
      </View>
      <Text style={s.label}>Your SOL at today's price</Text>
      <Animated.Text style={[s.value, { transform: [{ scale: pop }] }]} numberOfLines={1} adjustsFontSizeToFit>
        {value !== null ? CURRENCIES[currency] + money(shown) : '...'}
      </Animated.Text>
      {balance !== null ? <Text style={s.label}>{balance.toFixed(4)} SOL</Text> : null}
      <View style={s.chips}>
        {(Object.keys(CURRENCIES) as Currency[]).map((c) => (
          <Pressable key={c} onPress={() => setCurrency(c)} style={({ pressed }) => [s.chip, c === currency && s.chipOn, pressed && s.pressed]}>
            <Text style={[s.chipText, c === currency && { color: C.greenDark }]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      {failed ? <Text style={s.note}>Could not load your balance. Try mobile data.</Text> : null}
      {error ? <Text style={s.note}>Could not load the price.</Text> : null}
      <Text style={s.refresh} onPress={loadBalance}>Refresh balance</Text>
      <Text style={s.note}>Devnet test SOL has no real value.</Text>
      <Text style={s.note}>Data by Coingecko API</Text>
    </View>
  )
}

const s = StyleSheet.create({
  card: { backgroundColor: C.greenDark, borderRadius: 20, padding: 18, gap: 8, alignItems: 'center' },
  coin: { paddingTop: 6 },
  label: { color: '#CFE3D8' },
  value: { color: '#FFFFFF', fontSize: 40, fontWeight: 'bold' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginTop: 6 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: C.gold },
  chipOn: { backgroundColor: C.gold },
  chipText: { color: C.gold, fontWeight: 'bold' },
  pressed: { transform: [{ scale: 0.9 }] },
  refresh: { color: '#FFFFFF', textDecorationLine: 'underline', padding: 4 },
  note: { color: '#CFE3D8', fontSize: 12, textAlign: 'center' },
  hint: { color: C.muted, textAlign: 'center' },
})
