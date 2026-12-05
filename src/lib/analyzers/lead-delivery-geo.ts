import type { Analyzer } from '../types'
import { makeSection } from './helpers'

export const analyzeLeadDeliveryGeo: Analyzer = (facts, input) => {
  let score = 10
  const zh = input.locale === 'zh'
  const evidence: string[] = []
  const fixes: string[] = []
  const check = (ok: boolean, points: number, enEvidence: string, enFix: string, zhEvidence: string, zhFix: string) => {
    if (ok) evidence.push(zh ? zhEvidence.replace('{ok}', '已配置') : enEvidence)
    else {
      score -= points
      evidence.push(zh ? zhEvidence.replace('{ok}', '未检测到') : enEvidence)
      fixes.push(zh ? zhFix : enFix)
    }
  }
  check(facts.lookupFailed || facts.hasSpf, 2, facts.lookupFailed ? 'DNS checks timed out; email delivery checks were skipped.' : facts.hasSpf ? 'SPF record found.' : 'No SPF record found.', 'Publish one SPF TXT record for your sending services.', facts.lookupFailed ? 'DNS 查询超时，已跳过邮件投递检查。' : `SPF 记录${facts.hasSpf ? '已配置' : '未检测到'}。`, '为发信服务添加 SPF TXT 记录。')
  check(facts.lookupFailed || facts.spfCount <= 1, 1, facts.spfCount > 1 ? `Multiple SPF records found (${facts.spfCount}); receivers may reject them.` : 'No conflicting SPF records found.', 'Combine sending services into a single SPF record.', facts.lookupFailed ? 'DNS 查询超时，已跳过 SPF 冲突检查。' : facts.spfCount > 1 ? `发现 ${facts.spfCount} 条 SPF 记录，可能发生冲突。` : '未发现冲突的 SPF 记录。', '将所有发信服务合并到一条 SPF 记录中。')
  check(facts.lookupFailed || facts.hasDmarc, 2, facts.lookupFailed ? 'DMARC check was skipped.' : facts.hasDmarc ? 'DMARC record found.' : 'No DMARC record found.', 'Add a DMARC TXT record at _dmarc on your domain.', facts.lookupFailed ? 'DNS 查询超时，已跳过 DMARC 检查。' : `DMARC 记录${facts.hasDmarc ? '已配置' : '未检测到'}。`, '在域名的 _dmarc 子域添加 DMARC TXT 记录。')
  check(facts.blockedAiCrawlers.length === 0, 2, facts.blockedAiCrawlers.length ? `robots.txt blocks: ${facts.blockedAiCrawlers.join(', ')}.` : 'robots.txt does not block the checked AI crawlers.', 'Review robots.txt and allow the AI crawlers you want to discover your business.', facts.blockedAiCrawlers.length ? `robots.txt 屏蔽了：${facts.blockedAiCrawlers.join('、')}。` : 'robots.txt 未屏蔽已检查的 AI 爬虫。', '检查 robots.txt，允许你希望收录业务信息的 AI 爬虫。')
  check(facts.hasJsonLd, 3, facts.hasJsonLd ? `JSON-LD schema found${facts.jsonLdTypes.length ? ` (${facts.jsonLdTypes.join(', ')})` : ''}.` : 'No JSON-LD schema found.', 'Add relevant JSON-LD structured data, such as LocalBusiness or Organization.', `JSON-LD 结构化数据${facts.hasJsonLd ? '已检测到' : '未检测到'}${facts.jsonLdTypes.length ? `（${facts.jsonLdTypes.join('、')}）` : ''}。`, '添加相关 JSON-LD 结构化数据，例如 LocalBusiness 或 Organization。')
  return makeSection({ key: 'lead-delivery-geo', label: zh ? '线索投递与 AI 可见性' : 'Lead Delivery & AI Visibility', maxScore: 10, score, evidence, fixes, whyItMatters: zh ? '邮件身份验证可减少询价邮件丢失；AI 爬虫规则和结构化数据帮助 AI 搜索理解并展示你的业务。' : 'Email authentication helps prevent lost enquiries; crawler access and structured data help AI search understand your business.' })
}
