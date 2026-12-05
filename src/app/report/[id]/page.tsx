import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReportActions from '@/components/report/ReportActions'
import { getReport } from '@/lib/storage'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>
}): Promise<Metadata> {
  const { id } = await params
  const report = await getReport(id)
  if (!report) {
    return { title: 'Report not found — Readiness Report' }
  }
  return {
    title: report.locale === 'zh' ? `${report.overallScore}/100 · ${report.url} — 网站准备度报告` : `${report.overallScore}/100 for ${report.url} — Readiness Report`,
    description: report.verdict,
    openGraph: {
      title: `${report.url} scores ${report.overallScore}/100`,
      description: report.verdict,
      type: 'article',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${report.url} scores ${report.overallScore}/100`,
      description: report.verdict,
    },
  }
}

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const report = await getReport(id)
  if (!report) notFound()
  const zh = report.locale === 'zh'
  const conversion = report.sections.find((section) => section.key === 'conversion-path')
  const silentFormRisk = Boolean(conversion && conversion.score / Math.max(conversion.maxScore, 1) < 0.6)

  const checkedAt = new Date(report.createdAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return (
    <main className="report">
      <header className="report-header">
        <p className="kicker">{zh ? '网站准备度报告' : 'Readiness report'}</p>
        <div className="score-block">
          <div
            className={`score-ring ${
              report.overallScore >= 80
                ? 'good'
                : report.overallScore >= 50
                  ? 'warning'
                  : 'critical'
            }`}
            role="img"
            aria-label={zh ? `总分 ${report.overallScore}，满分 100` : `Overall score ${report.overallScore} out of 100`}
          >
            <span className="score-number">{report.overallScore}</span>
            <span className="score-total">/ 100</span>
          </div>
          <div>
            <h1>{report.verdict}</h1>
            <p className="report-meta">
              {report.url} · {zh ? `检查日期 ${checkedAt}` : `checked ${checkedAt}`}
            </p>
          </div>
        </div>
        <ReportActions markdown={report.markdown} id={report.id} locale={report.locale} />
      </header>

      {report.topRisks.length > 0 && (
        <section className="risks" aria-labelledby="top-risks">
          <h2 id="top-risks">{zh ? '主要风险' : 'Top risks'}</h2>
          <ol>
            {report.topRisks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ol>
        </section>
      )}

      <section className="sections" aria-labelledby="scorecard">
        <h2 id="scorecard">{zh ? '评分详情' : 'Scorecard'}</h2>
        {report.sections.map((section) => (
          <article key={section.key} className={`section-card ${section.status}`}>
            <header>
              <h3>{section.label}</h3>
              <span className="section-score">
                {section.score} / {section.maxScore}
              </span>
            </header>
            <p className="section-status">{{ good: zh ? '良好' : 'good', warning: zh ? '需改进' : 'warning', critical: zh ? '严重' : 'critical' }[section.status]}</p>
            <p className="why">{section.whyItMatters}</p>
            {section.evidence.length > 0 && (
              <div className="evidence">
                <h4>{zh ? '检查结果' : 'What we found'}</h4>
                <ul>
                  {section.evidence.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {section.fixes.length > 0 && (
              <div className="fixes">
                <h4>{zh ? '改进建议' : 'Fixes'}</h4>
                <ul>
                  {section.fixes.map((fix) => (
                    <li key={fix}>{fix}</li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        ))}
      </section>

      <section className="plan" aria-labelledby="seven-day-plan">
        <h2 id="seven-day-plan">{zh ? '你的 7 天行动计划' : 'Your 7-day plan'}</h2>
        <ol className="plan-list">
          {report.sevenDayPlan.map((step, index) => (
            <li key={step}>
              <span className="day">{zh ? `第 ${index + 1} 天` : `Day ${index + 1}`}</span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="next-step" aria-labelledby="check-another">
        <h2 id="check-another">{zh ? '完成修改后再检查一次' : 'Fixed these? Check again.'}</h2>
        <p>
          {zh ? '完成 7 天计划后重新运行检查，看看评分变化；也可以免费检查其他网站。' : 'Re-run this audit after your 7-day plan to watch the score move — or check another site for free.'}
        </p>
        <Link href="/">{zh ? '免费检查其他网站 →' : 'Run another free check →'}</Link>
      </section>

      <section className="next-step" aria-labelledby="lead-help">
        <h2 id="lead-help">{zh ? (silentFormRisk ? '别让潜在客户悄悄流失' : '让线索稳定送达') : (silentFormRisk ? 'Stop leads from silently slipping away' : 'Keep your leads flowing')}</h2>
        <p>{zh ? (silentFormRisk ? '我们可以帮你排查表单提交丢失，并设置每周自动监控，及时发现表单故障。' : '我们可以帮你设置每周自动表单监控，在问题影响线索前及时发现。') : (silentFormRisk ? 'Get help finding silent form failures and set up weekly automated monitoring to catch issues early.' : 'Set up weekly automated form monitoring to catch delivery issues before leads are affected.')}</p>
        <a href={`mailto:yqzyoule@gmail.com?subject=${encodeURIComponent(zh ? '表单线索监控咨询' : 'Form monitoring help')}&body=${encodeURIComponent(report.url)}`}>{zh ? '发邮件咨询表单修复与监控 (yqzyoule@gmail.com) →' : 'Ask about form fixes and monitoring →'}</a>
        {zh && <p>微信联系：<strong>yqzyou</strong>（添加请备注网站域名）</p>}
      </section>
    </main>
  )
}
