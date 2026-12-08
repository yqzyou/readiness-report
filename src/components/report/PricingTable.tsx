'use client'

import { track } from '@vercel/analytics'
import { formatPrice, pricing } from '@/config/pricing'
import { reportCopy } from '@/lib/report-copy'

export default function PricingTable({ locale, referrer }: { locale: 'en' | 'zh'; referrer?: string }) {
  const zh = locale === 'zh'
  const copy = reportCopy[locale]
  const leakPrice = formatPrice(locale, pricing[locale].leak)
  const acceptancePrice = formatPrice(locale, pricing[locale].acceptance, true)
  const subjectLeak = copy.submitSubject(leakPrice)
  const hrefs = ['#checklist', `mailto:yqzyoule@gmail.com?subject=${encodeURIComponent(subjectLeak)}`, `mailto:yqzyoule@gmail.com?subject=${encodeURIComponent(copy.acceptanceSubject)}`]
  return <section className="pricing-section report-card" id="pricing" aria-labelledby="pricing-title">
    <h2 id="pricing-title">{zh ? '修，不重建' : "Fix it, don't rebuild it"}</h2><p className="section-intro">{copy.pricingIntro}</p>
    <div className="pricing-grid">{copy.tiers.map((tier, index) => <article className={`price-tier ${index === 1 ? 'featured' : ''}`} key={tier.title}>
      <p className="tier-name">{tier.title}</p><p className="tier-price">{index === 1 ? leakPrice : index === 2 ? acceptancePrice : ('amount' in tier ? tier.amount : '')}</p><p className="tier-duration">{index === 1 ? (zh ? '/ 48 小时' : '/ 48h') : index === 2 ? (zh ? '/ 10 个工作日' : '/ 10 working days') : '\u00a0'}</p>
      <ul>{tier.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
      <a className={index === 1 ? 'button' : 'button secondary-button'} href={hrefs[index]} onClick={() => track('cta_click', { tier: ['diy', 'leak', 'acceptance'][index], ref: referrer ?? '' })}>{tier.button}</a>
    </article>)}</div>
    <p className="pricing-note">{copy.priceNote}</p>
  </section>
}
