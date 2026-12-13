import React, { useEffect, useRef } from 'react'
import { Animated, Easing, StyleSheet } from 'react-native'
import Svg, { Circle, Defs, LinearGradient, Path, Pattern, Rect, Stop } from 'react-native-svg'

// green gradient with a small market-fabric pattern
export function Backdrop() {
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id="shade" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#0F7A4F" />
          <Stop offset="1" stopColor="#052E1D" />
        </LinearGradient>
        <Pattern id="cloth" width="34" height="34" patternUnits="userSpaceOnUse">
          <Path d="M17 3 L31 17 L17 31 L3 17 Z" fill="none" stroke="#F2B327" strokeOpacity="0.16" strokeWidth="1.5" />
          <Circle cx="17" cy="17" r="3" fill="#F2B327" fillOpacity="0.16" />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#shade)" />
      <Rect width="100%" height="100%" fill="url(#cloth)" />
    </Svg>
  )
}

// slides and fades in each time it becomes active
export function SlideIn({ active, children }: { active: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current
  useEffect(() => {
    if (!active) return
    v.setValue(0)
    Animated.timing(v, { toValue: 1, duration: 320, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start()
  }, [active, v])
  const translateY = v.interpolate({ inputRange: [0, 1], outputRange: [24, 0] })
  return <Animated.View style={{ opacity: v, transform: [{ translateY }], gap: 12 }}>{children}</Animated.View>
}

// zigzag paper edge for the receipt
export function TornEdge({ flip }: { flip?: boolean }) {
  let d = 'M0 0'
  for (let x = 0; x < 320; x += 16) d += ` L${x + 8} 10 L${x + 16} 0`
  return (
    <Svg width="100%" height={10} viewBox="0 0 320 10" preserveAspectRatio="none" style={flip ? { transform: [{ rotate: '180deg' }] } : undefined}>
      <Path d={d + ' Z'} fill="#FFFFFF" />
    </Svg>
  )
}
