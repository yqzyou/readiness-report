import { reportCopy } from '@/lib/report-copy'

export default function HonestFaq({ locale }: { locale: 'en' | 'zh' }) {
  const copy = reportCopy[locale]
  return <section className="faq-section report-card" aria-labelledby="faq-title"><h2 id="faq-title">{copy.faqTitle}</h2>{copy.faq.map(([question, answer], index) => <details key={question} open={index === 0}><summary>{question}</summary><p>{answer}</p></details>)}</section>
}
