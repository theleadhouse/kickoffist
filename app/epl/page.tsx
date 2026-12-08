import { getRecentEPLResults, getUpcomingEPLFixtures, getTodayEPLMatches } from '@/lib/football'
import MatchCard from '@/components/MatchCard'
import Link from 'next/link'

export const revalidate = 300
export const metadata = { title: 'Premier League | KickoffIST' }

export default async function EPLPage() {
  const [live, recent, upcoming] = await Promise.allSettled([
    getTodayEPLMatches(),
    getRecentEPLResults(10),
    getUpcomingEPLFixtures(10),
  ])

  const liveMatches = live.status === 'fulfilled' ? live.value : []
  const recentMatches = recent.status === 'fulfilled' ? recent.value : []
  const upcomingMatches = upcoming.status === 'fulfilled' ? upcoming.value : []

  const hasLive = liveMatches.some(m => m.status === 'IN_PLAY' || m.status === 'PAUSED')

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="https://crests.football-data.org/PL.png"
          alt="Premier League"
          className="w-10 h-10 object-contain"
        />
        <div>
          <h1 className="font-black text-2xl uppercase leading-none">Premier League</h1>
          <p className="text-[#64748B] text-xs mt-0.5">2024/25 Season · All times IST</p>
        </div>
      </div>

      {/* Quick links */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {[
          { href: '/standings', label: '📊 Table' },
          { href: '/fixtures', label: '📅 Fixtures' },
        ].map(link => (
          <Link
            key={link.href}
            href={link.href}
            className="shrink-0 px-4 py-2 bg-[#122236] border border-[#1E3A5F] rounded-full text-sm font-bold uppercase text-[#94A3B8] hover:text-white hover:border-[#FF6B00] transition-colors"
          >
            {link.label}
          </Link>
        ))}
      </div>

      {/* Live / Today */}
      {liveMatches.length > 0 && (
        <section className="mb-8">
          <h2 className="font-extrabold text-sm uppercase tracking-widest text-[#FF6B00] mb-3 flex items-center gap-2">
            {hasLive && <span className="live-dot" />}
            {hasLive ? 'Live Now' : "Today's Matches"}
          </h2>
          <div className="space-y-2">
            {liveMatches.map(m => <MatchCard key={m.id} match={m} />)}
          </div>
        </section>
      )}

      {/* Recent results */}
      {recentMatches.length > 0 && (
        <section className="mb-8">
          <h2 className="font-extrabold text-sm uppercase tracking-widest text-[#64748B] mb-3">
            Recent Results
          </h2>
          <div className="space-y-2">
            {recentMatches.map(m => <MatchCard key={m.id} match={m} />)}
          </div>
        </section>
      )}

      {/* Upcoming */}
      {upcomingMatches.length > 0 && (
        <section>
          <h2 className="font-extrabold text-sm uppercase tracking-widest text-[#64748B] mb-3">
            Upcoming Fixtures
          </h2>
          <div className="space-y-2">
            {upcomingMatches.map(m => <MatchCard key={m.id} match={m} />)}
          </div>
          <div className="mt-4 text-center">
            <Link href="/fixtures" className="text-sm text-[#FF6B00] font-bold uppercase hover:text-[#FF8C33]">
              Full fixtures calendar →
            </Link>
          </div>
        </section>
      )}

      {recentMatches.length === 0 && upcomingMatches.length === 0 && (
        <div className="text-center py-16 text-[#64748B]">
          <div className="text-4xl mb-3">⚽</div>
          <p className="font-bold text-lg">No matches available</p>
          <p className="text-sm mt-1">Check back during the season</p>
        </div>
      )}
    </div>
  )
}
