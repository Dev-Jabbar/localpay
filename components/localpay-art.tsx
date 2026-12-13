import React, { useEffect, useRef } from 'react'
import { Animated, Easing } from 'react-native'
import Svg, { Circle, Ellipse, G, Path, Rect, Text as SvgText } from 'react-native-svg'
import { C } from '@/components/theme'

export function Coin({ symbol, size = 44 }: { symbol: string; size?: number }) {
  const y = useRef(new Animated.Value(0)).current
  useEffect(() => {
    const move = (toValue: number) =>
      Animated.timing(y, { toValue, duration: 800, easing: Easing.inOut(Easing.quad), useNativeDriver: true })
    const loop = Animated.loop(Animated.sequence([move(-5), move(0)]))
    loop.start()
    return () => loop.stop()
  }, [y])
  return (
    <Animated.View style={{ transform: [{ translateY: y }] }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Circle cx="24" cy="24" r="23" fill="#F2B327" />
        <Circle cx="24" cy="24" r="18" fill="none" stroke="#A96F00" strokeWidth="2" />
        <SvgText x="24" y="33" fontSize={symbol.length > 1 ? 16 : 26} fontWeight="bold" textAnchor="middle" fill="#073F28">{symbol}</SvgText>
      </Svg>
    </Animated.View>
  )
}

export function MarketWoman({ symbol }: { symbol: string }) {
  return (
    <Svg width="100%" height={170} viewBox="0 0 320 170">
      {/* stall awning */}
      <Rect x="0" y="0" width="320" height="170" rx="18" fill="#FCEBC2" />
      <Path d="M0 18 Q0 0 18 0 H302 Q320 0 320 18 V26 H0 Z" fill="#0B5D3B" />
      <G fill="#0B5D3B">
        <Circle cx="20" cy="26" r="20" />
        <Circle cx="100" cy="26" r="20" />
        <Circle cx="180" cy="26" r="20" />
        <Circle cx="260" cy="26" r="20" />
      </G>
      <G fill="#F2B327">
        <Circle cx="60" cy="26" r="20" />
        <Circle cx="140" cy="26" r="20" />
        <Circle cx="220" cy="26" r="20" />
        <Circle cx="300" cy="26" r="20" />
      </G>
      {/* dress */}
      <Path d="M58 170 Q62 112 108 108 Q154 112 160 170 Z" fill="#C8472D" />
      <G fill="#F2B327">
        <Circle cx="82" cy="140" r="5" />
        <Circle cx="108" cy="156" r="5" />
        <Circle cx="134" cy="138" r="5" />
        <Circle cx="108" cy="128" r="4" />
      </G>
      {/* head */}
      <Rect x="100" y="94" width="16" height="20" fill="#7A4A2E" />
      <Ellipse cx="108" cy="82" rx="22" ry="25" fill="#8A5636" />
      {/* head wrap */}
      <Path d="M83 76 Q78 50 100 48 Q104 32 126 40 Q146 42 134 60 Q140 72 132 77 Q110 60 83 76 Z" fill="#0B5D3B" />
      <Path d="M88 64 Q108 50 133 62" stroke="#F2B327" strokeWidth="4" fill="none" />
      <Circle cx="86" cy="92" r="4" fill="#F2B327" />
      <Circle cx="130" cy="92" r="4" fill="#F2B327" />
      {/* face */}
      <Path d="M96 82 Q100 79 104 82 M113 82 Q117 79 121 82" stroke="#2A160C" strokeWidth="2" fill="none" />
      <Path d="M98 93 Q108 103 119 93" stroke="#FFF8EA" strokeWidth="3" fill="none" />
      {/* arm and phone */}
      <Path d="M138 126 Q160 148 188 116" stroke="#8A5636" strokeWidth="13" strokeLinecap="round" fill="none" />
      <Rect x="180" y="82" width="28" height="44" rx="5" fill="#1E2A23" />
      <Rect x="184" y="87" width="20" height="32" rx="2" fill="#DFF3E7" />
      <Path d="M188 103 L193 108 L201 97" stroke="#0B5D3B" strokeWidth="3" fill="none" />
      {/* flying coins */}
      <G>
        <Circle cx="234" cy="84" r="13" fill="#F2B327" />
        <Circle cx="266" cy="68" r="10" fill="#F2B327" />
        <Circle cx="294" cy="60" r="8" fill="#F2B327" />
        <SvgText x="234" y="90" fontSize={symbol.length > 1 ? 11 : 17} fontWeight="bold" textAnchor="middle" fill="#073F28">{symbol}</SvgText>
      </G>
      {/* market basket */}
      <Circle cx="238" cy="134" r="14" fill="#C8472D" />
      <Circle cx="262" cy="128" r="15" fill="#E0662F" />
      <Circle cx="286" cy="135" r="13" fill="#5C8A2E" />
      <Path d="M216 138 H308 L296 170 H228 Z" fill="#9A6A32" />
      <Path d="M220 148 H304 M225 159 H300" stroke="#6E4820" strokeWidth="3" />
    </Svg>
  )
}
