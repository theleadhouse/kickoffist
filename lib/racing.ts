// Indian Horse Racing data - server-side only
// apihorseracing.com - Free tier: yesterday's results, 50 req/day
// Coverage: primarily UK/IRE/FR/USA — India filtered from results if present
// API docs: /v1/results/yesterday, /v1/racecards/{date}, /v1/meetings/{date}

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
  country?: string
}

export interface RaceDay {
  date: string
  venue: string
  country?: string
  races: Race[]
}

async function fetchRacing(path: string) {
  const res = await fetch(`${RACING_BASE}${path}`, {
    headers: {
      'X-API-Key': process.env.HORSERACING_KEY!,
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

// Map API venue codes/names to display names and country
function formatVenue(venue: string): { display: string; country: string } {
  const venues: Record<string, { display: string; country: string }> = {
    // Indian venues
    'MRC': { display: 'Mumbai', country: 'India' },
    'RWITC': { display: 'Mumbai', country: 'India' },
    'PRC': { display: 'Pune', country: 'India' },
    'BTC': { display: 'Bangalore', country: 'India' },
    'HIRC': { display: 'Hyderabad', country: 'India' },
    'DRC': { display: 'Delhi', country: 'India' },
    'MTC': { display: 'Chennai', country: 'India' },
    'RWI': { display: 'Kolkata', country: 'India' },
    'Mumbai': { display: 'Mumbai', country: 'India' },
    'Pune': { display: 'Pune', country: 'India' },
    'Bangalore': { display: 'Bangalore', country: 'India' },
    'Bengaluru': { display: 'Bangalore', country: 'India' },
    'Hyderabad': { display: 'Hyderabad', country: 'India' },
    'Delhi': { display: 'Delhi', country: 'India' },
    'Chennai': { display: 'Chennai', country: 'India' },
    'Kolkata': { display: 'Kolkata', country: 'India' },
  }
  return venues[venue] || { display: venue, country: 'Unknown' }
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
    odds: r.odds || r.morning_line || r.sp,
    position: r.position || r.finish_position || r.finishing_position,
    rating: r.rating || r.official_rating || r.or
  }))

  // Determine status from results
  const hasResults = raw.results || raw.winner || (runners.some((r: Runner) => r.position))

  const venueStr = raw.venue || raw.track || raw.course || raw.meeting || ''
  const { display: venueDisplay, country } = formatVenue(venueStr)

  return {
    raceId: raw.race_id || raw.id || `${venueStr}-${raw.race_number || raw.number}-${raw.date || raw.race_date}`,
    venue: venueDisplay,
    country,
    raceName: raw.race_name || raw.name || raw.title || `Race ${raw.race_number || raw.number || ''}`,
    raceNumber: parseInt(raw.race_number || raw.number || '0') || 0,
    raceDate: raw.date || raw.race_date || raw.meeting_date || '',
    raceTime: raw.time || raw.race_time || raw.start_time || raw.off_time || '',
    distance: raw.distance ? `${raw.distance}${raw.distance_unit || 'm'}` : (raw.race_distance || ''),
    surface: raw.surface || raw.track_condition || raw.going || raw.track_type || 'Turf',
    raceClass: raw.class || raw.race_class || raw.pattern,
    prizeMoney: raw.prize || raw.prize_money ? `₹${(raw.prize || raw.prize_money).toLocaleString('en-IN')}` : undefined,
    runners,
    results: hasResults ? {
      first: runners.find((r: Runner) => r.position === 1)?.name || raw.results?.first || raw.winner || '',
      second: runners.find((r: Runner) => r.position === 2)?.name || raw.results?.second || '',
      third: runners.find((r: Runner) => r.position === 3)?.name || raw.results?.third || '',
      winOdds: raw.win_sp || raw.win_odds,
    } : undefined,
    status: hasResults ? 'completed' : 'upcoming'
  }
}

// Extract races from API response envelope {meta, data} or bare array
function extractRaces(response: any): Race[] {
  let raw: any[] = []
  if (Array.isArray(response)) {
    raw = response
  } else if (response?.data) {
    raw = Array.isArray(response.data) ? response.data : [response.data]
  } else if (response?.races) {
    raw = response.races
  } else if (response?.results) {
    raw = response.results
  }
  return raw.map(transformRace)
}

// Get yesterday's race results (correct free-tier endpoint)
export async function getYesterdayRaces(): Promise<RaceDay[]> {
  try {
    const response = await fetchRacing('/results/yesterday')
    const races = extractRaces(response)

    // Group by venue
    const byVenue: Record<string, { races: Race[]; country: string }> = {}
    races.forEach(race => {
      if (!byVenue[race.venue]) byVenue[race.venue] = { races: [], country: race.country || 'Unknown' }
      byVenue[race.venue].races.push(race)
    })

    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const dateStr = yesterday.toISOString().split('T')[0]

    return Object.entries(byVenue).map(([venue, { races: venueRaces, country }]) => ({
      date: dateStr,
      venue,
      country,
      races: venueRaces.sort((a, b) => a.raceNumber - b.raceNumber)
    }))
  } catch (err) {
    console.error('getYesterdayRaces error:', err)
    return []
  }
}

// Get today's race cards
export async function getTodayRacecards(): Promise<RaceDay[]> {
  try {
    const response = await fetchRacing('/racecards/today')
    const races = extractRaces(response)

    const byVenue: Record<string, { races: Race[]; country: string }> = {}
    races.forEach(race => {
      if (!byVenue[race.venue]) byVenue[race.venue] = { races: [], country: race.country || 'Unknown' }
      byVenue[race.venue].races.push(race)
    })

    const today = new Date().toISOString().split('T')[0]

    return Object.entries(byVenue).map(([venue, { races: venueRaces, country }]) => ({
      date: today,
      venue,
      country,
      races: venueRaces.sort((a, b) => a.raceNumber - b.raceNumber)
    }))
  } catch (err) {
    console.error('getTodayRacecards error:', err)
    return []
  }
}

// Get race results for a specific date
export async function getRaceResults(date: string): Promise<RaceDay[]> {
  try {
    const response = await fetchRacing(`/results/${date}`)
    const races = extractRaces(response)

    const byVenue: Record<string, { races: Race[]; country: string }> = {}
    races.forEach(race => {
      if (!byVenue[race.venue]) byVenue[race.venue] = { races: [], country: race.country || 'Unknown' }
      byVenue[race.venue].races.push(race)
    })

    return Object.entries(byVenue).map(([venue, { races: venueRaces, country }]) => ({
      date,
      venue,
      country,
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
    const response = await fetchRacing('/results/yesterday')

    // Count races in response
    let count = 0
    let countries: string[] = []
    if (Array.isArray(response)) {
      count = response.length
    } else if (response?.data) {
      const arr = Array.isArray(response.data) ? response.data : [response.data]
      count = arr.length
      countries = [...new Set<string>(arr.map((r: any) => r.country || r.nation || '').filter(Boolean))]
    } else if (response?.races) {
      count = response.races.length
    }

    const yesterday = new Date()
    yesterday.setDate(yesterday.getDate() - 1)
    const dateStr = yesterday.toISOString().split('T')[0]

    return {
      ok: true,
      message: `Connected. Found ${count} races for ${dateStr}${countries.length ? `. Countries: ${countries.join(', ')}` : ''}`,
      data: { count, meta: response?.meta, sampleKeys: response ? Object.keys(response).slice(0, 10) : [] }
    }
  } catch (err: any) {
    return { ok: false, message: err.message }
  }
}
