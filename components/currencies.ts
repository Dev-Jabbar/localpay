export const CURRENCIES = {
  NGN: '₦',
  USD: '$',
  EUR: '€',
  GBP: '£',
  CNY: 'CN¥',
  INR: '₹',
} as const

export type Currency = keyof typeof CURRENCIES
