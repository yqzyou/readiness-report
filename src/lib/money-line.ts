import type { AuditSection } from '@/lib/types'

export type MoneyKey = 'dmarc' | 'nopath' | 'trust' | 'offer' | 'local'

function matchesAny(evidence: string[], patterns: RegExp[]): boolean {
  return evidence.some((line) => patterns.some((pattern) => pattern.test(line)))
}

export function chooseMoneyKey(sections: AuditSection[]): MoneyKey | null {
  const get = (key: string) => sections.find((section) => section.key === key)
  const lead = get('lead-delivery-geo')
  if (lead && matchesAny(lead.evidence, [/no (conflicting )?dmarc|dmarc 记录未检测到/i])) return 'dmarc'
  const conversion = get('conversion-path')
  if (conversion && conversion.score < conversion.maxScore && matchesAny(conversion.evidence, [/no (form|clickable (phone|e-?mail))|没有表单、电话或邮箱|没有可点击的电话或邮箱/i])) return 'nopath'
  const trust = get('trust-signals')
  if (trust && trust.score <= 9) return 'trust'
  const offer = get('offer-clarity')
  if (offer && offer.score <= 11) return 'offer'
  const local = get('local-fit')
  if (local && local.score <= 5) return 'local'
  return null
}
