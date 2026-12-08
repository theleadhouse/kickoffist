// Football data fetchers - server-side only
// Uses API-Football (primary) + football-data.org (validation/fallback)
// Free tiers: API-Football 100 req/day, football-data.org 10 req/min

import { toIST } from './ist'

const API_FOOTBALL_BASE = 'https://v3.football.api-sports.io'
const FOOTBALL_DATA_BASE = 'https://api.football-data.org/v4'

// API-Football EPL league ID = 39, Season = 2024
const EPL_LEAGUE_ID = 39
const CURRENT_SEASON = 2024

export interface Match {
  id: number
  matchId: number
  status: 'SCHEDULED' | 'IN_PLAY' | 'PAUSED' | 'FINISHED' | 'POSTPONED' | 'CANCELLED'
  minute?: number
  utcDate: string
  ist: ReturnType<typeof toIST>
  matchday: number
  homeTeam: {
    id: number
    name: string
    shortName: string
    crest: string
    tla: string
  }
  awayTeam: {
    id: number
    name: string
    shortName: string
    crest: string
    tla: string
  }
  score: {
    home: number | null
    away: number | null
    winner: 'HOME_TEAM' | 'AWAY_TEAM' | 'DRAW' | null
  }
  venue?: string
}

export interface Standing {
  position: number
  team: {
    id: number
    name: string
    shortName: string
    crest: string
  }
  played: number
  won: number
  draw: number
  lost: number
  goalsFor: number
  goalsAgainst: number
  goalDiff: number
  points: number
  form: string | null
}

// --- football-data.org (free tier, more reliable for EPL) ---

async function fetchFootballData(path: string) {
  const res = await fetch(`${FOOTBALL_DATA_BASE}${path}`, {
    headers: {
      'X-Auth-Token': process.env.FOOTBALLDATA_KEY!
    },
    next: { revalidate: 300 } // 5 min cache
  })

  if (!res.ok) {
    throw new Error(`football-data.org error: ${res.status} ${await res.text()}`)
  }

  return res.json()
}

function mapFDStatus(status: string): Match['status'] {
  const map: Record<string, Match['status']> = {
    'SCHEDULED': 'SCHEDULED',
    'TIMED': 'SCHEDULED',
    'IN_PLAY': 'IN_PLAY',
    'PAUSED': 'PAUSED',
    'FINISHED': 'FINISHED',
    'POSTPONED': 'POSTPONED',
    'CANCELLED': 'CANCELLED',
    'SUSPENDED': 'CANCELLED',
  }
  return map[status] || 'SCHEDULED'
}

function transformFDMatch(m: any): Match {
  return {
    id: m.id,
    matchId: m.id,
    status: mapFDStatus(m.status),
    minute: m.minute || undefined,
    utcDate: m.utcDate,
    ist: toIST(m.utcDate),
    matchday: m.matchday || 0,
    homeTeam: {
      id: m.homeTeam.id,
      name: m.homeTeam.name,
      shortName: m.homeTeam.shortName || m.homeTeam.name,
      crest: m.homeTeam.crest || '',
      tla: m.homeTeam.tla || m.homeTeam.name.slice(0, 3).toUpperCase()
    },
    awayTeam: {
      id: m.awayTeam.id,
      name: m.awayTeam.name,
      shortName: m.awayTeam.shortName || m.awayTeam.name,
      crest: m.awayTeam.crest || '',
      tla: m.awayTeam.tla || m.awayTeam.name.slice(0, 3).toUpperCase()
    },
    score: {
      home: m.score?.fullTime?.home ?? null,
      away: m.score?.fullTime?.away ?? null,
      winner: m.score?.winner || null
    },
    venue: m.venue || undefined
  }
}

// Get EPL fixtures from football-data.org (free tier covers PL = PL)
export async function getEPLFixtures(matchday?: number): Promise<Match[]> {
  try {
    const path = matchday
      ? `/competitions/PL/matches?matchday=${matchday}`
      : `/competitions/PL/matches?status=SCHEDULED,IN_PLAY,PAUSED`

    const data = await fetchFootballData(path)
    return (data.matches || []).map(transformFDMatch)
  } catch (err) {
    console.error('getEPLFixtures error:', err)
    return []
  }
}

// Get today's EPL matches
export async function getTodayEPLMatches(): Promise<Match[]> {
  try {
    // Get a window around today in UTC (IST is UTC+5:30)
    const now = new Date()
    const dateFrom = new Date(now.getTime() - 12 * 60 * 60 * 1000)
    const dateTo = new Date(now.getTime() + 36 * 60 * 60 * 1000)

    const fmt = (d: Date) => d.toISOString().split('T')[0]
    const data = await fetchFootballData(
      `/competitions/PL/matches?dateFrom=${fmt(dateFrom)}&dateTo=${fmt(dateTo)}`
    )
    return (data.matches || []).map(transformFDMatch)
  } catch (err) {
    console.error('getTodayEPLMatches error:', err)
    return []
  }
}

// Get live EPL matches
export async function getLiveEPLMatches(): Promise<Match[]> {
  try {
    const data = await fetchFootballData('/competitions/PL/matches?status=IN_PLAY,PAUSED')
    return (data.matches || []).map(transformFDMatch)
  } catch (err) {
    console.error('getLiveEPLMatches error:', err)
    return []
  }
}

// Get EPL standings
export async function getEPLStandings(): Promise<Standing[]> {
  try {
    const data = await fetchFootballData('/competitions/PL/standings')
    const table = data.standings?.[0]?.table || []

    return table.map((row: any) => ({
      position: row.position,
      team: {
        id: row.team.id,
        name: row.team.name,
        shortName: row.team.shortName || row.team.name,
        crest: row.team.crest || ''
      },
      played: row.playedGames,
      won: row.won,
      draw: row.draw,
      lost: row.lost,
      goalsFor: row.goalsFor,
      goalsAgainst: row.goalsAgainst,
      goalDiff: row.goalDifference,
      points: row.points,
      form: row.form || null
    }))
  } catch (err) {
    console.error('getEPLStandings error:', err)
    return []
  }
}

// Get upcoming EPL fixtures (next N matches)
export async function getUpcomingEPLFixtures(limit = 10): Promise<Match[]> {
  try {
    const data = await fetchFootballData('/competitions/PL/matches?status=SCHEDULED')
    const matches = (data.matches || []).map(transformFDMatch)
    return matches
      .sort((a: Match, b: Match) => new Date(a.utcDate).getTime() - new Date(b.utcDate).getTime())
      .slice(0, limit)
  } catch (err) {
    console.error('getUpcomingEPLFixtures error:', err)
    return []
  }
}

// Get recent EPL results (last N matches)
export async function getRecentEPLResults(limit = 10): Promise<Match[]> {
  try {
    const data = await fetchFootballData('/competitions/PL/matches?status=FINISHED')
    const matches = (data.matches || []).map(transformFDMatch)
    return matches
      .sort((a: Match, b: Match) => new Date(b.utcDate).getTime() - new Date(a.utcDate).getTime())
      .slice(0, limit)
  } catch (err) {
    console.error('getRecentEPLResults error:', err)
    return []
  }
}
