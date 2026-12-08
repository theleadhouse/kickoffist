import { getYesterdayRaces } from '@/lib/racing'
import Link from 'next/link'

export const revalidate = 1800
export const metadata = { title: 'Indian Horse Racing | KickoffIST' }

function venueFlag(venue: string): string {
  const flags: Record<string, string> = {
    'Mumbai': '🏙️', 'Pune': '🌿', 'Bangalore': '🌺',
    'Hyderabad': '⭐', 'Delhi': '🏛️', 'Chennai': '🌊', 'Kolkata': '🌸',
  }
  return flags[venue] || '🏇'
}

export default async function RacingPage() {
  const raceDays = await getYesterdayRaces()

  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const dateStr = yesterday.toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-black text-3xl uppercase leading-none">
          🏇 Indian Racing
        </h1>
        <p className="text-[#64748B] text-xs mt-1">
          {dateStr} · Free tier shows yesterday&apos;s cards
        </p>
      </div>

      {/* Info banner */}
      <div className="bg-[#122236] border border-[#1E3A5F] rounded-lg px-4 py-3 mb-6">
        <p className="text-sm text-[#94A3B8]">
          <span className="text-[#FF6B00] font-bold">Free API tier</span> — showing yesterday&apos;s race results.
          Covers UK, Ireland, France &amp; USA fixtures. Indian racing data coming soon.
          Upgrade to paid tier for live race cards with real-time odds.
        </p>
      </div>

      {raceDays.length === 0 ? (
        <div className="text-center py-16">
          <div className="text-5xl mb-4">🏇</div>
          <h2 className="font-extrabold text-xl uppercase mb-2">No Racing Data</h2>
          <p className="text-[#64748B] text-sm">
            No race results found for yesterday. Race meetings typically run on weekends.
            Check back during the racing season.
          </p>
          <div className="mt-6 grid grid-cols-2 gap-3 max-w-xs mx-auto">
            {[
              { venue: 'Mumbai', months: 'Oct – Feb' },
              { venue: 'Bangalore', months: 'Nov – Apr' },
              { venue: 'Pune', months: 'Jan – Jun' },
              { venue: 'Hyderabad', months: 'Oct – Mar' },
            ].map(v => (
              <div key={v.venue} className="bg-[#122236] border border-[#1E3A5F] rounded-lg px-3 py-2 text-center">
                <div className="font-extrabold text-sm">{v.venue}</div>
                <div className="text-[10px] text-[#64748B]">{v.months}</div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {raceDays.map(day => (
            <div key={`${day.date}-${day.venue}`} className="bg-[#122236] rounded-lg border border-[#1E3A5F] overflow-hidden">
              {/* Venue header */}
              <div className="px-4 py-3 border-b border-[#1E3A5F] bg-[#0D1B2A]/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{venueFlag(day.venue)}</span>
                  <div>
                    <h2 className="font-extrabold text-xl uppercase">{day.venue}</h2>
                    <p className="text-[10px] text-[#64748B]">{day.races.length} races · {day.date}{day.country && day.country !== 'Unknown' ? ` · ${day.country}` : ''}</p>
                  </div>
                </div>
              </div>

              {/* Races */}
              <div className="divide-y divide-[#1E3A5F]">
                {day.races.map(race => (
                  <div key={race.raceId} className="px-4 py-4">
                    {/* Race header */}
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[10px] text-[#64748B] border border-[#1E3A5F] rounded px-1.5 py-0.5">
                            Race {race.raceNumber}
                          </span>
                          <span className="font-extrabold text-base">{race.raceName}</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#64748B]">
                          <span>📏 {race.distance}</span>
                          <span>🌿 {race.surface}</span>
                          {race.raceClass && <span>Class: {race.raceClass}</span>}
                          {race.prizeMoney && (
                            <span className="text-[#00875A] font-bold">{race.prizeMoney}</span>
                          )}
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-extrabold text-sm">{race.raceTime}</div>
                        <div className="text-[10px] text-[#64748B]">IST</div>
                      </div>
                    </div>

                    {/* Results if available */}
                    {race.results && (
                      <div className="bg-[#0D1B2A] rounded-lg px-3 py-2 mb-3">
                        <div className="text-[10px] text-[#64748B] uppercase tracking-wider mb-1.5">Result</div>
                        <div className="flex gap-4">
                          {[
                            { pos: '1st', name: race.results.first, color: 'text-yellow-400' },
                            { pos: '2nd', name: race.results.second, color: 'text-[#94A3B8]' },
                            { pos: '3rd', name: race.results.third, color: 'text-orange-600' },
                          ].filter(r => r.name).map(r => (
                            <div key={r.pos}>
                              <div className="text-[9px] text-[#64748B]">{r.pos}</div>
                              <div className={`font-bold text-sm ${r.color}`}>{r.name}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Runners */}
                    {race.runners.length > 0 && (
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="text-[#64748B] uppercase tracking-wide">
                              <th className="text-left pb-1.5 pr-2 font-medium">#</th>
                              <th className="text-left pb-1.5 pr-2 font-medium">Horse</th>
                              <th className="text-left pb-1.5 pr-2 font-medium hidden sm:table-cell">Jockey</th>
                              <th className="text-left pb-1.5 pr-2 font-medium hidden sm:table-cell">Trainer</th>
                              <th className="text-right pb-1.5 font-medium">Odds</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[#1E3A5F]">
                            {race.runners.map(runner => (
                              <tr
                                key={runner.number}
                                className={`${
                                  runner.position === 1 ? 'text-yellow-400' :
                                  runner.position === 2 ? 'text-[#94A3B8]' :
                                  runner.position === 3 ? 'text-orange-600' : 'text-white'
                                }`}
                              >
                                <td className="py-1.5 pr-2 tabular-nums text-[#64748B]">{runner.number}</td>
                                <td className="py-1.5 pr-2 font-bold">{runner.name}</td>
                                <td className="py-1.5 pr-2 hidden sm:table-cell text-[#94A3B8]">{runner.jockey}</td>
                                <td className="py-1.5 pr-2 hidden sm:table-cell text-[#94A3B8]">{runner.trainer}</td>
                                <td className="py-1.5 text-right tabular-nums">
                                  {runner.odds || '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      <p className="mt-6 text-[10px] text-[#64748B]">
        Data: apihorseracing.com · Free tier shows previous day&apos;s race cards
      </p>
    </div>
  )
}
