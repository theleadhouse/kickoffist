import { getTodayEPLMatches, getRecentEPLResults, getUpcomingEPLFixtures, getEPLStandings } from '@/lib/football'
import { getYesterdayRaces } from '@/lib/racing'
import MatchCard from '@/components/MatchCard'
import StandingsMini from '@/components/StandingsMini'
import RacingMini from '@/components/RacingMini'
import LiveTicker from '@/components/LiveTicker'
import Link from 'next/link'

export const revalidate = 300 // Revalidate every 5 minutes

export default async function HomePage() {
  // Fetch all data in parallel
  const [todayMatches, recentResults, upcomingFixtures, standings, raceDays] = await Promise.allSettled([
    getTodayEPLMatches(),
    getRecentEPLResults(6),
    getUpcomingEPLFixtures(6),
    getEPLStandings(),
    getYesterdayRaces()
  ])

  const today = todayMatches.status === 'fulfilled' ? todayMatches.value : []
  const recent = recentResults.status === 'fulfilled' ? recentResults.value : []
  const upcoming = upcomingFixtures.status === 'fulfilled' ? upcomingFixtures.value : []
  const table = standings.status === 'fulfilled' ? standings.value : []
  const racing = raceDays.status === 'fulfilled' ? raceDays.value : []

  const liveMatches = today.filter(m => m.status === 'IN_PLAY' || m.status === 'PAUSED')
  const hasLive = liveMatches.length > 0

  return (
    <div className="max-w-6xl mx-auto">
      {/* Live ticker - only shows if live matches */}
      {hasLive && <LiveTicker matches={liveMatches} />}

      {/* Hero section */}
      <div className="px-4 pt-5 pb-3">
        <div className="flex items-baseline justify-between mb-4">
          <div>
            <h1 className="font-black text-3xl uppercase tracking-tight leading-none">
              {hasLive ? (
                <><span className="live-dot mr-2" />Live Now</>
              ) : 'Premier League'}
            </h1>
            <p className="text-[#64748B] text-xs mt-1">
              All times in Indian Standard Time (IST)
            </p>
          </div>
          <Link href="/epl" className="text-[#FF6B00] text-sm font-bold uppercase tracking-wide hover:text-[#FF8C33]">
            Full EPL →
          </Link>
        </div>

        {/* Today's matches or recent results */}
        {today.length > 0 ? (
          <div className="space-y-2">
            <p className="text-xs text-[#64748B] uppercase tracking-wider mb-3">
              {hasLive ? "Live Matches" : "Today's Matches"}
            </p>
            {today.map(match => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-[#64748B] uppercase tracking-wider mb-3">Recent Results</p>
            {recent.slice(0, 4).map(match => (
              <MatchCard key={match.id} match={match} />
            ))}
          </div>
        )}
      </div>

      {/* Two column layout on desktop */}
      <div className="px-4 pb-6 grid md:grid-cols-3 gap-6 mt-4">
        {/* Left: Upcoming fixtures */}
        <div className="md:col-span-2 space-y-6">
          {upcoming.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-extrabold text-lg uppercase tracking-wide text-[#FF6B00]">
                  Upcoming Fixtures
                </h2>
                <Link href="/fixtures" className="text-xs text-[#64748B] hover:text-white">
                  See all →
                </Link>
              </div>
              <div className="space-y-2">
                {upcoming.map(match => (
                  <MatchCard key={match.id} match={match} compact />
                ))}
              </div>
            </section>
          )}

          {/* Racing section */}
          {racing.length > 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h2 className="font-extrabold text-lg uppercase tracking-wide text-[#FF6B00]">
                    🏇 Indian Racing
                  </h2>
                  <span className="text-[10px] text-[#64748B] border border-[#1E3A5F] rounded px-2 py-0.5">
                    Yesterday
                  </span>
                </div>
                <Link href="/racing" className="text-xs text-[#64748B] hover:text-white">
                  Race cards →
                </Link>
              </div>
              <RacingMini raceDays={racing} />
            </section>
          )}

          {racing.length === 0 && (
            <section>
              <div className="flex items-center justify-between mb-3">
                <h2 className="font-extrabold text-lg uppercase tracking-wide text-[#FF6B00]">
                  🏇 Indian Racing
                </h2>
              </div>
              <div className="bg-[#122236] rounded-lg border border-[#1E3A5F] p-6 text-center">
                <p className="text-[#64748B] text-sm">
                  No racing data available. Indian race meetings typically run on weekends.
                </p>
                <Link href="/racing" className="inline-block mt-3 text-[#FF6B00] text-sm font-bold uppercase hover:text-[#FF8C33]">
                  View Race Section →
                </Link>
              </div>
            </section>
          )}
        </div>

        {/* Right: Standings mini table */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-extrabold text-lg uppercase tracking-wide text-[#FF6B00]">
              EPL Table
            </h2>
            <Link href="/standings" className="text-xs text-[#64748B] hover:text-white">
              Full table →
            </Link>
          </div>
          {table.length > 0 ? (
            <StandingsMini standings={table.slice(0, 10)} />
          ) : (
            <div className="bg-[#122236] rounded-lg border border-[#1E3A5F] p-4 text-center">
              <p className="text-[#64748B] text-sm">Standings unavailable</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
