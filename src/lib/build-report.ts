import { runAnalyzers } from './analyzers'
import { renderMarkdown } from './render-markdown'
import type { AuditInput, AuditReport, AuditSection, SiteFacts } from './types'

type PlanSlot = { keys: string[]; fallback: string }

const PLAN_SLOTS: PlanSlot[] = [
  { keys: ['conversion-path'], fallback: 'Add one clear call-to-action above the fold.' },
  { keys: ['offer-clarity'], fallback: 'State exactly what you offer, for whom, and where.' },
  { keys: ['trust-signals'], fallback: 'Add testimonials, your address, and real photos.' },
  { keys: ['crawlability'], fallback: 'Fix the page title, meta description, and H1.' },
  { keys: ['local-fit'], fallback: 'Tell visitors who you serve and where your offer works.' },
  { keys: ['ai-template-risk'], fallback: 'Replace generic AI copy with specifics and numbers.' },
  { keys: ['ad-readiness'], fallback: 'Re-run this check before spending money on ads.' },
]

function firstFix(sections: AuditSection[], keys: string[], fallback: string): string {
  for (const key of keys) {
    const section = sections.find((s) => s.key === key)
    if (section && section.status !== 'good' && section.fixes.length > 0) {
      return section.fixes[0]
    }
  }
  return fallback
}

function buildVerdict(score: number, locale: 'en' | 'zh' = 'en'): string {
  if (locale === 'zh') {
    if (score >= 80) return '已具备上线基础，可以开始获取客户。'
    if (score >= 50) return '网站可用，建议先修复基础问题再投放广告。'
    return '暂不适合投放，先修复基础问题以免浪费广告预算。'
  }
  if (score >= 80) return 'Ready to launch — a solid foundation for getting customers.'
  if (score >= 50) return 'Usable, but fix the basics before spending on ads.'
  return 'Not ready — a high risk of wasting ad spend. Fix the basics first.'
}

const ZH_LABELS: Record<string, string> = {
  'Crawlability & SEO Basics': '抓取与 SEO 基础', 'Offer Clarity': '服务说明清晰度',
  'Conversion Path': '转化路径', 'Trust Signals': '信任信号', 'Local Fit': '本地匹配度',
  'AI Template Risk': 'AI 模板内容风险', 'Ad Readiness': '广告投放准备度',
}

function localizeSection(section: AuditSection, input: AuditInput): void {
  const label = ZH_LABELS[section.label]
  if (!label) return
  section.label = label
  const score = `${section.score}/${section.maxScore}`
  const content: Record<string, { why: string; evidence: string; fix: string }> = {
    crawlability: { why: '搜索引擎和 AI 助手会读取页面标题、描述、正文和索引设置来理解你的业务。', evidence: `页面搜索基础检查得分 ${score}。`, fix: '完善页面标题、描述、主标题和正文，并确认页面允许搜索引擎收录。' },
    'offer-clarity': { why: '访客需要快速看懂你提供什么服务、服务对象是谁，以及下一步该做什么。', evidence: `服务说明清晰度得分 ${score}；请核对页面首屏是否清楚描述你的业务。`, fix: `在首屏说明你提供的${input.businessType}服务、目标客户和服务地区。` },
    'conversion-path': { why: '只有访客能顺利采取行动，网站流量才能转化为真实线索。', evidence: `转化路径得分 ${score}；检查页面上的表单和直接联系方式是否可用。`, fix: '提交测试表单确认邮件能送达，并添加电话、邮件或 WhatsApp 作为备用联系渠道。' },
    'trust-signals': { why: '真实评价、资质、团队照片和联系方式能帮助访客放心联系你。', evidence: `信任信号得分 ${score}。`, fix: '补充真实客户评价、业务资质、团队照片和清晰的联系方式。' },
    'local-fit': { why: '明确的服务地区或目标受众能帮助访客判断你的服务是否适合自己。', evidence: `地区与受众匹配得分 ${score}。`, fix: `在标题和正文中明确说明你服务的地区或目标客户（${input.targetMarket}）。` },
    'ai-template-risk': { why: '具体的业务细节和真实数据能让页面更可信，也更容易与通用模板内容区分。', evidence: `内容具体度检查得分 ${score}。`, fix: '用真实案例、服务细节和业务数据替换笼统的宣传语。' },
    'ad-readiness': { why: '广告会放大页面现有的优点和问题；先确保落地页能承接流量。', evidence: `广告承接能力得分 ${score}。`, fix: '先修复页面中最影响转化的问题，再逐步增加广告预算。' },
  }
  const translated = content[section.key]
  if (!translated) return
  section.whyItMatters = translated.why
  section.evidence = [translated.evidence]
  if (section.fixes.length > 0) section.fixes = [translated.fix]
}

export function buildReport(
  input: AuditInput,
  facts: SiteFacts,
  finalUrl: string,
): AuditReport {
  const locale = input.locale ?? 'en'
  const sections = runAnalyzers(facts, input)
  if (locale === 'zh') {
    for (const section of sections) localizeSection(section, input)
  }
  const overallScore = sections.reduce((sum, s) => sum + s.score, 0)

  const topRisks = sections
    .filter((s) => s.status !== 'good' && s.fixes.length > 0)
    .sort((a, b) => a.score / a.maxScore - b.score / b.maxScore)
    .slice(0, 5)
    .map((s) => `${s.label}: ${s.fixes[0]}`)

  const sevenDayPlan = locale === 'zh'
    ? [
        '完善网站表单，并添加电话、邮件或 WhatsApp 等直接联系备用方式。',
        '在首屏清楚说明服务内容、目标客户和服务地区。',
        '添加真实客户评价、资质信息和团队照片。',
        '补齐页面标题、描述和主标题，并添加结构化数据。',
        '明确说明服务覆盖的城市、地区或线上范围。',
        '用具体服务细节、数字和案例替换笼统描述。',
        '完成修改后重新检查，再决定是否增加广告预算。',
      ]
    : PLAN_SLOTS.map((slot) => firstFix(sections, slot.keys, slot.fallback))

  const base = {
    id: crypto.randomUUID(),
    url: finalUrl,
    createdAt: new Date().toISOString(),
    overallScore,
    verdict: buildVerdict(overallScore, locale),
    sections,
    topRisks,
    sevenDayPlan,
    locale,
  }

  return { ...base, markdown: renderMarkdown(base) }
}
