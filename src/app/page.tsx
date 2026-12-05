import HomeContent from '@/components/HomeContent'
import { countReports } from '@/lib/storage'

// Example.com report generated on 2026-10-10; lives in Postgres on Vercel.
const SAMPLE_REPORT_ID = 'b8dbd0c3-5054-43a1-bd97-61b350824d53'

// ISR: the counter refreshes every 5 minutes; the page itself stays static.
export const revalidate = 300

export default async function HomePage() {
  const checkedCount = await countReports()
  return <HomeContent checkedCount={checkedCount} sampleReportId={SAMPLE_REPORT_ID} />
}
