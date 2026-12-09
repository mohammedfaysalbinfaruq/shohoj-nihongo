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
