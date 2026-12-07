'use client'

import { useEffect, useState } from 'react'
import { track } from '@vercel/analytics'
import { formatPrice, pricing } from '@/config/pricing'
import { reportCopy } from '@/lib/report-copy'

export default function StickyCta({ locale, referrer }: { locale: 'en' | 'zh'; referrer?: string }) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const update = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      setVisible(maxScroll > 0 && window.scrollY / maxScroll > 0.55)
    }
    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])
  const price = formatPrice(locale, pricing[locale].leak)
  return <aside className={`sticky-cta ${visible ? 'visible' : ''}`} aria-hidden={!visible}>
    <span>{price} · {locale === 'zh' ? '48 小时堵住漏点' : 'fix the leak in 48h'}</span>
    <a className="button" href="#pricing" tabIndex={visible ? 0 : -1} onClick={() => track('report_cta_click', { tier: 'leak', ref: referrer ?? '' })}>{reportCopy[locale].money.dmarc.action}</a>
  </aside>
}
