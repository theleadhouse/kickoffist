export const dynamic = 'force-static'

import { NextResponse } from 'next/server'
import { getLiveEPLMatches, getTodayEPLMatches } from '@/lib/football'

export async function GET() {
  const [live, today] = await Promise.allSettled([
    getLiveEPLMatches(),
    getTodayEPLMatches(),
  ])

  const liveMatches = live.status === 'fulfilled' ? live.value : []
  const todayMatches = today.status === 'fulfilled' ? today.value : []

  return NextResponse.json({
    live: liveMatches,
    today: todayMatches,
    hasLive: liveMatches.length > 0,
    timestamp: new Date().toISOString()
  }, {
    headers: {
      'Cache-Control': 'public, max-age=60, stale-while-revalidate=30'
    }
  })
}
