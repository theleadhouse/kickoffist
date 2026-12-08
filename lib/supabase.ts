import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export type Database = {
  public: {
    Tables: {
      epl_fixtures: {
        Row: {
          id: number
          match_id: number
          home_team: string
          away_team: string
          home_crest: string
          away_crest: string
          home_score: number | null
          away_score: number | null
          status: string
          utc_date: string
          ist_date: string
          ist_time: string
          matchday: number
          venue: string | null
          cached_at: string
        }
      }
      epl_standings: {
        Row: {
          id: number
          team_id: number
          team_name: string
          team_crest: string
          position: number
          played: number
          won: number
          draw: number
          lost: number
          goals_for: number
          goals_against: number
          goal_diff: number
          points: number
          form: string | null
          cached_at: string
        }
      }
      horse_races: {
        Row: {
          id: number
          race_id: string
          venue: string
          race_name: string
          race_number: number
          race_date: string
          race_time: string
          distance: string
          surface: string
          prize_money: string | null
          runners: string
          results: string | null
          cached_at: string
        }
      }
    }
  }
}
