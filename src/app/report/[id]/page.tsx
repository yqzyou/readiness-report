import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import HonestFaq from '@/components/report/HonestFaq'
import MoneyLine from '@/components/report/MoneyLine'
import PricingTable from '@/components/report/PricingTable'
import ReportActions from '@/components/report/ReportActions'
import ReportHeader from '@/components/report/ReportHeader'
import StickyCta from '@/components/report/StickyCta'
import { reportCopy } from '@/lib/report-copy'
import { chooseMoneyKey } from '@/lib/money-line'
import { getReport } from '@/lib/storage'

export const dynamic = 'force-dynamic'

const zhLabels: Record<string, string> = { crawlability: '抓取与 SEO 基础', 'offer-clarity': '服务说明清晰度', 'conversion-path': '转化路径', 'trust-signals': '信任信号', 'local-fit': '本地匹配度', 'ai-template-risk': 'AI 模板内容风险', 'lead-delivery-geo': '线索投递与 AI 可见性', 'ad-readiness': '广告投放准备度' }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const report = await getReport(id)
  if (!report) return { title: 'Report not found — Readiness Report' }
  const zh = report.locale === 'zh'
  const title = zh ? `${report.overallScore}/100 · ${report.url} — 网站准备度报告` : `${report.overallScore}/100 for ${report.url} — Readiness Report`
  return { title, description: report.verdict, openGraph: { title, description: report.verdict, type: 'article' }, twitter: { card: 'summary_large_image', title, description: report.verdict } }
}

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ref?: string }> }) {
  const [{ id }, query] = await Promise.all([params, searchParams])
  const report = await getReport(id)
  if (!report) notFound()
  const locale = report.locale === 'zh' ? 'zh' : 'en'
  const zh = locale === 'zh'
  const copy = reportCopy[locale]
  const moneyKey = chooseMoneyKey(report.sections)
  const passedKeys = new Set(['conversion-path', 'ad-readiness', 'lead-delivery-geo'])
  const passed = report.sections.filter((section) => section.status === 'good' && passedKeys.has(section.key))
  const checkedAt = new Date(report.createdAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  const costKey: Record<string, keyof typeof copy.costLabels> = { 'lead-delivery-geo': 'lead', 'offer-clarity': 'offer', 'trust-signals': 'trust', crawlability: 'crawl' }

  return <main className="report">
    <ReportHeader report={report} />
    <MoneyLine moneyKey={moneyKey} locale={locale} referrer={query.ref} />

    {passed.length > 0 && <section className="passed-section report-card" aria-labelledby="passed-title"><h2 id="passed-title">{copy.passed}</h2><p>{copy.passedIntro}</p><ul className="passed-list">{passed.map((section) => <li key={section.key}><span aria-hidden="true">✓</span><strong>{copy.passedLabels[section.key as keyof typeof copy.passedLabels] ?? section.label}</strong><span>{section.score}/{section.maxScore}</span></li>)}</ul></section>}

    <section className="sections" aria-labelledby="scorecard"><div className="section-heading"><h2 id="scorecard">{copy.scorecard}</h2><p>{copy.scorecardIntro}</p></div>
      {report.sections.map((section) => {
        const cost = costKey[section.key]
        return <article key={section.key} className={`section-card ${section.status}`}>
          <header><h3>{zh ? zhLabels[section.key] ?? section.label : section.label}</h3><span className="section-score">{section.score} / {section.maxScore}</span></header>
          <p className="section-status">{{ good: zh ? '良好' : 'good', warning: zh ? '需改进' : 'warning', critical: zh ? '严重' : 'critical' }[section.status]}</p>
          <p className="why">{section.whyItMatters}</p>
          {section.evidence.length > 0 && <div className="evidence"><h4>{zh ? '检查结果' : 'What we found'}</h4><ul>{section.evidence.map((item) => <li key={item}>{item}</li>)}</ul></div>}
          {section.fixes.length > 0 && <div className="fixes"><h4>{zh ? '改进建议' : 'Fixes'}</h4><ul>{section.fixes.map((fix) => <li key={fix}>{fix}</li>)}</ul></div>}
          <a className="cost-tag" href="#pricing">{cost ? copy.costLabels[cost] : copy.costLabels.default} · {zh ? '查看报价' : 'see pricing'}</a>
        </article>
      })}
    </section>

    <PricingTable locale={locale} referrer={query.ref} />
    <section className="who-section report-card"><h2>{copy.whoTitle}</h2><div className="who-content"><span className="avatar large" aria-hidden="true">Y</span><div><p>{copy.who}</p><div className="contact-list"><a href="mailto:yqzyoule@gmail.com">yqzyoule@gmail.com</a><span>{copy.wechat}</span><span>{copy.response}</span></div></div></div></section>
    <HonestFaq locale={locale} />
    <section className="end-section report-card" id="checklist"><div><h2>{copy.endTitle}</h2><p>{copy.endBody}</p><p>{zh ? `检查日期：${checkedAt}` : `Checked ${checkedAt}`}</p></div><div className="end-actions"><Link className="button secondary-button" href="/">{copy.rerun}</Link><ReportActions markdown={report.markdown} id={report.id} locale={locale} referrer={query.ref} /></div></section>
    <StickyCta locale={locale} referrer={query.ref} />
  </main>
}
