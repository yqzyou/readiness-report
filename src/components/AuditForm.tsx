'use client'

import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'

const GOALS = [
  { value: 'calls', label: 'Phone calls' },
  { value: 'bookings', label: 'Bookings / appointments' },
  { value: 'quotes', label: 'Quote requests' },
  { value: 'sales', label: 'Online sales' },
  { value: 'leads', label: 'Leads / contact forms' },
] as const

export default function AuditForm({
  locale: controlledLocale,
  onLocaleChange,
}: {
  locale?: 'en' | 'zh'
  onLocaleChange?: (next: 'en' | 'zh') => void
} = {}) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [internalLocale, setInternalLocale] = useState<'en' | 'zh'>('en')
  const locale = controlledLocale ?? internalLocale
  const setLocale = (next: 'en' | 'zh') => {
    setInternalLocale(next)
    onLocaleChange?.(next)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setLoading(true)

    const form = new FormData(event.currentTarget)
    const payload = {
      url: String(form.get('url') ?? '').trim(),
      businessType: String(form.get('businessType') ?? '').trim(),
      targetMarket: String(form.get('targetMarket') ?? '').trim(),
      goal: String(form.get('goal') ?? ''),
      locale,
    }

    try {
      const res = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const json = (await res.json()) as {
        success: boolean
        data: { id: string } | null
        error: string | null
      }
      if (!res.ok || !json.success || !json.data) {
        setError(json.error ?? (locale === 'zh' ? '检查失败，请稍后重试。' : 'Something went wrong. Please try again.'))
        setLoading(false)
        return
      }
      router.push(`/report/${json.data.id}`)
    } catch {
      setError(locale === 'zh' ? '网络异常，无法连接服务器。' : 'Network error — could not reach the server.')
      setLoading(false)
    }
  }

  return (
    <form className="audit-form" onSubmit={onSubmit} aria-label={locale === 'zh' ? '运行网站检查' : 'Run a readiness check'}>
      <div className="locale-toggle" role="group" aria-label="Language">
        <button type="button" aria-pressed={locale === 'en'} onClick={() => setLocale('en')}>EN</button>
        <button type="button" aria-pressed={locale === 'zh'} onClick={() => setLocale('zh')}>中文</button>
      </div>
      <label className="field field-wide">
        <span>{locale === 'zh' ? '网站地址' : 'Website URL'}</span>
        <input name="url" type="text" placeholder={locale === 'zh' ? '例如：yourfactory.com' : 'yourbusiness.com'} required />
      </label>
      <label className="field">
        <span>{locale === 'zh' ? '你提供什么服务或产品？' : 'What do you do?'}</span>
        <input name="businessType" type="text" placeholder={locale === 'zh' ? '例如：外贸机械、口腔诊所' : 'e.g. plumbing, dental clinic'} required />
      </label>
      <label className="field">
        <span>{locale === 'zh' ? '你的目标市场 / 地区？' : 'Where do you serve?'}</span>
        <input name="targetMarket" type="text" placeholder={locale === 'zh' ? '例如：欧美采购商、深圳' : 'e.g. Boston'} required />
      </label>
      <label className="field">
        <span>{locale === 'zh' ? '网站的主要目标' : 'Main goal of the site'}</span>
        <select name="goal" defaultValue="calls">
          {GOALS.map((goal) => (
            <option key={goal.value} value={goal.value}>
              {locale === 'zh' ? ({ calls: '电话咨询', bookings: '预约', quotes: '报价请求', sales: '在线销售', leads: '获取线索' }[goal.value]) : goal.label}
            </option>
          ))}
        </select>
      </label>
      <button className="submit" type="submit" disabled={loading}>
        {loading ? (locale === 'zh' ? '正在检查网站…' : 'Checking your site…') : (locale === 'zh' ? '免费检查' : 'Run the free check')}
      </button>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}
