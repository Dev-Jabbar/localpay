import React, { useState } from 'react'
import { Button, Text, TextInput, View } from 'react-native'
import { address } from '@solana/kit'
import { appStyles } from '@/constants/app-styles'
import { useSeekerWallet } from '@/components/seeker-wallet-provider'
import { buildUsdcTransfer } from '@/components/usdc-transfer'

export function PayUsdc() {
  const { account, sendTransactions } = useSeekerWallet()
  const [to, setTo] = useState('')
  const [amt, setAmt] = useState('1')
  const [msg, setMsg] = useState('')
  async function pay() {
    try {
      if (!account) throw new Error('Connect a wallet first')
      setMsg('Sending...')
      const ixs = await buildUsdcTransfer(account.address, address(to.trim()), parseFloat(amt))
      const sig = await sendTransactions(ixs)
      setMsg('Sent. Signature: ' + sig)
    } catch (e: any) {
      setMsg('Error: ' + (e?.message ?? String(e)))
    }
  }
  return (
    <View style={appStyles.card}>
      <Text style={{ fontWeight: 'bold' }}>Test USDC payment (devnet)</Text>
      <TextInput value={to} onChangeText={setTo} placeholder="Receiver address" autoCapitalize="none" style={{ borderWidth: 1, padding: 8 }} />
      <TextInput value={amt} onChangeText={setAmt} keyboardType="numeric" style={{ borderWidth: 1, padding: 8 }} />
      <Text>From: {account ? account.address.slice(0, 6) : "not connected"}</Text>
      <Button title="Pay USDC" onPress={pay} />
      <Text selectable>{msg}</Text>
    </View>
  )
}
