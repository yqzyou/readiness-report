import type { ReportData } from './types'

export function renderMarkdown(report: ReportData): string {
  const zh = report.locale === 'zh'
  const lines: string[] = []

  lines.push(zh ? '# 网站准备度报告' : '# Website Readiness Report', '')
  lines.push(`**${zh ? '网址' : 'URL'}:** ${report.url}`, '')
  lines.push(`**${zh ? '检查时间' : 'Checked'}:** ${report.createdAt}`, '')
  lines.push(`**${zh ? '总分' : 'Overall score'}:** ${report.overallScore} / 100`, '')
  lines.push(`**${zh ? '结论' : 'Verdict'}:** ${report.verdict}`, '')

  if (report.topRisks.length > 0) {
    lines.push(zh ? '## 主要风险' : '## Top risks', '')
    report.topRisks.forEach((risk, i) => lines.push(`${i + 1}. ${risk}`))
    lines.push('')
  }

  lines.push(zh ? '## 评分详情' : '## Scorecard', '')
  for (const section of report.sections) {
    lines.push(`### ${section.label} — ${section.score}/${section.maxScore} (${section.status})`, '')
    lines.push(section.whyItMatters, '')
    if (section.evidence.length > 0) {
      lines.push(zh ? '**检查结果：**' : '**What we found:**')
      section.evidence.forEach((e) => lines.push(`- ${e}`))
      lines.push('')
    }
    if (section.fixes.length > 0) {
      lines.push(zh ? '**改进建议：**' : '**Fixes:**')
      section.fixes.forEach((f) => lines.push(`- ${f}`))
      lines.push('')
    }
  }

  lines.push(zh ? '## 7 天行动计划' : '## 7-day plan', '')
  report.sevenDayPlan.forEach((step, i) => {
    lines.push(`**${zh ? `第 ${i + 1} 天` : `Day ${i + 1}`}:** ${step}`, '')
  })

  return lines.join('\n')
}
