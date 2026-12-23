const TIME_ZONE = 'Asia/Jakarta'

const HOUR = 3_600_000

const dateFormatter = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: TIME_ZONE })

const shortDateFormatter = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: TIME_ZONE })

const timeFormatter = new Intl.DateTimeFormat('id-ID', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: TIME_ZONE })

/** "Kamis, 19 Januari 2023" */
export function formatDate(isoDate: string) {
  return dateFormatter.format(new Date(isoDate))
}

/** "19 Jan 2023" */
export function formatShortDate(isoDate: string) {
  return shortDateFormatter.format(new Date(isoDate))
}

/** "07.00 WIB" */
export function formatTime(isoDate: string) {
  return `${timeFormatter.format(new Date(isoDate)).replace(':', '.')} WIB`
}

/** "Kamis, 19 Januari 2023, 07.00 WIB" */
export function formatDateTime(isoDate: string) {
  return `${formatDate(isoDate)}, ${formatTime(isoDate)}`
}

export function hoursBetween(fromIso: string, toIso: string) {
  return Math.max(0, Math.floor((Date.parse(toIso) - Date.parse(fromIso)) / HOUR))
}

export function daysBetween(fromIso: string, toIso: string) {
  return Math.floor(hoursBetween(fromIso, toIso) / 24)
}

/** "2 jam lalu", "3 hari lalu" */
export function describeAge(hours: number) {
  if (hours < 1) {
    return 'baru saja'
  }

  if (hours < 24) {
    return `${hours} jam lalu`
  }

  return `${Math.floor(hours / 24)} hari lalu`
}

export function formatNumber(value: number) {
  return value.toLocaleString('id-ID')
}

const WIB_OFFSET = 7 * HOUR

const DAY = 24 * HOUR

/** Monday 00.00 WIB of the week holding isoDate, moved by `weeks` weeks. */
export function startOfWeek(isoDate: string, weeks = 0) {
  const local = Date.parse(isoDate) + WIB_OFFSET
  const daysSinceMonday = (new Date(local).getUTCDay() + 6) % 7
  const monday = Math.floor(local / DAY) * DAY - daysSinceMonday * DAY

  return new Date(monday - WIB_OFFSET + weeks * 7 * DAY).toISOString()
}
