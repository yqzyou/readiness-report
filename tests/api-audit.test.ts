import { beforeEach, describe, expect, it, vi } from 'vitest'
import { POST } from '@/app/api/audit/route'
import { fetchPage, FetchPageError } from '@/lib/fetch-page'
import { saveReport } from '@/lib/storage'
import { checkRateLimit } from '@/lib/rate-limit'
vi.mock('@/lib/supplemental-facts', () => ({ collectSupplementalFacts: vi.fn(async (facts) => facts) }))

vi.mock('@/lib/fetch-page', () => ({
  fetchPage: vi.fn(),
  FetchPageError: class FetchPageError extends Error {
    constructor(
      public kind: string,
      message: string,
    ) {
      super(message)
    }
  },
}))

vi.mock('@/lib/storage', () => ({
  saveReport: vi.fn(),
}))

vi.mock('@/lib/rate-limit', () => ({
  checkRateLimit: vi.fn(),
}))

const mockedFetchPage = vi.mocked(fetchPage)
const mockedSaveReport = vi.mocked(saveReport)
const mockedCheckRateLimit = vi.mocked(checkRateLimit)

function request(body: unknown): Request {
  return new Request('http://localhost/api/audit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
}

const VALID_BODY = {
  url: 'example.com',
  businessType: 'plumbing',
  targetMarket: 'Boston',
  goal: 'calls',
}

beforeEach(() => {
  mockedFetchPage.mockReset()
  mockedSaveReport.mockReset()
  mockedCheckRateLimit.mockReturnValue({ allowed: true, retryAfterSec: 0 })
})

describe('POST /api/audit', () => {
  it('runs the pipeline and returns the report id', async () => {
    mockedFetchPage.mockResolvedValue({
      url: 'https://example.com/',
      html: '<html><head><title>Example Plumbing Services in Boston | Trusted Local Pros</title></head><body><header><h1>Plumbing</h1></header></body></html>',
      statusCode: 200,
    })
    const res = await POST(request(VALID_BODY))
    expect(res.status).toBe(200)
    const json = await res.json()
    expect(json.success).toBe(true)
    expect(json.data.id).toMatch(/^[0-9a-f-]{36}$/)
    expect(mockedSaveReport).toHaveBeenCalledOnce()
  })

  it('rejects an invalid body with 400', async () => {
    const res = await POST(request({ url: 'x', goal: 'nope' }))
    expect(res.status).toBe(400)
    const json = await res.json()
    expect(json.success).toBe(false)
    expect(json.error).toBeTruthy()
  })

  it('rejects malformed JSON with 400', async () => {
    const res = await POST(request('{not json'))
    expect(res.status).toBe(400)
  })

  it('rejects unsupported locales with 400', async () => {
    const res = await POST(request({ ...VALID_BODY, locale: 'fr' }))
    expect(res.status).toBe(400)
  })

  it('defaults locale to English when omitted', async () => {
    mockedFetchPage.mockResolvedValue({ url: 'https://example.com/', html: '<html><body></body></html>', statusCode: 200 })
    await POST(request(VALID_BODY))
    expect(mockedSaveReport).toHaveBeenCalledWith(expect.objectContaining({ locale: 'en' }))
  })

  it('maps fetch errors to 4xx/422 with friendly messages', async () => {
    mockedFetchPage.mockRejectedValueOnce(
      new FetchPageError('dns', 'Could not reach that website.'),
    )
    const res = await POST(request(VALID_BODY))
    expect(res.status).toBe(422)
    const json = await res.json()
    expect(json.error).toMatch(/reach/i)
  })

  it('rejects SSRF targets with 400', async () => {
    mockedFetchPage.mockRejectedValueOnce(
      new FetchPageError('ssrf', 'That address is not allowed.'),
    )
    const res = await POST(request({ ...VALID_BODY, url: 'http://localhost' }))
    expect(res.status).toBe(400)
  })

  it('returns a generic 500 on unexpected errors', async () => {
    mockedFetchPage.mockRejectedValueOnce(new Error('boom'))
    const res = await POST(request(VALID_BODY))
    expect(res.status).toBe(500)
    const json = await res.json()
    expect(json.error).not.toMatch(/boom/)
  })

  it('returns 429 with Retry-After when the rate limit is hit', async () => {
    mockedCheckRateLimit.mockReturnValueOnce({ allowed: false, retryAfterSec: 42 })
    const res = await POST(request(VALID_BODY))
    expect(res.status).toBe(429)
    expect(res.headers.get('retry-after')).toBe('42')
    const json = await res.json()
    expect(json.success).toBe(false)
    expect(json.error).toMatch(/quickly/i)
    expect(mockedFetchPage).not.toHaveBeenCalled()
  })
})
