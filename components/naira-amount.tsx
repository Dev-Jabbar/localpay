import React, { useState } from 'react'
import { Text, TextInput, View } from 'react-native'
import { appStyles } from '@/constants/app-styles'
import { useUsdcRate } from '@/components/use-usdc-rate'

export function NairaAmount() {
  const { rate, at, error } = useUsdcRate()
  const [ngn, setNgn] = useState('')
  const n = parseFloat(ngn)
  const usdc = rate && n > 0 ? (n / rate).toFixed(2) : null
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
      <Text>Data by Coingecko API</Text>
    </View>
  )
}
