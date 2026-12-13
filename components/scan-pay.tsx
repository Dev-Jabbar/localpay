import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import { CameraView, scanFromURLAsync, useCameraPermissions } from 'expo-camera'
import * as ImagePicker from 'expo-image-picker'
import { address } from '@solana/kit'
import { useSeekerWallet } from '@/components/seeker-wallet-provider'
import { buildUsdcTransfer, USDC_MINT } from '@/components/usdc-transfer'
import { TornEdge } from '@/components/fx'
import { MarketWoman } from '@/components/localpay-art'
import { C } from '@/components/theme'
import { CURRENCIES, Currency } from '@/components/currencies'

type Request = { to: string; amount: number; note: string }
type Receipt = Request & { from: string; signature: string; time: string }

function parseLink(link: string): Request {
  const s = link.trim()
  if (!s.startsWith('solana:')) throw new Error('Not a payment link')
  const [to, q = ''] = s.slice(7).split('?')
  const p: Record<string, string> = {}
  q.split('&').forEach((kv) => {
    const i = kv.indexOf('=')
    if (i > 0) p[kv.slice(0, i)] = decodeURIComponent(kv.slice(i + 1))
  })
  if (p['spl-token'] !== USDC_MINT) throw new Error('Not a devnet USDC request')
  const amount = parseFloat(p.amount)
  if (!(amount > 0)) throw new Error('Bad amount')
  return { to, amount, note: p.message ?? '' }
}

// the note looks like "NGN 1500 at 1376.27"
function readNote(note: string) {
  const m = note.match(/^([A-Z]{3}) ([0-9.]+) at ([0-9.]+)$/)
  if (!m || !(m[1] in CURRENCIES)) return null
  const symbol = CURRENCIES[m[1] as Currency]
  return { total: symbol + m[2].replace(/\B(?=(\d{3})+(?!\d))/g, ','), rate: symbol + m[3] }
}

const short = (a: string) => a.slice(0, 4) + '...' + a.slice(-4)

function Button({ title, onPress, light, disabled }: { title: string; onPress: () => void; light?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.button, light && s.light, pressed && s.pressed, disabled && { opacity: 0.5 }]}
    >
      <Text style={[s.buttonText, light && { color: C.green }]}>{title}</Text>
    </Pressable>
  )
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <View style={s.line}>
      <Text style={s.small}>{label}</Text>
      <Text style={s.value}>{value}</Text>
    </View>
  )
}

export function ScanPay({ active, symbol }: { active: boolean; symbol: string }) {
  const { account, sendTransactions } = useSeekerWallet()
  const [perm, askPerm] = useCameraPermissions()
  const [scanning, setScanning] = useState(false)
  const [paste, setPaste] = useState('')
  const [showPaste, setShowPaste] = useState(false)
  const [req, setReq] = useState<Request | null>(null)
  const [receipt, setReceipt] = useState<Receipt | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  function load(text: string) {
    try {
      setReq(parseLink(text))
      setScanning(false)
      setError('')
    } catch (e: any) {
      setError(e?.message ?? String(e))
    }
  }
  async function start() {
    if (!perm?.granted) {
      const r = await askPerm()
      if (!r.granted) {
        setError('Camera permission denied')
        return
      }
    }
    setError('')
    setScanning(true)
  }
  async function pick() {
    try {
      setError('')
      const photo = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] })
      if (photo.canceled) return
      const found = await scanFromURLAsync(photo.assets[0].uri, ['qr'])
      if (!found.length) return setError('No QR code found in that picture')
      load(found[0].data)
    } catch (e: any) {
      setError(e?.message ?? String(e))
    }
  }
  async function pay() {
    try {
      if (!account || !req) throw new Error('Connect your wallet in the Wallet tab first')
      setBusy(true)
      setError('')
      const ixs = await buildUsdcTransfer(account.address, address(req.to), req.amount)
      const sig = await sendTransactions(ixs)
      setReceipt({ ...req, from: account.address, signature: String(sig), time: new Date().toLocaleString() })
      setReq(null)
    } catch (e: any) {
      setError(e?.message ?? String(e))
    } finally {
      setBusy(false)
    }
  }

  if (receipt) {
    const n = readNote(receipt.note)
    return (
      <View style={{ elevation: 4 }}>
        <TornEdge flip />
        <View style={s.paper}>
        <Text style={s.tick}>✓</Text>
        <Text style={s.title}>Payment sent</Text>
        <Text style={s.stamp}>SENT</Text>
        <Text style={s.big}>{n ? n.total : receipt.amount + ' USDC'}</Text>
        <Line label="USDC" value={String(receipt.amount)} />
        {n ? <Line label="Rate" value={n.rate + ' per USDC'} /> : null}
        <Line label="From" value={short(receipt.from)} />
        <Line label="To" value={short(receipt.to)} />
        <Line label="Time" value={receipt.time} />
        <Line label="Network" value="Solana devnet (test)" />
        <Text style={s.small}>Transaction signature</Text>
        <Text selectable style={s.signature}>{receipt.signature}</Text>
        <Text style={s.small}>Data by Coingecko API</Text>
        <Button title="New payment" onPress={() => setReceipt(null)} />
        </View>
        <TornEdge />
      </View>
    )
  }

  const n = req ? readNote(req.note) : null
  return (
    <View style={s.card}>
      {!req && !scanning ? <MarketWoman symbol={symbol} /> : null}
      {scanning && active ? (
        <CameraView style={s.camera} barcodeScannerSettings={{ barcodeTypes: ['qr'] }} onBarcodeScanned={(r) => load(r.data)} />
      ) : null}
      {req ? (
        <View style={{ gap: 8 }}>
          <Text style={s.title}>You are paying</Text>
          <Text style={s.big}>{n ? n.total : req.amount + ' USDC'}</Text>
          <Line label="USDC" value={String(req.amount)} />
          {n ? <Line label="Rate" value={n.rate + ' per USDC'} /> : null}
          <Line label="To" value={short(req.to)} />
          <Line label="From" value={account ? short(account.address) : 'Not connected'} />
          <Button title={busy ? 'Waiting for your wallet...' : 'Pay now'} onPress={pay} disabled={busy} />
          <Button title="Cancel" light onPress={() => setReq(null)} disabled={busy} />
          <Text style={s.small}>Data by Coingecko API</Text>
        </View>
      ) : (
        <View style={{ gap: 8 }}>
          <Button title={scanning ? 'Stop scanning' : 'Scan QR to pay'} onPress={scanning ? () => setScanning(false) : start} />
          <Button title="Pick QR from photos" light onPress={pick} />
          <Text style={s.link} onPress={() => setShowPaste(!showPaste)}>Paste a payment link instead</Text>
          {showPaste ? (
            <View style={{ gap: 8 }}>
              <TextInput value={paste} onChangeText={setPaste} placeholder="solana:..." placeholderTextColor={C.muted} autoCapitalize="none" style={s.input} />
              <Button title="Use link" light onPress={() => load(paste)} />
            </View>
          ) : null}
        </View>
      )}
      {error ? <Text style={s.error}>{error}</Text> : null}
    </View>
  )
}

const s = StyleSheet.create({
  card: { backgroundColor: C.card, borderRadius: 28, padding: 18, gap: 10, elevation: 6, shadowColor: '#073F28' },
  paper: { backgroundColor: '#FFFFFF', paddingHorizontal: 18, paddingVertical: 12, gap: 10 },
  stamp: { alignSelf: 'center', color: C.red, borderColor: C.red, borderWidth: 3, borderRadius: 8, paddingHorizontal: 14, fontSize: 20, fontWeight: 'bold', letterSpacing: 4, transform: [{ rotate: '-8deg' }] },
  pressed: { transform: [{ scale: 0.96 }] },
  camera: { height: 300, borderRadius: 16, overflow: 'hidden' },
  title: { color: C.muted, fontSize: 16, textAlign: 'center' },
  big: { color: C.ink, fontSize: 50, fontFamily: 'sans-serif-condensed', fontWeight: 'bold', textAlign: 'center' },
  tick: { alignSelf: 'center', width: 64, height: 64, borderRadius: 32, backgroundColor: C.green, color: '#FFFFFF', fontSize: 40, textAlign: 'center', lineHeight: 64 },
  line: { flexDirection: 'row', justifyContent: 'space-between', borderBottomWidth: 1, borderStyle: 'dashed', borderColor: C.line, paddingVertical: 6 },
  value: { color: C.ink, fontWeight: 'bold' },
  small: { color: C.muted, fontSize: 12, textAlign: 'center' },
  signature: { color: C.ink, fontSize: 11, textAlign: 'center' },
  button: { backgroundColor: C.green, borderRadius: 30, elevation: 3, paddingVertical: 16, alignItems: 'center' },
  light: { backgroundColor: C.cream, borderWidth: 2, borderColor: C.green },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 17 },
  link: { color: C.green, textAlign: 'center', textDecorationLine: 'underline', padding: 6 },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink },
  error: { color: C.red, textAlign: 'center' },
})
