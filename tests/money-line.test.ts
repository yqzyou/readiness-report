import { describe, expect, it } from 'vitest'
import { chooseMoneyKey } from '@/lib/money-line'
import type { AuditSection } from '@/lib/types'

function section(key: string, score: number, maxScore: number, evidence: string[] = []): AuditSection {
  return { key, label: key, score, maxScore, status: 'good', evidence, whyItMatters: '', fixes: [] }
}

describe('chooseMoneyKey', () => {
  it('selects the largest eligible deduction even when DMARC also matches', () => {
    expect(chooseMoneyKey([
      section('lead-delivery-geo', 8, 10, ['No DMARC record found.']),
      section('trust-signals', 9, 15),
    ])).toBe('trust')
  })

  it('selects DMARC when its eligible deduction is the largest', () => {
    expect(chooseMoneyKey([
      section('lead-delivery-geo', 3, 10, ['No DMARC record found.']),
      section('trust-signals', 9, 15),
    ])).toBe('dmarc')
  })

  it('selects dmarc for Chinese evidence', () => {
    expect(chooseMoneyKey([section('lead-delivery-geo', 8, 10, ['DMARC 记录未检测到。'])])).toBe('dmarc')
  })

  it('selects trust when its score is 9 and there is no dmarc evidence', () => {
    expect(chooseMoneyKey([section('trust-signals', 9, 15)])).toBe('trust')
  })

  it.each([
    'No form, phone number, or email found.',
    'No clickable phone number or email found.',
  ])('selects nopath for English evidence: %s', (evidence) => {
    expect(chooseMoneyKey([section('conversion-path', 12, 20, [evidence])])).toBe('nopath')
  })

  it('returns null when every section has a full score', () => {
    expect(chooseMoneyKey([
      section('lead-delivery-geo', 10, 10),
      section('conversion-path', 20, 20),
      section('trust-signals', 15, 15),
      section('offer-clarity', 15, 15),
      section('local-fit', 10, 10),
    ])).toBeNull()
  })
})
