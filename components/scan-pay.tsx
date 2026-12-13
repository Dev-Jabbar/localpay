import React, { useState } from 'react'
import { Button, Text, TextInput, View } from 'react-native'
import { CameraView, useCameraPermissions } from 'expo-camera'
import { address } from '@solana/kit'
import { appStyles } from '@/constants/app-styles'
import { useSeekerWallet } from '@/components/seeker-wallet-provider'
import { buildUsdcTransfer, USDC_MINT } from '@/components/usdc-transfer'

function parseLink(link: string) {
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

export function ScanPay() {
  const { account, sendTransactions } = useSeekerWallet()
  const [perm, askPerm] = useCameraPermissions()
  const [scanning, setScanning] = useState(false)
  const [paste, setPaste] = useState('')
  const [req, setReq] = useState<{ to: string; amount: number; note: string } | null>(null)
  const [msg, setMsg] = useState('')
  function load(text: string) {
    try {
      setReq(parseLink(text))
      setScanning(false)
      setMsg('')
    } catch (e: any) {
      setMsg('Error: ' + (e?.message ?? String(e)))
    }
  }
  async function start() {
    if (!perm?.granted) {
      const r = await askPerm()
      if (!r.granted) {
        setMsg('Camera permission denied')
        return
      }
    }
    setScanning(true)
  }
  async function pay() {
    try {
      if (!account || !req) throw new Error('Connect a wallet and scan first')
      setMsg('Sending...')
      const ixs = await buildUsdcTransfer(account.address, address(req.to), req.amount)
      const sig = await sendTransactions(ixs)
      setMsg('Sent. Signature: ' + sig)
    } catch (e: any) {
      setMsg('Error: ' + (e?.message ?? String(e)))
    }
  }
  return (
    <View style={appStyles.card}>
      <Text style={{ fontWeight: 'bold' }}>Buyer: scan to pay</Text>
      <Button title={scanning ? 'Stop scanning' : 'Scan QR'} onPress={scanning ? () => setScanning(false) : start} />
      {scanning ? (
        <CameraView
          style={{ height: 260 }}
          barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
          onBarcodeScanned={(r) => load(r.data)}
        />
      ) : null}
      <TextInput value={paste} onChangeText={setPaste} placeholder="Or paste payment link" autoCapitalize="none" style={{ borderWidth: 1, padding: 8 }} />
      <Button title="Use pasted link" onPress={() => load(paste)} />
      {req ? (
        <View>
          <Text>Pay {req.amount} USDC to {req.to.slice(0, 6)}...</Text>
          <Text>{req.note}</Text>
          <Text>From: {account ? account.address.slice(0, 6) : 'not connected'}</Text>
          <Button title="Pay now" onPress={pay} />
        </View>
      ) : null}
      <Text selectable>{msg}</Text>
    </View>
  )
}
