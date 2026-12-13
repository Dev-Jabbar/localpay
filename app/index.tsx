import React, { useState } from 'react'
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { AccountFeatureIndex } from '@/features/account/account-feature-index'
import { NairaAmount } from '@/components/naira-amount'
import { ScanPay } from '@/components/scan-pay'
import { Coin } from '@/components/localpay-art'
import { WalletValue } from '@/components/wallet-value'
import { Backdrop, SlideIn } from '@/components/fx'
import { Intro } from '@/components/intro'
import { C } from '@/components/theme'
import { CURRENCIES, Currency } from '@/components/currencies'

const TABS = [
  { id: 'sell', title: "I'm selling" },
  { id: 'pay', title: "I'm paying" },
  { id: 'wallet', title: 'Wallet' },
] as const

export default function HomeScreen() {
  const [tab, setTab] = useState<(typeof TABS)[number]['id']>('sell')
  const [currency, setCurrency] = useState<Currency>('NGN')
  const [intro, setIntro] = useState(true)
  const show = (id: string) => ({ display: tab === id ? ('flex' as const) : ('none' as const), gap: 12 })
  return (
    <SafeAreaView style={s.screen}>
      <View>
      <Backdrop />
      <View style={s.header}>
        <Coin symbol={CURRENCIES[currency]} />
        <View style={{ flex: 1 }}>
          <Text style={s.name}>LocalPay</Text>
          <Text style={s.tag}>Price in your money. Pay in USDC.</Text>
        </View>
        <Pressable onPress={() => setIntro(true)} style={s.help}>
          <Text style={s.helpText}>?</Text>
        </Pressable>
      </View>
      <Intro visible={intro} symbol={CURRENCIES[currency]} onClose={() => setIntro(false)} />
      <View style={s.tabs}>
        {TABS.map((t) => (
          <Pressable key={t.id} onPress={() => setTab(t.id)} style={[s.tab, tab === t.id && s.tabOn]}>
            <Text style={[s.tabText, tab === t.id && { color: C.greenDark }]}>{t.title}</Text>
          </Pressable>
        ))}
      </View>
      </View>
      <ScrollView style={s.body} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <View style={show('sell')}>
          <SlideIn active={tab === 'sell'}>
            <NairaAmount currency={currency} onCurrency={setCurrency} />
          </SlideIn>
        </View>
        <View style={show('pay')}>
          <SlideIn active={tab === 'pay'}>
            <ScanPay active={tab === 'pay'} symbol={CURRENCIES[currency]} />
          </SlideIn>
        </View>
        <View style={show('wallet')}>
          <SlideIn active={tab === 'wallet'}>
            <WalletValue active={tab === 'wallet'} />
            <AccountFeatureIndex />
          </SlideIn>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.greenDark },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 18, paddingVertical: 12 },
  name: { color: '#FFFFFF', fontSize: 30, fontFamily: 'serif', fontWeight: 'bold' },
  tag: { color: C.gold, fontSize: 13 },
  help: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' },
  helpText: { color: C.gold, fontSize: 18, fontWeight: 'bold' },
  tabs: { flexDirection: 'row', gap: 8, paddingHorizontal: 12, paddingBottom: 12 },
  tab: { flex: 1, paddingVertical: 10, borderRadius: 20, alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.12)' },
  tabOn: { backgroundColor: C.gold, elevation: 6 },
  tabText: { color: '#FFFFFF', fontWeight: 'bold' },
  body: { flex: 1, backgroundColor: C.cream },
  content: { padding: 14, paddingBottom: 40 },
})
