import { RaceDay } from '@/lib/racing'
import Link from 'next/link'

interface RacingMiniProps {
  raceDays: RaceDay[]
}

function venueFlag(venue: string): string {
  const flags: Record<string, string> = {
    'Mumbai': '🏙️',
    'Pune': '🌿',
    'Bangalore': '🌺',
    'Hyderabad': '⭐',
    'Delhi': '🏛️',
    'Chennai': '🌊',
    'Kolkata': '🌸',
  }
  return flags[venue] || '🏇'
}

export default function RacingMini({ raceDays }: RacingMiniProps) {
  if (raceDays.length === 0) return null

  return (
    <div className="space-y-3">
      {raceDays.map(day => (
        <div key={`${day.date}-${day.venue}`} className="bg-[#122236] rounded-lg border border-[#1E3A5F] overflow-hidden">
          {/* Venue header */}
          <div className="flex items-center justify-between px-4 py-2 border-b border-[#1E3A5F] bg-[#0D1B2A]/50">
            <div className="flex items-center gap-2">
              <span className="text-base">{venueFlag(day.venue)}</span>
              <span className="font-extrabold text-sm uppercase tracking-wide">{day.venue}</span>
              <span className="text-[10px] text-[#64748B]">{day.races.length} races</span>
            </div>
            <Link
              href={`/racing/${day.date}/${day.venue.toLowerCase()}`}
              className="text-[10px] text-[#FF6B00] hover:text-[#FF8C33]"
            >
              Full card →
            </Link>
          </div>

          {/* Race list */}
          <div className="divide-y divide-[#1E3A5F]">
            {day.races.slice(0, 4).map(race => (
              <div key={race.raceId} className="px-4 py-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[10px] text-[#64748B]">
                        R{race.raceNumber}
                      </span>
                      <span className="font-bold text-sm truncate">
                        {race.raceName}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] text-[#64748B]">
                      <span>{race.distance}</span>
                      <span>{race.surface}</span>
                      {race.raceClass && <span>{race.raceClass}</span>}
                      {race.prizeMoney && (
                        <span className="text-[#00875A]">{race.prizeMoney}</span>
                      )}
                    </div>
                  </div>

                  {/* Result or time */}
                  {race.results ? (
                    <div className="shrink-0 text-right">
                      <div className="text-[10px] text-[#64748B]">1st</div>
                      <div className="font-bold text-sm text-[#00875A]">
                        {race.results.first}
                      </div>
                    </div>
                  ) : (
                    <div className="shrink-0 text-right">
                      <div className="font-bold text-sm text-white">
                        {race.raceTime}
                      </div>
                      <div className="text-[10px] text-[#64748B]">IST</div>
                    </div>
                  )}
                </div>

                {/* Top runners */}
                {race.results && race.runners.length > 0 && (
                  <div className="mt-1.5 flex gap-3">
                    {[1, 2, 3].map(pos => {
                      const runner = race.runners.find(r => r.position === pos)
                      if (!runner) return null
                      return (
                        <div key={pos} className="text-[10px]">
                          <span className="text-[#64748B]">{pos}. </span>
                          <span className="text-[#94A3B8]">{runner.name}</span>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}

            {day.races.length > 4 && (
              <div className="px-4 py-2 text-center">
                <Link
                  href={`/racing/${day.date}/${day.venue.toLowerCase()}`}
                  className="text-[10px] text-[#64748B] hover:text-[#FF6B00]"
                >
                  +{day.races.length - 4} more races
                </Link>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
