import { promises as dns } from 'node:dns'
import { assertPublicUrl, assertResolvesToPublic } from './fetch-page'
import type { SiteFacts } from './types'

const CRAWLERS = ['GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended'] as const

export function stripWwwPrefix(hostname: string): string {
  const clean = hostname.replace(/^\[|\]$/g, '')
  const stripped = clean.replace(/^www\./i, '')
  return stripped !== clean && stripped.includes('.') ? stripped : clean
}

export function findBlockedAiCrawlers(robots: string): string[] {
  const blocked = new Set<string>()
  let agents: string[] = []
  let hasRule = false
  for (const raw of robots.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim()
    const match = /^(user-agent|disallow)\s*:\s*(.*)$/i.exec(line)
    if (!match) continue
    if (match[1].toLowerCase() === 'user-agent') {
      if (hasRule) { agents = []; hasRule = false }
      agents.push(match[2].trim().toLowerCase())
    } else {
      hasRule = true
      if (match[2].trim() !== '/') continue
      for (const crawler of CRAWLERS) {
        if (agents.some((agent) => agent === '*' || crawler.toLowerCase().includes(agent))) blocked.add(crawler)
      }
    }
  }
  return [...blocked]
}

export function parseDnsFacts(
  mx: unknown[],
  txt: string[][],
  dmarc: string[][],
): Pick<SiteFacts, 'hasMx' | 'spfCount' | 'hasSpf' | 'hasDmarc'> {
  const records = txt.map((chunks) => chunks.join(''))
  const spfCount = records.filter((record) => /^v=spf1(?:\s|$)/i.test(record.trim())).length
  return {
    hasMx: mx.length > 0,
    spfCount,
    hasSpf: spfCount > 0,
    hasDmarc: dmarc.some((chunks) => /^v=dmarc1(?:[;\s]|$)/i.test(chunks.join('').trim())),
  }
}

async function resolveDomainEmailRecords(host: string) {
  const [mx, txt, dmarc] = await Promise.all([
    dns.resolveMx(host).catch(() => []),
    dns.resolveTxt(host).catch(() => []),
    dns.resolveTxt(`_dmarc.${host}`).catch(() => []),
  ])
  return parseDnsFacts(mx, txt, dmarc)
}

export async function collectSupplementalFacts(facts: SiteFacts, pageUrl: string): Promise<SiteFacts> {
  const fallback = { ...facts, lookupFailed: true }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 1_700)
  const lookup = async (): Promise<Partial<SiteFacts>> => {
    const url = new URL(pageUrl)
    assertPublicUrl(url)
    const host = url.hostname.replace(/^\[|\]$/g, '')
    await assertResolvesToPublic(host)
    const apex = stripWwwPrefix(host)
    const [primaryDns, apexDns] = await Promise.all([
      resolveDomainEmailRecords(host),
      apex !== host ? resolveDomainEmailRecords(apex) : Promise.resolve(null),
    ])
    const dnsFacts = apexDns
      ? {
          hasMx: primaryDns.hasMx || apexDns.hasMx,
          spfCount: primaryDns.hasSpf ? primaryDns.spfCount : apexDns.spfCount,
          hasSpf: primaryDns.hasSpf || apexDns.hasSpf,
          hasDmarc: primaryDns.hasDmarc || apexDns.hasDmarc,
        }
      : primaryDns
    let blockedAiCrawlers: string[] = []
    try {
      const robotsUrl = new URL('/robots.txt', url.origin)
      const response = await fetch(robotsUrl, { redirect: 'manual', signal: controller.signal, headers: { 'user-agent': 'ReadinessReportBot/0.1' } })
      if (response.ok) blockedAiCrawlers = findBlockedAiCrawlers(await response.text())
    } catch { /* robots is optional and must never fail the audit */ }
    return {
      ...dnsFacts,
      blockedAiCrawlers,
      lookupFailed: false,
    }
  }
  try {
    const result = await Promise.race([lookup(), new Promise<never>((_, reject) => setTimeout(() => reject(new Error('supplemental lookup timeout')), 1_800))])
    return { ...facts, ...result }
  } catch {
    return fallback
  } finally {
    clearTimeout(timer)
  }
}
