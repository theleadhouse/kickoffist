// Indian Horse Racing data - server-side only
// apihorseracing.com - Free tier: yesterday's data, 50 req/day
// India venues: Mumbai, Pune, Bangalore, Hyderabad, Delhi, Chennai, Kolkata

const RACING_BASE = 'https://api.apihorseracing.com/v1'

export interface Runner {
  number: number
  name: string
  jockey: string
  trainer: string
  weight?: string
  age?: string
  form?: string
  odds?: string | number
  position?: number
  rating?: number
}

export interface Race {
  raceId: string
  venue: string
  raceName: string
  raceNumber: number
  raceDate: string
  raceTime: string        // IST time string e.g. "13:30"
  distance: string
  surface: string         // "Turf" | "Synthetic"
  raceClass?: string
  prizeMoney?: string
  runners: Runner[]
  results?: {
    first: string
    second: string
    third: string
    winOdds?: number
  }
  status: 'upcoming' | 'completed'
}

export interface RaceDay {
  date: string
  venue: string
  races: Race[]
}

async function fetchRacing(path: string) {
  const res = await fetch(`${RACING_BASE}${path}`, {
    headers: {
      'x-api-key': process.env.HORSERACING_KEY!,
      'Accept': 'application/json'
    },
    next: { revalidate: 1800 } // 30 min cache - yesterday's data doesn't change
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Horse Racing API error ${res.status}: ${text}`)
  }

  return res.json()
}

// Map API venue codes to display names
function formatVenue(venue: string): string {
  const venues: Record<string, string> = {
    'MRC': 'Mumbai',
    'RWITC': 'Mumbai',
    'PRC': 'Pune',
    'BTC': 'Bangalore',
    'HIRC': 'Hyderabad',
    'DRC': 'Delhi',
    'MTC': 'Chennai',
    'RWI': 'Kolkata',
    'Mumbai': 'Mumbai',
    'Pune': 'Pune',
    'Bangalore': 'Bangalore',
    'Hyderabad': 'Hyderabad',
    'Delhi': 'Delhi',
    'Chennai': 'Chennai',
    'Kolkata': 'Kolkata',
  }
  return venues[venue] || venue
}

function transformRace(raw: any): Race {
  const runners: Runner[] = (raw.runners || raw.horses || []).map((r: any, i: number) => ({
    number: r.number || r.horse_number || i + 1,
    name: r.name || r.horse_name || 'Unknown',
    jockey: r.jockey || r.jockey_name || 'TBA',
    trainer: r.trainer || r.trainer_name || 'TBA',
    weight: r.weight || r.carried_weight,
    age: r.age,
    form: r.form || r.recent_form,
    odds: r.odds || r.morning_line,
    position: r.position || r.finish_position,
    rating: r.rating || r.official_rating
  }))

  // Determine status from results
  const hasResults = raw.results || raw.winner || (runners.some((r: Runner) => r.position))

  return {
    raceId: raw.race_id || raw.id || `${raw.venue}-${raw.race_number}-${raw.date}`,
    venue: formatVenue(raw.venue || raw.track || ''),
    raceName: raw.race_name || raw.name || `Race ${raw.race_number}`,
    raceNumber: parseInt(raw.race_number) || 0,
    raceDate: raw.date || raw.race_date || '',
    raceTime: raw.time || raw.race_time || raw.start_time || '',
    distance: raw.distance ? `${raw.distance}m` : (raw.race_distance || ''),
    surface: raw.surface || raw.track_condition || raw.going || 'Turf',
    raceClass: raw.class || raw.race_class,
    prizeMoney: raw.prize || raw.prize_money ? `₹${raw.prize || raw.prize_money}` : undefined,
    runners,
    results: hasResults ? {
      first: runners.find((r: Runner) => r.position === 1)?.name || raw.results?.first || '',
      second: runners.find((r: Runner) => r.position === 2)?.name || raw.results?.second || '',
      third: runners.find((r: Runner) => r.position === 3)?.name || raw.results?.third || '',
    } : undefined,
    status: hasResults ? 'completed' : 'upcoming'
  }
}

// Get yesterday's race cards (free tier gives yesterday)
export async function getYesterdayRaces(): Promise<RaceDay[]> {
  try {
    // Calculate yesterday's date
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const dateStr = yesterday.toISOString().split('T')[0]

    // Try to get races by date
    const data = await fetchRacing(`/races?date=${dateStr}`)

    // Group by venue
    const races: Race[] = Array.isArray(data)
      ? data.map(transformRace)
      : (data.races || data.data || []).map(transformRace)

    const byVenue: Record<string, Race[]> = {}
    races.forEach(race => {
      if (!byVenue[race.venue]) byVenue[race.venue] = []
      byVenue[race.venue].push(race)
    })

    return Object.entries(byVenue).map(([venue, venueRaces]) => ({
      date: dateStr,
      venue,
      races: venueRaces.sort((a, b) => a.raceNumber - b.raceNumber)
    }))
  } catch (err) {
    console.error('getYesterdayRaces error:', err)
    return []
  }
}

// Get race results for a specific date
export async function getRaceResults(date: string): Promise<RaceDay[]> {
  try {
    const data = await fetchRacing(`/results?date=${date}`)

    const races: Race[] = Array.isArray(data)
      ? data.map(transformRace)
      : (data.races || data.results || data.data || []).map(transformRace)

    const byVenue: Record<string, Race[]> = {}
    races.forEach(race => {
      if (!byVenue[race.venue]) byVenue[race.venue] = []
      byVenue[race.venue].push(race)
    })

    return Object.entries(byVenue).map(([venue, venueRaces]) => ({
      date,
      venue,
      races: venueRaces.sort((a, b) => a.raceNumber - b.raceNumber)
    }))
  } catch (err) {
    console.error('getRaceResults error:', err)
    return []
  }
}

// Get specific race details with full runner card
export async function getRaceCard(raceId: string): Promise<Race | null> {
  try {
    const data = await fetchRacing(`/race/${raceId}`)
    return transformRace(data)
  } catch (err) {
    console.error('getRaceCard error:', err)
    return null
  }
}

// Test connection to API - returns true if working
export async function testRacingAPI(): Promise<{ ok: boolean; message: string; data?: any }> {
  try {
    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const dateStr = yesterday.toISOString().split('T')[0]

    const data = await fetchRacing(`/races?date=${dateStr}`)
    const count = Array.isArray(data) ? data.length : (data.races?.length || data.data?.length || 0)

    return {
      ok: true,
      message: `Connected. Found ${count} races for ${dateStr}`,
      data: data
    }
  } catch (err: any) {
    return { ok: false, message: err.message }
  }
}
