'use client'

import { useState } from 'react'
import { track } from '@vercel/analytics'

export default function ReportActions({
  markdown,
  id,
  locale = 'en',
  referrer,
}: {
  markdown: string
  id: string
  locale?: 'en' | 'zh'
  referrer?: string
}) {
  const zh = locale === 'zh'
  const [copied, setCopied] = useState(false)
  const [linkCopied, setLinkCopied] = useState(false)

  async function copyMarkdown() {
    track('report_copy_diagnosis', { ref: referrer ?? '' })
    try {
      await navigator.clipboard.writeText(markdown)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  async function share() {
    track('report_share', { ref: referrer ?? '' })
    const url = window.location.href
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: document.title, url })
      } catch {
        // user dismissed the native share sheet
      }
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setLinkCopied(true)
      setTimeout(() => setLinkCopied(false), 2000)
    } catch {
      setLinkCopied(false)
    }
  }

  function download() {
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `readiness-report-${id}.md`
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="report-actions">
      <button type="button" onClick={copyMarkdown}>
        {copied ? (zh ? '已复制！' : 'Copied!') : (zh ? '复制 Markdown' : 'Copy Markdown')}
      </button>
      <button type="button" onClick={download} className="secondary">
        {zh ? '下载报告' : 'Download report'}
      </button>
      <button type="button" onClick={share} className="secondary">
        {linkCopied ? (zh ? '链接已复制！' : 'Link copied!') : (zh ? '分享' : 'Share')}
      </button>
    </div>
  )
}
