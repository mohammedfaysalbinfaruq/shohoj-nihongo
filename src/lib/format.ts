const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯']

const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
]

const BN_WEEKDAYS = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার']

/** Convert Latin digits in a number/string to Bengali digits. */
export function bn(value: number | string): string {
  return String(value).replace(/\d/g, (digit) => BN_DIGITS[Number(digit)])
}

/** e.g. "১২ ডিসেম্বর, শুক্রবার" */
export function bnDate(date: Date): string {
  const day = bn(date.getDate())
  const month = BN_MONTHS[date.getMonth()]
  const weekday = BN_WEEKDAYS[date.getDay()]
  return `${day} ${month}, ${weekday}`
}

/** Short Bengali weekday label, e.g. "শুক্র" */
export function bnWeekdayShort(date: Date): string {
  const full = BN_WEEKDAYS[date.getDay()]
  return full.replace('বার', '')
}

/** Time-of-day greeting in Bengali. */
export function bnGreeting(date: Date = new Date()): string {
  const hour = date.getHours()
  if (hour >= 5 && hour < 12) return 'শুভ সকাল'
  if (hour >= 12 && hour < 16) return 'শুভ দুপুর'
  if (hour >= 16 && hour < 19) return 'শুভ বিকেল'
  return 'শুভ রাত্রি'
}

/** Clamp a percentage to 0–100. */
export function pct(part: number, whole: number): number {
  if (whole <= 0) return 0
  return Math.max(0, Math.min(100, Math.round((part / whole) * 100)))
}

/** Convert Bengali digits in a string back to Latin digits, for parsing input. */
export function toLatinDigits(value: string): string {
  return value.replace(/[০-৯]/g, (digit) => String(BN_DIGITS.indexOf(digit)))
}

/** e.g. "২.৪ MB" — file size with Bengali digits. */
export function bnFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '০ B'
  const units = ['B', 'KB', 'MB', 'GB']
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }
  const rounded = unit === 0 ? Math.round(value) : Math.round(value * 10) / 10
  const text = unit === 0 ? String(rounded) : rounded.toFixed(1).replace(/\.0$/, '')
  return `${bn(text)} ${units[unit]}`
}

/** e.g. "৯ ডিসেম্বর ২০২৬, ১৭:২০" */
export function bnDateTime(timestamp: number): string {
  const date = new Date(timestamp)
  const hours = bn(String(date.getHours()).padStart(2, '0'))
  const minutes = bn(String(date.getMinutes()).padStart(2, '0'))
  return `${bn(date.getDate())} ${BN_MONTHS[date.getMonth()]} ${bn(date.getFullYear())}, ${hours}:${minutes}`
}

/** Short date without the time, e.g. "৯ ডিসেম্বর ২০২৬". */
export function bnDateShort(timestamp: number): string {
  const date = new Date(timestamp)
  return `${bn(date.getDate())} ${BN_MONTHS[date.getMonth()]} ${bn(date.getFullYear())}`
}
