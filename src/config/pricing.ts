export const pricing = {
  en: { currency: '$', leak: 39, acceptance: 249, currencyCode: 'USD' },
  zh: { currency: '¥', leak: 299, acceptance: 1800, currencyCode: 'CNY' },
} as const

export function formatPrice(locale: 'en' | 'zh', amount: number, from = false) {
  const { currency } = pricing[locale]
  const formatted = new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en-US').format(amount)
  return `${from ? (locale === 'zh' ? '起' : 'from ') : ''}${currency}${formatted}`
}
