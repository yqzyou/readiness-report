'use client'

import { useState } from 'react'
import { formatPrice, pricing } from '@/config/pricing'
import { reportCopy } from '@/lib/report-copy'
import type { MoneyKey } from '@/lib/money-line'

export type { MoneyKey } from '@/lib/money-line'

export default function MoneyLine({ moneyKey, locale }: { moneyKey: MoneyKey | null; locale: 'en' | 'zh' }) {
  const [input, setInput] = useState('')
  if (!moneyKey) return null
  const zh = locale === 'zh'
  const copy = reportCopy[locale].money[moneyKey]
  const value = Number(input)
  const annual = input.trim() && Number.isFinite(value) && value > 0 ? new Intl.NumberFormat(zh ? 'zh-CN' : 'en-US').format(value * 52) : '—'
  const price = formatPrice(locale, pricing[locale].leak)
  return <section className="money-line report-card" aria-labelledby="money-line-title">
    <h2 id="money-line-title">{copy.title}</h2><p>{copy.body}</p>
    <label className="money-calculator">{reportCopy[locale].calculatorPrompt}<span className="money-equation"><input type="number" min="0.01" step="any" value={input} onChange={(event) => setInput(event.target.value)} placeholder={zh ? '输入金额' : 'Enter amount'} aria-label={zh ? '一个订单的价值' : 'Value of one order'} /> <span aria-hidden="true">× 52 =</span> <strong>{annual}</strong> <span>{reportCopy[locale].calculatorSuffix}</span></span></label>
    <a className="button" href="#pricing">{copy.action} — {price}</a>
  </section>
}
