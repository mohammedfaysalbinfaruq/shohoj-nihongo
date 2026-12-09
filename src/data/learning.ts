/**
 * Sample learning data for the first build of Shohoj Nihongo.
 * Everything here is local and static — no account, no network, no paid API.
 * Later steps will replace these fixtures with real lesson content and
 * locally stored progress.
 */

export type Script = 'হিরাগানা' | 'কাতাকানা'

export interface KanaEntry {
  glyph: string
  romaji: string
  /** Bengali reading of the sound */
  sound: string
  script: Script
  example: {
    word: string
    reading: string
    meaning: string
  }
}

export interface PlanTask {
  id: string
  title: string
  kind: string
  minutes: number
  xp: number
  href: string
}

export interface Course {
  id: string
  glyph: string
  title: string
  jp: string
  done: number
  total: number
  href: string
}

export interface QuickAction {
  id: string
  label: string
  sub: string
  href: string
}

export const learner = {
  level: 'N5',
  levelJp: '初級',
  streakDays: 7,
  bestStreak: 12,
  dailyGoalXp: 50,
  baseXp: 22,
  minutesToday: 18,
  totalMinutes: 412,
  wordsLearned: 128,
  kanaMastered: 46,
  kanaTotal: 92,
  lessonsDone: 24,
  lessonsTotal: 96,
}

/** The tasks the learner planned for today. `xp` feeds the daily goal ring. */
export const todayPlan: PlanTask[] = [
  {
    id: 'kana-review',
    title: 'হিরাগানা রিভিশন — প্রথম ২০টি অক্ষর',
    kind: 'কানা',
    minutes: 5,
    xp: 10,
    href: '/practice',
  },
  {
    id: 'greetings',
    title: 'অভিবাদন ও পরিচয় — ১০টি নতুন শব্দ',
    kind: 'শব্দভাণ্ডার',
    minutes: 8,
    xp: 15,
    href: '/learn',
  },
  {
    id: 'particle-wa',
    title: 'বাক্য গঠন: は এবং です',
    kind: 'ব্যাকরণ',
    minutes: 10,
    xp: 15,
    href: '/learn',
  },
  {
    id: 'listening',
    title: 'শোনা অভ্যাস — ধীর গতির সংলাপ',
    kind: 'শ্রবণ',
    minutes: 6,
    xp: 10,
    href: '/practice',
  },
]

/** Kana of the day, browsable with the arrows on the dashboard. */
export const kanaSet: KanaEntry[] = [
  {
    glyph: 'あ',
    romaji: 'a',
    sound: 'আ',
    script: 'হিরাগানা',
    example: { word: 'あめ', reading: 'ame', meaning: 'বৃষ্টি' },
  },
  {
    glyph: 'い',
    romaji: 'i',
    sound: 'ই',
    script: 'হিরাগানা',
    example: { word: 'いえ', reading: 'ie', meaning: 'বাড়ি' },
  },
  {
    glyph: 'う',
    romaji: 'u',
    sound: 'উ',
    script: 'হিরাগানা',
    example: { word: 'うみ', reading: 'umi', meaning: 'সমুদ্র' },
  },
  {
    glyph: 'え',
    romaji: 'e',
    sound: 'এ',
    script: 'হিরাগানা',
    example: { word: 'えき', reading: 'eki', meaning: 'স্টেশন' },
  },
  {
    glyph: 'お',
    romaji: 'o',
    sound: 'ও',
    script: 'হিরাগানা',
    example: { word: 'おちゃ', reading: 'ocha', meaning: 'চা' },
  },
  {
    glyph: 'か',
    romaji: 'ka',
    sound: 'কা',
    script: 'হিরাগানা',
    example: { word: 'かさ', reading: 'kasa', meaning: 'ছাতা' },
  },
]

/** Last seven days of activity in XP; the final entry is today. */
export const weeklyActivity = [
  { label: 'শনি', xp: 45 },
  { label: 'রবি', xp: 20 },
  { label: 'সোম', xp: 50 },
  { label: 'মঙ্গল', xp: 0 },
  { label: 'বুধ', xp: 35 },
  { label: 'বৃহ', xp: 60 },
  { label: 'আজ', xp: 0, today: true },
]

export const courses: Course[] = [
  {
    id: 'hiragana',
    glyph: 'あ',
    title: 'হিরাগানা বেসিক',
    jp: 'ひらがな',
    done: 32,
    total: 46,
    href: '/learn',
  },
  {
    id: 'katakana',
    glyph: 'ア',
    title: 'কাতাকানা বেসিক',
    jp: 'カタカナ',
    done: 14,
    total: 46,
    href: '/learn',
  },
  {
    id: 'greetings',
    glyph: '挨',
    title: 'দৈনন্দিন অভিবাদন',
    jp: 'あいさつ',
    done: 8,
    total: 12,
    href: '/learn',
  },
]

export const quickActions: QuickAction[] = [
  { id: 'kana', label: 'কানা ফ্ল্যাশকার্ড', sub: 'かな', href: '/practice' },
  { id: 'vocab', label: 'শব্দ অভ্যাস', sub: '語彙', href: '/practice' },
  { id: 'grammar', label: 'ব্যাকরণ ড্রিল', sub: '文法', href: '/practice' },
  { id: 'library', label: 'লাইব্রেরি', sub: '本棚', href: '/library' },
]

export interface PracticeMode {
  id: string
  jp: string
  title: string
  desc: string
  status: 'ready' | 'soon'
  minutes: number
}

export const practiceModes: PracticeMode[] = [
  {
    id: 'kana-flash',
    jp: 'かな',
    title: 'কানা ফ্ল্যাশকার্ড',
    desc: 'অক্ষর দেখে উচ্চারণ মনে করার অভ্যাস।',
    status: 'soon',
    minutes: 5,
  },
  {
    id: 'vocab-quiz',
    jp: '単語',
    title: 'শব্দ কুইজ',
    desc: 'বাংলা অর্থের সঙ্গে জাপানি শব্দ মেলানো।',
    status: 'soon',
    minutes: 6,
  },
  {
    id: 'particles',
    jp: '助詞',
    title: 'পার্টিকেল ড্রিল',
    desc: 'は, が, を — সঠিক পার্টিকেল বেছে নেওয়া।',
    status: 'soon',
    minutes: 8,
  },
  {
    id: 'listening',
    jp: '聴解',
    title: 'শ্রবণ অভ্যাস',
    desc: 'ধীর গতির অডিও শুনে অর্থ বোঝা।',
    status: 'soon',
    minutes: 7,
  },
]

export interface ShelfItem {
  id: string
  jp: string
  title: string
  desc: string
  count: string
}

export const libraryShelves: ShelfItem[] = [
  {
    id: 'kana-chart',
    jp: '五十音図',
    title: 'কানা চার্ট',
    desc: 'হিরাগানা ও কাতাকানার সম্পূর্ণ তালিকা।',
    count: '৯২ অক্ষর',
  },
  {
    id: 'vocab-n5',
    jp: '単語帳',
    title: 'N5 শব্দভাণ্ডার',
    desc: 'প্রথম ধাপের প্রয়োজনীয় শব্দ, বাংলা অর্থসহ।',
    count: '৪২০ শব্দ',
  },
  {
    id: 'phrases',
    jp: '会話',
    title: 'দৈনন্দিন বাক্য',
    desc: 'দোকান, স্টেশন ও পরিচয়ের সহজ বাক্য।',
    count: '৮০ বাক্য',
  },
  {
    id: 'grammar-notes',
    jp: '文法',
    title: 'ব্যাকরণ নোট',
    desc: 'সংক্ষিপ্ত ব্যাখ্যা ও উদাহরণ।',
    count: '২৪ নোট',
  },
  {
    id: 'kanji-n5',
    jp: '漢字',
    title: 'N5 কাঞ্জি',
    desc: 'অর্থ, পড়া ও লেখার ক্রম।',
    count: '১০৩ কাঞ্জি',
  },
  {
    id: 'readings',
    jp: '読解',
    title: 'পঠন অনুশীলন',
    desc: 'ছোট ছোট অনুচ্ছেদ ও প্রশ্ন।',
    count: '৩০টি পাঠ',
  },
]

export const progressStats = [
  { label: 'মোট মিনিট', value: learner.totalMinutes, suffix: 'মি' },
  { label: 'শেখা শব্দ', value: learner.wordsLearned, suffix: 'টি' },
  { label: 'পাঠ শেষ', value: learner.lessonsDone, suffix: 'টি' },
]

export const milestones = [
  { id: 'first-day', title: 'প্রথম পদক্ষেপ', jp: '初めの一歩', desc: 'প্রথম পাঠ সম্পন্ন।', done: true },
  { id: 'three-day', title: 'তিন দিনের স্ট্রিক', jp: '三日', desc: 'টানা তিন দিন শেখা।', done: true },
  { id: 'week', title: 'সাত দিনের স্ট্রিক', jp: '一週間', desc: 'টানা সাত দিন শেখা।', done: true },
  { id: 'kana-half', title: 'অর্ধেক কানা', jp: '半分', desc: '৪৬টি কানা আয়ত্ত।', done: true },
  { id: 'fifty-words', title: '১০০ শব্দ', jp: '百語', desc: '১০০ শব্দ শেখা।', done: true },
  { id: 'first-reading', title: 'প্রথম পঠন', jp: '初読解', desc: 'প্রথম অনুচ্ছেদ পড়া।', done: false },
]
