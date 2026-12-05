import { describe, expect, it } from 'vitest'
import { analyzeLeadDeliveryGeo } from '@/lib/analyzers/lead-delivery-geo'
import { BASE_INPUT, makeFacts } from '@/lib/testing/make-facts'
import { buildReport } from '@/lib/build-report'

describe('lead delivery and GEO analyzer', () => {
  it('deducts for missing SPF, multiple SPF, DMARC, blocked crawlers, and schema', () => {
    const section = analyzeLeadDeliveryGeo(makeFacts({ hasSpf: false, spfCount: 2, hasDmarc: false, blockedAiCrawlers: ['GPTBot'], hasJsonLd: false }), BASE_INPUT, [])
    expect(section.score).toBe(0)
    expect(section.maxScore).toBe(10)
    expect(section.fixes).toHaveLength(5)
  })
  it('does not penalize DNS checks when lookups fail safely', () => {
    const section = analyzeLeadDeliveryGeo(makeFacts({ lookupFailed: true }), BASE_INPUT, [])
    expect(section.score).toBe(10)
  })
  it('localizes labels, evidence, and fixes in Simplified Chinese', () => {
    const section = analyzeLeadDeliveryGeo(makeFacts({ hasSpf: false, spfCount: 0, hasDmarc: false, hasJsonLd: false }), { ...BASE_INPUT, locale: 'zh' }, [])
    expect(section.label).toContain('可见性')
    expect(section.evidence.join('')).toMatch(/[\u4e00-\u9fff]/)
    expect(section.fixes.join('')).toMatch(/[\u4e00-\u9fff]/)
    const cleanZh = analyzeLeadDeliveryGeo(makeFacts({ hasSpf: true, spfCount: 1, hasDmarc: true }), { ...BASE_INPUT, locale: 'zh' }, [])
    expect(cleanZh.evidence).toContain('未发现冲突的 SPF 记录。')
    expect(cleanZh.evidence.join('')).not.toContain('可能发生冲突')
  })
  it('keeps the overall score capped at 100 and localizes verdict and plan for zh', () => {
    const report = buildReport({ ...BASE_INPUT, locale: 'zh' }, makeFacts(), 'https://example.com/')
    expect(report.overallScore).toBeLessThanOrEqual(100)
    expect(report.locale).toBe('zh')
    expect(report.verdict).toMatch(/[\u4e00-\u9fff]/)
    expect(report.sevenDayPlan.join('')).toMatch(/[\u4e00-\u9fff]/)
  })
})
