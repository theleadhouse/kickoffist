import { Match } from '@/lib/football'
import Image from 'next/image'

interface MatchCardProps {
  match: Match
  compact?: boolean
}

function statusBadge(match: Match) {
  if (match.status === 'IN_PLAY' || match.status === 'PAUSED') {
    return (
      <span className="flex items-center gap-1 text-xs text-red-400">
        <span className="live-dot" />
        {match.minute ? `${match.minute}'` : 'LIVE'}
      </span>
    )
  }
  if (match.status === 'FINISHED') {
    return <span className="text-xs text-[#64748B]">FT</span>
  }
  if (match.status === 'POSTPONED') {
    return <span className="text-xs text-yellow-500">PPD</span>
  }
  // Scheduled
  return (
    <div className="text-center">
      <div className="text-xs text-white font-medium">{match.ist.time}</div>
      <div className="text-[10px] text-[#64748B]">{match.ist.date}</div>
    </div>
  )
}

function TeamCrest({ crest, name }: { crest: string; name: string }) {
  if (!crest) {
    return (
      <div className="w-7 h-7 bg-[#1A3A5C] rounded-full flex items-center justify-center text-xs font-extrabold">
        {name.slice(0, 2).toUpperCase()}
      </div>
    )
  }
  return (
    <div className="relative w-7 h-7">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={crest}
        alt={name}
        className="w-7 h-7 object-contain"
        loading="lazy"
        onError={(e) => {
          const target = e.target as HTMLImageElement
          target.style.display = 'none'
        }}
      />
    </div>
  )
}

export default function MatchCard({ match, compact = false }: MatchCardProps) {
  const isLive = match.status === 'IN_PLAY' || match.status === 'PAUSED'
  const isFinished = match.status === 'FINISHED'
  const hasScore = match.score.home !== null && match.score.away !== null

  if (compact) {
    return (
      <div className="bg-[#122236] rounded border border-[#1E3A5F] px-3 py-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <TeamCrest crest={match.homeTeam.crest} name={match.homeTeam.shortName} />
          <span className="text-sm truncate text-white">{match.homeTeam.shortName}</span>
        </div>

        <div className="flex flex-col items-center px-2 shrink-0">
          {hasScore ? (
            <span className={`font-extrabold text-base tabular-nums ${isLive ? 'text-red-400' : 'text-white'}`}>
              {match.score.home} – {match.score.away}
            </span>
          ) : (
            <div className="text-center">
              <div className="text-xs text-[#94A3B8]">{match.ist.time}</div>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 flex-1 min-w-0 justify-end">
          <span className="text-sm truncate text-white text-right">{match.awayTeam.shortName}</span>
          <TeamCrest crest={match.awayTeam.crest} name={match.awayTeam.shortName} />
        </div>
      </div>
    )
  }

  return (
    <div className={`bg-[#122236] rounded-lg border overflow-hidden transition-colors ${
      isLive ? 'border-red-900 bg-red-950/10' : 'border-[#1E3A5F]'
    }`}>
      {/* Match header */}
      <div className="flex items-center justify-between px-3 py-1.5 border-b border-[#1E3A5F]">
        <span className="text-[10px] text-[#64748B] uppercase tracking-wider">
          Premier League • GW{match.matchday}
        </span>
        {isLive && (
          <span className="flex items-center gap-1 text-[10px] text-red-400">
            <span className="live-dot" style={{width:'6px',height:'6px'}} />
            LIVE
          </span>
        )}
      </div>

      {/* Teams and score */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between gap-3">
          {/* Home team */}
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <TeamCrest crest={match.homeTeam.crest} name={match.homeTeam.shortName} />
            <div className="min-w-0">
              <div className="font-bold text-base truncate leading-tight">
                {match.homeTeam.name}
              </div>
              <div className="text-[10px] text-[#64748B]">
                {match.homeTeam.tla}
              </div>
            </div>
          </div>

          {/* Score / Time */}
          <div className="flex flex-col items-center shrink-0 px-2">
            {hasScore ? (
              <>
                <div className={`font-black text-2xl tabular-nums leading-none ${
                  isLive ? 'text-red-400' : 'text-white'
                }`}>
                  {match.score.home} – {match.score.away}
                </div>
                <div className="mt-0.5">
                  {statusBadge(match)}
                </div>
              </>
            ) : (
              <>
                <div className="font-extrabold text-lg text-white">
                  {match.ist.time}
                </div>
                <div className="text-[10px] text-[#64748B]">
                  {match.ist.dayDate}
                </div>
              </>
            )}
          </div>

          {/* Away team */}
          <div className="flex items-center gap-3 flex-1 min-w-0 justify-end">
            <div className="min-w-0 text-right">
              <div className="font-bold text-base truncate leading-tight">
                {match.awayTeam.name}
              </div>
              <div className="text-[10px] text-[#64748B]">
                {match.awayTeam.tla}
              </div>
            </div>
            <TeamCrest crest={match.awayTeam.crest} name={match.awayTeam.shortName} />
          </div>
        </div>

        {/* Venue */}
        {match.venue && (
          <div className="mt-2 text-[10px] text-[#64748B] text-center">
            {match.venue}
          </div>
        )}
      </div>
    </div>
  )
}
