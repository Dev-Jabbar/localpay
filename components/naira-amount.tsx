import React, { useState } from 'react'
import { Text, TextInput, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { appStyles } from '@/constants/app-styles'
import { useUsdcRate } from '@/components/use-usdc-rate'
import { useSeekerWallet } from '@/components/seeker-wallet-provider'
import { USDC_MINT } from '@/components/usdc-transfer'

export function NairaAmount() {
  const { rate, at, error } = useUsdcRate()
  const { account } = useSeekerWallet()
  const [ngn, setNgn] = useState('')
  const n = parseFloat(ngn)
  const usdc = rate && n > 0 ? (n / rate).toFixed(2) : null
  const link =
    usdc && account
      ? 'solana:' + account.address + '?amount=' + usdc + '&spl-token=' + USDC_MINT + '&label=LocalPay&message=' + encodeURIComponent('NGN ' + n + ' at ' + rate)
      : null
  return (
    <View style={appStyles.card}>
      <Text style={{ fontWeight: 'bold' }}>Price in naira (NGN)</Text>
      <TextInput
        value={ngn}
        onChangeText={setNgn}
        keyboardType="numeric"
        placeholder="15000"
        style={{ borderWidth: 1, padding: 8 }}
      />
      {usdc ? <Text>= {usdc} USDC</Text> : null}
      {rate ? <Text>Rate: 1 USDC = {rate} NGN ({at})</Text> : <Text>{error || 'Loading rate...'}</Text>}
      {link ? <QRCode value={link} size={200} /> : null}
      {usdc && !account ? <Text>Connect a wallet to show the payment QR</Text> : null}
      <Text>Data by Coingecko API</Text>
    </View>
  )
}
