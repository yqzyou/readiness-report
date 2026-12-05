import { describe, expect, it } from 'vitest'
import { findBlockedAiCrawlers, parseDnsFacts, stripWwwPrefix } from '@/lib/supplemental-facts'

describe('stripWwwPrefix', () => {
  it('strips www. subdomain while preserving bare and multi-label apex domains', () => {
    expect(stripWwwPrefix('www.shopify.com')).toBe('shopify.com')
    expect(stripWwwPrefix('WWW.Example.co.uk')).toBe('Example.co.uk')
    expect(stripWwwPrefix('shopify.com')).toBe('shopify.com')
    expect(stripWwwPrefix('www.com')).toBe('www.com')
  })
})

describe('findBlockedAiCrawlers', () => {
  it('matches explicit disallow rules for named bots and wildcard groups', () => {
    expect(findBlockedAiCrawlers('User-agent: GPTBot\nDisallow: /\n\nUser-agent: *\nDisallow: /private')).toEqual(['GPTBot'])
    expect(findBlockedAiCrawlers('User-agent: *\nDisallow: /')).toEqual(['GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'])
  })
  it('does not treat a blank disallow or a subpath as a full block', () => {
    expect(findBlockedAiCrawlers('User-agent: ClaudeBot\nDisallow: /private')).toEqual([])
    expect(findBlockedAiCrawlers('User-agent: GPTBot\nDisallow:')).toEqual([])
  })
})

describe('parseDnsFacts', () => {
  it('detects MX, counts distinct SPF TXT records, and matches DMARC version', () => {
    expect(parseDnsFacts([{ exchange: 'mx.example.com' }], [['v=spf1 include:a.test ~all'], ['v=spf1 include:b.test -all'], ['google-site-verification=abc']], [['v=DMARC1; p=none']])).toEqual({ hasMx: true, spfCount: 2, hasSpf: true, hasDmarc: true })
  })
  it('does not count unrelated TXT records as SPF or DMARC', () => {
    expect(parseDnsFacts([], [['v=spf10 irrelevant']], [['p=none']])).toEqual({ hasMx: false, spfCount: 0, hasSpf: false, hasDmarc: false })
  })
})
