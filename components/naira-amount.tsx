import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { useUsdcRate } from '@/components/use-usdc-rate'
import { useSeekerWallet } from '@/components/seeker-wallet-provider'
import { USDC_MINT } from '@/components/usdc-transfer'
import { C } from '@/components/theme'
import { CURRENCIES, Currency } from '@/components/currencies'

export function NairaAmount({ currency, onCurrency }: { currency: Currency; onCurrency: (c: Currency) => void }) {
  const { rate, at, error } = useUsdcRate(currency)
  const symbol = CURRENCIES[currency]
  const { account } = useSeekerWallet()
  const [ngn, setNgn] = useState('')
  const n = parseFloat(ngn)
  const usdc = rate && n > 0 ? (n / rate).toFixed(2) : null
  const link =
    usdc && account
      ? 'solana:' + account.address + '?amount=' + usdc + '&spl-token=' + USDC_MINT + '&label=LocalPay&message=' + encodeURIComponent(currency + ' ' + n + ' at ' + rate)
      : null
  return (
    <View style={s.card}>
      <Text style={s.label}>How much are you selling for?</Text>
      <View style={s.chips}>
        {(Object.keys(CURRENCIES) as Currency[]).map((c) => (
          <Pressable
            key={c}
            onPress={() => {
              if (c === currency) return
              setNgn('')
              onCurrency(c)
            }}
            style={[s.chip, c === currency && s.chipOn]}
          >
            <Text style={[s.chipText, c === currency && { color: '#FFFFFF' }]}>{c}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.hero}>
      <View style={s.row}>
        <Text style={s.naira}>{symbol}</Text>
        <TextInput
          value={ngn}
          onChangeText={(t) => setNgn(t.replace(/[^0-9.]/g, ''))}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor="rgba(242,179,39,0.4)"
          style={s.input}
        />
      </View>
      <Text style={s.usdc}>{usdc ? 'You receive ' + usdc + ' USDC' : 'Type your price'}</Text>
      </View>
      {link ? (
        <View style={s.qrBox}>
          <View style={s.qr}>
            <QRCode value={link} size={220} />
          </View>
          <Text style={s.scan}>Scan to pay with LocalPay</Text>
        </View>
      ) : null}
      {usdc && !account ? <Text style={s.warn}>Open the Wallet tab and connect to show your QR code.</Text> : null}
      <Text style={s.small}>{rate ? '1 USDC = ' + symbol + rate + '\n' + new Date(at).toLocaleString() : error || 'Getting the live rate...'}</Text>
      <Text style={s.small}>Data by Coingecko API</Text>
    </View>
  )
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 28, padding: 18, gap: 12, elevation: 6, shadowColor: '#073F28' },
  hero: { backgroundColor: C.greenDark, borderRadius: 22, paddingVertical: 14, paddingHorizontal: 12, gap: 8, elevation: 8 },
  label: { color: C.ink, fontSize: 19, fontFamily: 'serif', fontWeight: 'bold', textAlign: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8 },
  chip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 18, borderWidth: 1, borderColor: C.green },
  chipOn: { backgroundColor: C.green },
  chipText: { color: C.green, fontWeight: 'bold' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', borderBottomWidth: 2, borderColor: 'rgba(242,179,39,0.4)' },
  naira: { fontSize: 40, fontWeight: 'bold', color: C.gold },
  input: { fontSize: 52, fontFamily: 'sans-serif-condensed', fontWeight: 'bold', color: C.gold, minWidth: 140, textAlign: 'center', padding: 4 },
  usdc: { color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', textAlign: 'center' },
  qrBox: { alignItems: 'center', gap: 8, marginVertical: 8 },
  qr: { backgroundColor: '#FFFFFF', padding: 16, borderRadius: 16, borderWidth: 4, borderColor: C.green },
  scan: { color: C.greenDark, fontWeight: 'bold' },
  warn: { color: C.red, textAlign: 'center' },
  small: { color: C.muted, fontSize: 12, textAlign: 'center' },
})
