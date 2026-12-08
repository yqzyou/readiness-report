import type { AuditSection } from '@/lib/types'

export type MoneyKey = 'dmarc' | 'nopath' | 'trust' | 'offer' | 'local'

function matchesAny(evidence: string[], patterns: RegExp[]): boolean {
  return evidence.some((line) => patterns.some((pattern) => pattern.test(line)))
}

export function chooseMoneyKey(sections: AuditSection[]): MoneyKey | null {
  const get = (key: string) => sections.find((section) => section.key === key)
  const lead = get('lead-delivery-geo')
  const conversion = get('conversion-path')
  const trust = get('trust-signals')
  const offer = get('offer-clarity')
  const local = get('local-fit')
  const candidates: { key: MoneyKey; lost: number; order: number }[] = []
  if (lead && matchesAny(lead.evidence, [/no (conflicting )?dmarc|dmarc 记录未检测到/i])) candidates.push({ key: 'dmarc', lost: lead.maxScore - lead.score, order: 0 })
  if (conversion && conversion.score < conversion.maxScore && matchesAny(conversion.evidence, [/no (form|clickable (phone|e-?mail))|没有表单、电话或邮箱|没有可点击的电话或邮箱/i])) candidates.push({ key: 'nopath', lost: conversion.maxScore - conversion.score, order: 1 })
  if (trust && trust.score <= 9) candidates.push({ key: 'trust', lost: trust.maxScore - trust.score, order: 2 })
  if (offer && offer.score <= 11) candidates.push({ key: 'offer', lost: offer.maxScore - offer.score, order: 3 })
  if (local && local.score <= 5) candidates.push({ key: 'local', lost: local.maxScore - local.score, order: 4 })
  return candidates.sort((a, b) => b.lost - a.lost || a.order - b.order)[0]?.key ?? null
}
