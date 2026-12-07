import type { AuditReport } from '@/lib/types'
import { reportCopy } from '@/lib/report-copy'

export default function ReportHeader({ report }: { report: AuditReport }) {
  const zh = report.locale === 'zh'
  const checkedAt = new Date(report.createdAt).toLocaleDateString(zh ? 'zh-CN' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' })
  return <section className="report-hero report-card">
    <div className="score-block">
      <div className={`score-ring ${report.overallScore >= 80 ? 'good' : report.overallScore >= 50 ? 'warning' : 'critical'}`} role="img" aria-label={zh ? `总分 ${report.overallScore}，满分 100` : `Overall score ${report.overallScore} out of 100`}>
        <span className="score-number">{report.overallScore}</span><span className="score-total">/ 100</span>
      </div>
      <div className="report-verdict"><h1>{report.url}</h1><p>{report.verdict}</p><div className="report-meta"><span className="avatar" aria-hidden="true">Y</span>{reportCopy[zh ? 'zh' : 'en'].checkedBy} · {checkedAt} · {zh ? '仅检查公开信息，未提交任何内容' : 'Public information only; nothing submitted'}</div></div>
    </div>
  </section>
}
