import { getEPLStandings } from '@/lib/football'
import Link from 'next/link'

export const revalidate = 3600 // 1 hour
export const metadata = { title: 'EPL Standings | KickoffIST' }

export default async function StandingsPage() {
  const standings = await getEPLStandings()

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      <div className="flex items-center gap-3 mb-6">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="https://crests.football-data.org/PL.png" alt="PL" className="w-10 h-10 object-contain" />
        <div>
          <h1 className="font-black text-2xl uppercase leading-none">EPL Table</h1>
          <p className="text-[#64748B] text-xs mt-0.5">2024/25 Premier League</p>
        </div>
      </div>

      {standings.length === 0 ? (
        <div className="text-center py-16 text-[#64748B]">
          <p className="font-bold text-lg">Standings unavailable</p>
          <p className="text-sm mt-1">Please try again later</p>
        </div>
      ) : (
        <div className="bg-[#122236] rounded-lg border border-[#1E3A5F] overflow-hidden">
          {/* Header */}
          <div className="grid grid-cols-[2rem_1fr_2rem_2rem_2rem_2rem_2rem_2.5rem_3.5rem] gap-1 px-3 py-2.5 border-b border-[#1E3A5F] text-[10px] text-[#64748B] uppercase tracking-wider">
            <span>#</span>
            <span>Club</span>
            <span className="text-center">P</span>
            <span className="text-center">W</span>
            <span className="text-center">D</span>
            <span className="text-center">L</span>
            <span className="text-center">GD</span>
            <span className="text-center">Pts</span>
            <span className="text-center">Form</span>
          </div>

          {standings.map((row, i) => {
            const isTop4 = row.position <= 4
            const isTop5 = row.position === 5
            const isTop6 = row.position === 6
            const isBottom3 = row.position >= 18
            const isPlayoff = row.position === 17

            return (
              <div
                key={row.team.id}
                className={`grid grid-cols-[2rem_1fr_2rem_2rem_2rem_2rem_2rem_2.5rem_3.5rem] gap-1 px-3 py-2.5 border-b border-[#1A3050] last:border-0 items-center hover:bg-[#1A3050]/30 transition-colors ${
                  i % 2 === 0 ? '' : 'bg-[#0D1B2A]/20'
                }`}
              >
                {/* Position */}
                <div className="flex items-center gap-1">
                  <div className={`w-0.5 h-5 rounded-full ${
                    isTop4 ? 'bg-[#00875A]' :
                    isTop5 ? 'bg-blue-400' :
                    isTop6 ? 'bg-orange-500' :
                    isBottom3 ? 'bg-red-700' :
                    isPlayoff ? 'bg-red-900' :
                    'bg-transparent'
                  }`} />
                  <span className="text-xs font-medium text-[#94A3B8] tabular-nums">
                    {row.position}
                  </span>
                </div>

                {/* Club */}
                <div className="flex items-center gap-2 min-w-0">
                  {row.team.crest ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={row.team.crest} alt="" className="w-5 h-5 object-contain" loading="lazy" />
                  ) : (
                    <div className="w-5 h-5 bg-[#1A3A5C] rounded-sm" />
                  )}
                  <span className="text-sm text-white truncate">
                    {row.team.shortName || row.team.name}
                  </span>
                </div>

                {/* P */}
                <span className="text-xs text-[#94A3B8] text-center tabular-nums">{row.played}</span>
                {/* W */}
                <span className="text-xs text-[#94A3B8] text-center tabular-nums">{row.won}</span>
                {/* D */}
                <span className="text-xs text-[#94A3B8] text-center tabular-nums">{row.draw}</span>
                {/* L */}
                <span className="text-xs text-[#94A3B8] text-center tabular-nums">{row.lost}</span>

                {/* GD */}
                <span className={`text-xs text-center tabular-nums ${
                  row.goalDiff > 0 ? 'text-[#00875A]' : row.goalDiff < 0 ? 'text-red-400' : 'text-[#64748B]'
                }`}>
                  {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
                </span>

                {/* Pts */}
                <span className="text-sm font-black text-white text-center tabular-nums">
                  {row.points}
                </span>

                {/* Form */}
                <div className="flex gap-0.5 justify-center">
                  {(row.form || '').split(',').filter(Boolean).slice(-5).map((r, fi) => (
                    <span
                      key={fi}
                      className={`w-4 h-4 rounded-sm text-[8px] font-extrabold flex items-center justify-center ${
                        r === 'W' ? 'bg-[#00875A] text-white' :
                        r === 'L' ? 'bg-red-700 text-white' :
                        'bg-[#1A3A5C] text-[#94A3B8]'
                      }`}
                    >
                      {r}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Zone legend */}
      <div className="mt-4 flex flex-wrap gap-4 text-[11px] text-[#64748B]">
        <div className="flex items-center gap-1.5">
          <div className="w-0.5 h-4 bg-[#00875A] rounded-full" />
          <span>UEFA Champions League</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-0.5 h-4 bg-blue-400 rounded-full" />
          <span>UEFA Europa League</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-0.5 h-4 bg-orange-500 rounded-full" />
          <span>UEFA Conference League</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="w-0.5 h-4 bg-red-700 rounded-full" />
          <span>Relegation</span>
        </div>
      </div>

      <p className="mt-4 text-[10px] text-[#64748B]">
        Updated hourly · Source: football-data.org
      </p>
    </div>
  )
}
