// IST (Asia/Kolkata) = UTC+5:30
// All times on KickoffIST shown in IST

export function toIST(utcString: string): {
  iso: string
  time: string
  date: string
  dayDate: string
  full: string
  timestamp: number
} {
  const d = new Date(utcString)

  // Format in IST timezone
  const istOptions: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Kolkata' }

  const time = d.toLocaleTimeString('en-IN', {
    ...istOptions,
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })

  const date = d.toLocaleDateString('en-IN', {
    ...istOptions,
    day: 'numeric',
    month: 'short'
  })

  const dayDate = d.toLocaleDateString('en-IN', {
    ...istOptions,
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  })

  const full = d.toLocaleDateString('en-IN', {
    ...istOptions,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  // Get IST date string for grouping (YYYY-MM-DD in IST)
  const istOffset = 5.5 * 60 * 60 * 1000
  const istDate = new Date(d.getTime() + istOffset)
  const iso = istDate.toISOString().replace('Z', '+05:30')

  return { iso, time, date, dayDate, full, timestamp: d.getTime() }
}

export function todayIST(): string {
  const now = new Date()
  const istOffset = 5.5 * 60 * 60 * 1000
  const ist = new Date(now.getTime() + istOffset)
  return ist.toISOString().split('T')[0]
}

export function yesterdayIST(): string {
  const now = new Date()
  const istOffset = 5.5 * 60 * 60 * 1000
  const ist = new Date(now.getTime() + istOffset - 24 * 60 * 60 * 1000)
  return ist.toISOString().split('T')[0]
}

export function formatISTTime(hours: number, minutes: number): string {
  const d = new Date()
  d.setHours(hours, minutes, 0, 0)
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  })
}
