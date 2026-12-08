import { getUpcomingEPLFixtures, getRecentEPLResults } from '@/lib/football'
import MatchCard from '@/components/MatchCard'
import Link from 'next/link'

export const revalidate = 3600
export const metadata = { title: 'EPL Fixtures | KickoffIST' }

function groupByDate(matches: any[]) {
  const groups: Record<string, any[]> = {}
  matches.forEach(m => {
    const dateKey = m.ist.dayDate || m.ist.date
    if (!groups[dateKey]) groups[dateKey] = []
    groups[dateKey].push(m)
  })
  return Object.entries(groups)
}

export default async function FixturesPage() {
  const [upcoming, recent] = await Promise.allSettled([
    getUpcomingEPLFixtures(30),
    getRecentEPLResults(10),
  ])

  const upcomingMatches = upcoming.status === 'fulfilled' ? upcoming.value : []
  const recentMatches = recent.status === 'fulfilled' ? recent.value : []

  const upcomingGroups = groupByDate(upcomingMatches)
  const recentGroups = groupByDate(recentMatches)

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      <div className="flex items-center gap-3 mb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://crests.football-data.org/PL.png" alt="PL" className="w-10 h-10 object-contain" />
        <div>
          <h1 className="font-black text-2xl uppercase leading-none">Fixtures & Results</h1>
          <p className="text-[#64748B] text-xs mt-0.5">Premier League 2024/25 · Times in IST</p>
        </div>
      </div>

      {/* Upcoming fixtures */}
      {upcomingGroups.length > 0 && (
        <section className="mb-8">
          <h2 className="font-extrabold text-sm uppercase tracking-widest text-[#FF6B00] mb-4">
            Upcoming
          </h2>
          <div className="space-y-6">
            {upcomingGroups.map(([date, matches]) => (
              <div key={date}>
                <div className="text-xs text-[#64748B] font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                  <div className="flex-1 h-px bg-[#1E3A5F]" />
                  {date}
                  <div className="flex-1 h-px bg-[#1E3A5F]" />
                </div>
                <div className="space-y-2">
                  {matches.map((m: any) => (
                    <MatchCard key={m.id} match={m} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent results */}
      {recentGroups.length > 0 && (
        <section>
          <h2 className="font-extrabold text-sm uppercase tracking-widest text-[#64748B] mb-4">
            Recent Results
          </h2>
          <div className="space-y-6">
            {recentGroups.map(([date, matches]) => (
              <div key={date}>
                <div className="text-xs text-[#64748B] font-bold uppercase tracking-wider mb-2 flex items-center gap-2">
                  <div className="flex-1 h-px bg-[#1E3A5F]" />
                  {date}
                  <div className="flex-1 h-px bg-[#1E3A5F]" />
                </div>
                <div className="space-y-2">
                  {matches.map((m: any) => (
                    <MatchCard key={m.id} match={m} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {upcomingMatches.length === 0 && recentMatches.length === 0 && (
        <div className="text-center py-16 text-[#64748B]">
          <div className="text-4xl mb-3">📅</div>
          <p className="font-bold text-lg">No fixtures available</p>
          <p className="text-sm mt-1">Check back during the season</p>
        </div>
      )}

      <p className="mt-6 text-[10px] text-[#64748B]">
        Updated every hour · Source: football-data.org
      </p>
    </div>
  )
}
