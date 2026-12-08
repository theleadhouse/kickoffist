import { Standing } from '@/lib/football'

interface StandingsMiniProps {
  standings: Standing[]
}

export default function StandingsMini({ standings }: StandingsMiniProps) {
  return (
    <div className="bg-[#122236] rounded-lg border border-[#1E3A5F] overflow-hidden">
      {/* Header */}
      <div className="grid grid-cols-[2rem_1fr_1.5rem_1.5rem_1.5rem_2rem] gap-1 px-3 py-2 border-b border-[#1E3A5F] text-[10px] text-[#64748B] uppercase">
        <span>#</span>
        <span>Club</span>
        <span className="text-center">P</span>
        <span className="text-center">GD</span>
        <span className="text-center">Pts</span>
        <span className="text-center">Form</span>
      </div>

      {/* Rows */}
      {standings.map((row, i) => {
        const isTop4 = row.position <= 4
        const isTop6 = row.position <= 6
        const isBottom3 = row.position >= 18

        return (
          <div
            key={row.team.id}
            className={`grid grid-cols-[2rem_1fr_1.5rem_1.5rem_1.5rem_2rem] gap-1 px-3 py-2 border-b border-[#0D1B2A] last:border-0 items-center ${
              i % 2 === 0 ? '' : 'bg-[#0D1B2A]/30'
            }`}
          >
            {/* Position with zone indicator */}
            <div className="flex items-center gap-1">
              <div className={`w-0.5 h-4 rounded-full ${
                isTop4 ? 'bg-[#00875A]' :
                isTop6 ? 'bg-[#1E40AF]' :
                isBottom3 ? 'bg-red-700' :
                'bg-transparent'
              }`} />
              <span className="text-xs font-medium text-[#94A3B8]">{row.position}</span>
            </div>

            {/* Team */}
            <div className="flex items-center gap-2 min-w-0">
              {row.team.crest ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={row.team.crest} alt="" className="w-4 h-4 object-contain" loading="lazy" />
              ) : (
                <div className="w-4 h-4 bg-[#1A3A5C] rounded-sm" />
              )}
              <span className="text-xs text-white truncate">
                {row.team.shortName || row.team.name}
              </span>
            </div>

            {/* Played */}
            <span className="text-xs text-[#94A3B8] text-center tabular-nums">
              {row.played}
            </span>

            {/* Goal diff */}
            <span className={`text-xs text-center tabular-nums ${
              row.goalDiff > 0 ? 'text-[#00875A]' : row.goalDiff < 0 ? 'text-red-400' : 'text-[#64748B]'
            }`}>
              {row.goalDiff > 0 ? '+' : ''}{row.goalDiff}
            </span>

            {/* Points */}
            <span className="text-xs font-extrabold text-white text-center tabular-nums">
              {row.points}
            </span>

            {/* Form */}
            <div className="flex gap-0.5 justify-center">
              {(row.form || '').split(',').filter(Boolean).slice(-5).map((r, i) => (
                <span
                  key={i}
                  className={`w-3 h-3 rounded-sm text-[7px] font-extrabold flex items-center justify-center ${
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

      {/* Legend */}
      <div className="px-3 py-2 flex gap-4 border-t border-[#1E3A5F]">
        <div className="flex items-center gap-1">
          <div className="w-0.5 h-3 bg-[#00875A] rounded-full" />
          <span className="text-[9px] text-[#64748B]">UCL</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-0.5 h-3 bg-red-700 rounded-full" />
          <span className="text-[9px] text-[#64748B]">Relegation</span>
        </div>
      </div>
    </div>
  )
}
