import { Match } from '@/lib/football'

interface LiveTickerProps {
  matches: Match[]
}

export default function LiveTicker({ matches }: LiveTickerProps) {
  if (matches.length === 0) return null

  const items = matches.map(m =>
    `${m.homeTeam.tla} ${m.score.home ?? 0} – ${m.score.away ?? 0} ${m.awayTeam.tla}${m.minute ? ` (${m.minute}')` : ''}`
  ).join('  •  ')

  return (
    <div className="bg-red-700 text-white py-1.5 overflow-hidden">
      <div className="ticker-wrap">
        <div className="ticker-content text-xs font-bold uppercase tracking-wide">
          <span className="live-dot mr-3" style={{backgroundColor:'white'}} />
          LIVE: {items}
          &nbsp;&nbsp;&nbsp;•&nbsp;&nbsp;&nbsp;
          <span className="live-dot mr-3" style={{backgroundColor:'white'}} />
          LIVE: {items}
        </div>
      </div>
    </div>
  )
}
