export const dynamic = 'force-static'

import { NextResponse } from 'next/server'
import { getEPLStandings, getTodayEPLMatches } from '@/lib/football'
import { testRacingAPI } from '@/lib/racing'

export async function GET() {
  const results: Record<string, any> = {}

  // Test football-data.org
  try {
    const standings = await getEPLStandings()
    results.footballData = {
      ok: standings.length > 0,
      message: `OK — ${standings.length} teams in EPL table`,
      topTeam: standings[0]?.team.name,
      topPoints: standings[0]?.points
    }
  } catch (err: any) {
    results.footballData = { ok: false, message: err.message }
  }

  // Test today's EPL matches
  try {
    const matches = await getTodayEPLMatches()
    results.todayMatches = {
      ok: true,
      message: `OK — ${matches.length} matches today/this week`,
      sample: matches[0] ? `${matches[0].homeTeam.name} vs ${matches[0].awayTeam.name} at ${matches[0].ist.time}` : 'none'
    }
  } catch (err: any) {
    results.todayMatches = { ok: false, message: err.message }
  }

  // Test horse racing API
  const racingResult = await testRacingAPI()
  results.horseRacing = racingResult

  // Check env vars present (don't expose values)
  results.envVars = {
    FOOTBALLDATA_KEY: !!process.env.FOOTBALLDATA_KEY,
    APIFOOTBALL_KEY: !!process.env.APIFOOTBALL_KEY,
    HORSERACING_KEY: !!process.env.HORSERACING_KEY,
    SUPABASE_URL: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
    SUPABASE_ANON: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  }

  const allOk = results.footballData?.ok && results.horseRacing?.ok

  return NextResponse.json({
    status: allOk ? 'all systems go' : 'some issues',
    timestamp: new Date().toISOString(),
    results
  }, {
    status: allOk ? 200 : 207,
    headers: {
      'Cache-Control': 'no-store'
    }
  })
}
