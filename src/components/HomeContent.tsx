'use client'

import Link from 'next/link'
import { useState } from 'react'
import AuditForm from '@/components/AuditForm'

export default function HomeContent({
  checkedCount,
  sampleReportId,
}: {
  checkedCount: number | null
  sampleReportId: string
}) {
  const [locale, setLocale] = useState<'en' | 'zh'>('en')
  const zh = locale === 'zh'

  return (
    <main className="home">
      <section className="hero">
        <p className="kicker">{zh ? '独立站与 AI 建站体检' : 'For AI-built websites'}</p>
        <h1>
          {zh
            ? '你的网站真的准备好接客户了吗？'
            : 'Is your AI-built website actually ready to get customers?'}
        </h1>
        <p className="lede">
          {zh
            ? '输入网址，30 秒生成体检报告：排查表单是否悄悄丢询盘、邮件基建与 AI 搜索可见性、以及投放广告前必须修掉的问题。'
            : 'You built it with AI, Wix, or a template. Now find out — before you spend on ads — whether it can rank, convert, and win trust. A plain-English readiness report in seconds.'}
        </p>
      </section>

      <AuditForm locale={locale} onLocaleChange={setLocale} />

      <p className="proof">
        {checkedCount !== null && checkedCount > 0 && (
          <>
            <strong>{checkedCount}</strong> {zh ? '个网站已完成检查 · ' : 'sites checked so far · '}
          </>
        )}
        <Link href={`/report/${sampleReportId}`}>{zh ? '查看示例报告 →' : 'See a sample report →'}</Link>
      </p>

      <section className="how" aria-labelledby="what-we-check">
        <h2 id="what-we-check">{zh ? '我们会检查什么' : 'What we check'}</h2>
        <ul>
          <li>
            <strong>{zh ? '抓取与 SEO 基础' : 'Crawlability'}</strong> — {zh ? 'Google 和 AI 助手能否正常读取你的页面？' : 'can Google and AI assistants even read it?'}
          </li>
          <li>
            <strong>{zh ? '服务说明清晰度' : 'Offer clarity'}</strong> — {zh ? '首屏是否说清你做什么、服务谁、在哪里？' : 'does the first screen say what you do, for whom, where?'}
          </li>
          <li>
            <strong>{zh ? '转化路径' : 'Conversion path'}</strong> — {zh ? '是否有清晰可点的表单、电话或询盘入口？' : 'is there one clear next step for your goal?'}
          </li>
          <li>
            <strong>{zh ? '信任信号' : 'Trust signals'}</strong> — {zh ? '是否有客户评价、真实地址或实景证明？' : 'reviews, address, real photos?'}
          </li>
          <li>
            <strong>{zh ? '本地与市场匹配' : 'Local fit'}</strong> — {zh ? '内容是否贴合目标市场，而不是空洞套话？' : 'does it read like a local business?'}
          </li>
          <li>
            <strong>{zh ? 'AI 模板内容风险' : 'AI template risk'}</strong> — {zh ? '是否充斥千篇一律的 AI 套词？' : "does it sound like everyone else's AI site?"}
          </li>
          <li>
            <strong>{zh ? '线索投递与 AI 可见性' : 'Lead delivery & AI visibility'}</strong> — {zh ? 'SPF/DMARC 邮件发信是否冲突、AI 爬虫是否被屏蔽、是否有结构化数据？' : 'are SPF/DMARC configured, AI crawlers allowed, and JSON-LD present?'}
          </li>
          <li>
            <strong>{zh ? '广告投放准备度' : 'Ad readiness'}</strong> — {zh ? '现在把付费流量导进来是否安全？' : 'safe to point paid traffic at it?'}
          </li>
        </ul>
      </section>
    </main>
  )
}
