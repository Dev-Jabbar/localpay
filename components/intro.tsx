import React, { useState } from 'react'
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native'
import { Coin, MarketWoman } from '@/components/localpay-art'
import { C } from '@/components/theme'

const STEPS = [
  { title: 'Sell in your money', text: "Open I'm selling, pick your currency and type the price. Connect your wallet and your QR code appears. Save it or send it to your buyer." },
  { title: 'Scan to pay', text: "In I'm paying, scan the seller's QR, or pick a saved QR from your photos. Check the amount before you pay." },
  { title: 'Get a receipt', text: 'Approve in your wallet. You see the amount, rate and transaction signature. This test version uses devnet USDC, not real money.' },
]

export function Intro({ visible, symbol, onClose }: { visible: boolean; symbol: string; onClose: () => void }) {
  const [step, setStep] = useState(0)
  const last = step === STEPS.length - 1
  const close = () => {
    setStep(0)
    onClose()
  }
  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={close}>
      <View style={s.shade}>
        <View style={s.card}>
          <MarketWoman symbol={symbol} />
          <View style={s.badge}>
            <Coin symbol={String(step + 1)} />
          </View>
          <Text style={s.title}>{STEPS[step].title}</Text>
          <Text style={s.text}>{STEPS[step].text}</Text>
          <View style={s.dots}>
            {STEPS.map((x, i) => (
              <View key={x.title} style={[s.dot, i === step && s.dotOn]} />
            ))}
          </View>
          <Pressable style={s.button} onPress={last ? close : () => setStep(step + 1)}>
            <Text style={s.buttonText}>{last ? "Let's go" : 'Next'}</Text>
          </Pressable>
          <Text style={s.skip} onPress={close}>Skip</Text>
        </View>
      </View>
    </Modal>
  )
}

const s = StyleSheet.create({
  shade: { flex: 1, justifyContent: 'center', padding: 20, backgroundColor: 'rgba(7,63,40,0.92)' },
  card: { backgroundColor: C.cream, borderRadius: 24, padding: 18, gap: 10 },
  badge: { alignSelf: 'center' },
  title: { color: C.greenDark, fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  text: { color: C.ink, fontSize: 16, textAlign: 'center', lineHeight: 23, minHeight: 92 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: C.line },
  dotOn: { width: 24, backgroundColor: C.gold },
  button: { backgroundColor: C.green, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 },
  skip: { color: C.muted, textAlign: 'center', padding: 6 },
})
