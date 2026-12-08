export const pricing = {
  en: {
    currency: '$', leak: 39, acceptance: 249, offerFix: 129, currencyCode: 'USD',
    tiers: ['DIY (Free)', 'Fix the leak ($39 · 48h)', 'Full acceptance (from $249 · 10 working days)'],
  },
  zh: {
    currency: '¥', leak: 299, acceptance: 1800, offerFix: 899, currencyCode: 'CNY',
    tiers: ['自己修 (免费)', '先把漏水堵上 (¥299 · 48 小时)', '整站验收 (¥1,800 起 · 10 个工作日)'],
  },
} as const

export function formatPrice(locale: 'en' | 'zh', amount: number, from = false) {
  const { currency } = pricing[locale]
  const formatted = new Intl.NumberFormat(locale === 'zh' ? 'zh-CN' : 'en-US').format(amount)
  return `${from ? (locale === 'zh' ? '起' : 'from ') : ''}${currency}${formatted}`
}
