import React, { useState } from 'react'
import { Pressable, StyleSheet, Text, View } from 'react-native'
import QRCode from 'react-native-qrcode-svg'
import { File, Paths } from 'expo-file-system'
import Clipboard from '@react-native-clipboard/clipboard'
import * as Sharing from 'expo-sharing'
import * as MediaLibrary from 'expo-media-library/legacy'
import { C } from '@/components/theme'

export function QrShare({ link }: { link: string }) {
  const [svg, setSvg] = useState<any>(null)
  const [done, setDone] = useState({ link: '', text: '' })

  // turns the QR on screen into a picture file
  async function makeFile() {
    const data = await new Promise<string>((resolve) => svg.toDataURL(resolve, { width: 1024, height: 1024 }))
    const file = new File(Paths.cache, 'localpay-qr-' + Date.now() + '.png')
    await file.write(data, { encoding: 'base64' })
    return file.uri
  }
  async function save() {
    try {
      const permission = await MediaLibrary.requestPermissionsAsync(true)
      if (!permission.granted) return setDone({ link, text: 'Permission to save was denied' })
      await MediaLibrary.saveToLibraryAsync(await makeFile())
      setDone({ link, text: 'Saved to your photos' })
    } catch (e: any) {
      setDone({ link, text: 'Could not save: ' + (e?.message ?? String(e)) })
    }
  }
  function copyLink() {
    Clipboard.setString(link)
    setDone({ link, text: 'Payment link copied' })
  }
  async function send() {
    try {
      await Sharing.shareAsync(await makeFile(), { mimeType: 'image/png', dialogTitle: 'Send payment QR' })
    } catch (e: any) {
      setDone({ link, text: 'Could not send: ' + (e?.message ?? String(e)) })
    }
  }

  return (
    <View style={s.box}>
      <View style={s.qr}>
        <QRCode value={link} size={220} quietZone={12} getRef={setSvg} />
      </View>
      <Text style={s.scan}>Scan to pay with LocalPay</Text>
      <View style={s.row}>
        <Pressable onPress={save} style={({ pressed }) => [s.button, pressed && s.pressed]}>
          <Text style={s.buttonText}>Save QR</Text>
        </Pressable>
        <Pressable onPress={send} style={({ pressed }) => [s.button, pressed && s.pressed]}>
          <Text style={s.buttonText}>Send QR</Text>
        </Pressable>
      </View>
      <Pressable onPress={copyLink} style={({ pressed }) => [s.button, pressed && s.pressed]}>
        <Text style={s.buttonText}>Copy payment link</Text>
      </Pressable>
      {done.link === link ? <Text style={s.note}>{done.text}</Text> : null}
    </View>
  )
}

const s = StyleSheet.create({
  box: { alignItems: 'center', gap: 10, marginVertical: 8 },
  qr: { backgroundColor: '#FFFFFF', padding: 8, borderRadius: 16, borderWidth: 4, borderColor: C.green },
  scan: { color: C.greenDark, fontWeight: 'bold' },
  row: { flexDirection: 'row', gap: 10 },
  button: { backgroundColor: C.green, borderRadius: 30, paddingVertical: 12, paddingHorizontal: 22, elevation: 3 },
  pressed: { transform: [{ scale: 0.96 }] },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold' },
  note: { color: C.muted, fontSize: 12, textAlign: 'center' },
})
