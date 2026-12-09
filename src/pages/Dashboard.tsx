import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ProgressRing } from '../components/ProgressRing'
import {
  IconArrowLeft,
  IconArrowRight,
  IconCheck,
  IconClock,
  IconFlame,
  IconGlobe,
  IconPlay,
  IconSparkle,
} from '../components/icons'
import { courses, kanaSet, learner, quickActions, todayPlan, weeklyActivity } from '../data/learning'
import { bn, bnDate, bnGreeting, pct } from '../lib/format'

export function Dashboard() {
  const now = useMemo(() => new Date(), [])
  const [doneTasks, setDoneTasks] = useState<string[]>([])
  const [kanaIndex, setKanaIndex] = useState(0)

  const earnedXp = todayPlan
    .filter((task) => doneTasks.includes(task.id))
    .reduce((sum, task) => sum + task.xp, 0)
  const todayXp = learner.baseXp + earnedXp
  const goalPct = pct(todayXp, learner.dailyGoalXp)
  const remainingXp = Math.max(0, learner.dailyGoalXp - todayXp)
  const planPct = pct(doneTasks.length, todayPlan.length)
  const kana = kanaSet[kanaIndex]
  const chartMax = Math.max(...weeklyActivity.map((day) => day.xp), todayXp, 1)

  const toggleTask = (id: string) => {
    setDoneTasks((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    )
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">
            <span className="jp">今日の学び</span> · {bn(learner.level)} স্তর
          </p>
          <h1>{bnGreeting(now)}</h1>
          <p className="page-head__sub bn">
            আজ একটু একটু করে এগিয়ে যাই — টানা {bn(learner.streakDays)} দিন ধরে শিখছেন।
          </p>
        </div>
        <div className="date-chip">
          <strong>{bnDate(now)}</strong>
          <span className="bn">আজকের অগ্রগতি</span>
        </div>
      </header>

      <div className="dash-grid dash-grid--hero">
        {/* ------------------------------------------------ daily goal hero */}
        <section className="card card--ink hero reveal">
          <div className="hero__top">
            <span className="hero__kicker">
              <IconSparkle size={13} /> আজকের লক্ষ্য
            </span>
            <span className="streak-pill">
              <IconFlame size={14} />
              {bn(learner.streakDays)} দিন
            </span>
          </div>

          <div>
            <h2>
              {remainingXp > 0
                ? 'আজকের লক্ষ্য পূরণ করতে আর একটু বাকি।'
                : 'আজকের লক্ষ্য পূরণ হয়েছে — অসাধারণ!'}
            </h2>
            <p className="hero__jp">毎日少しずつ · প্রতিদিন অল্প অল্প করে</p>
          </div>

          <div className="hero__goal">
            <ProgressRing value={goalPct} label="আজকের XP লক্ষ্য">
              <strong>{bn(goalPct)}%</strong>
              <span>XP</span>
            </ProgressRing>
            <div className="hero__goal-text">
              <strong className="tnum">
                {bn(todayXp)} / {bn(learner.dailyGoalXp)} XP
              </strong>
              <span className="bn">
                {remainingXp > 0
                  ? `আর ${bn(remainingXp)} XP পেলেই আজকের লক্ষ্য সম্পূর্ণ হবে।`
                  : 'লক্ষ্য ছাড়িয়ে গেছেন — চাইলে আরও অভ্যাস করতে পারেন।'}
              </span>
            </div>
          </div>

          <div className="hero__actions">
            <Link className="btn btn--primary" to="/learn">
              <IconPlay size={13} /> শেখা চালিয়ে যান
            </Link>
            <Link className="btn btn--ghost" to="/practice">
              অভ্যাস করুন <IconArrowRight size={14} />
            </Link>
          </div>
        </section>

        {/* -------------------------------------------------- today's plan */}
        <section className="card card--pad reveal" style={{ animationDelay: '60ms' }}>
          <div className="section-head">
            <h2>
              আজকের পরিকল্পনা<span className="section-head__jp">今日の予定</span>
            </h2>
            <Link to="/learn">সব দেখুন</Link>
          </div>

          <div className="plan-progress">
            <span className="bn">
              {bn(doneTasks.length)}/{bn(todayPlan.length)} সম্পন্ন
            </span>
            <div className="meter">
              <div className="meter__fill" style={{ width: `${planPct}%` }} />
            </div>
          </div>

          <div className="plan-list">
            {todayPlan.map((task) => {
              const done = doneTasks.includes(task.id)
              return (
                <button
                  key={task.id}
                  type="button"
                  className={`plan-item${done ? ' plan-item--done' : ''}`}
                  onClick={() => toggleTask(task.id)}
                  aria-pressed={done}
                >
                  <span className={`check${done ? ' check--done' : ''}`}>
                    {done ? <IconCheck size={13} /> : null}
                  </span>
                  <span className="plan-item__body">
                    <span className="plan-item__title bn">{task.title}</span>
                    <span className="plan-item__meta">
                      <span className="tag">{task.kind}</span>
                      <IconClock size={11} />
                      {bn(task.minutes)} মিনিট
                    </span>
                  </span>
                  <span className="plan-item__xp">+{bn(task.xp)}</span>
                </button>
              )
            })}
          </div>
        </section>
      </div>

      <div className="stat-row">
        <div className="stat">
          <span className="stat__value">
            {bn(learner.wordsLearned)}
            <small>শব্দ</small>
          </span>
          <span className="stat__label">মোট শেখা শব্দ</span>
        </div>
        <div className="stat">
          <span className="stat__value">
            {bn(learner.kanaMastered)}
            <small>/ {bn(learner.kanaTotal)}</small>
          </span>
          <span className="stat__label">কানা আয়ত্ত</span>
        </div>
        <div className="stat">
          <span className="stat__value">
            {bn(learner.minutesToday)}
            <small>মিনিট</small>
          </span>
          <span className="stat__label">আজ শেখা সময়</span>
        </div>
      </div>

      <div className="dash-grid dash-grid--split">
        {/* ------------------------------------------------- kana of the day */}
        <section className="card kana reveal" style={{ animationDelay: '90ms' }}>
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2>
              আজকের কানা<span className="section-head__jp">今日の仮名</span>
            </h2>
            <span className="soon">{kana.script}</span>
          </div>

          <div className="kana__stage">
            <div className="kana__glyph serif-jp" aria-label={`${kana.glyph} — ${kana.romaji}`}>
              {kana.glyph}
            </div>
            <div className="kana__info">
              <p className="kana__romaji">{kana.romaji}</p>
              <p className="kana__sound">{kana.sound}</p>
              <p className="kana__example">
                উদাহরণ: <b>{kana.example.word}</b> · {kana.example.meaning}
                <br />
                <span className="muted small">উচ্চারণ: {kana.example.reading}</span>
              </p>
            </div>
          </div>

          <div className="kana__nav">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setKanaIndex((index) => Math.max(0, index - 1))}
              disabled={kanaIndex === 0}
              aria-label="আগের কানা"
            >
              <IconArrowLeft size={15} />
            </button>
            <span className="bn small muted">
              {bn(kanaIndex + 1)} / {bn(kanaSet.length)}
            </span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setKanaIndex((index) => Math.min(kanaSet.length - 1, index + 1))}
              disabled={kanaIndex === kanaSet.length - 1}
              aria-label="পরের কানা"
            >
              <IconArrowRight size={15} />
            </button>
          </div>
        </section>

        {/* ------------------------------------------------ weekly activity */}
        <section className="card card--pad reveal" style={{ animationDelay: '120ms' }}>
          <div className="section-head">
            <h2>
              সাপ্তাহিক অগ্রগতি<span className="section-head__jp">一週間</span>
            </h2>
            <Link to="/progress">বিস্তারিত</Link>
          </div>

          <div className="chart" role="img" aria-label="শেষ সাত দিনের অর্জিত XP">
            {weeklyActivity.map((day) => {
              const value = day.today ? todayXp : day.xp
              const height = value === 0 ? 4 : Math.max(8, Math.round((value / chartMax) * 100))
              return (
                <div className="chart__col" key={day.label}>
                  <div className="chart__track">
                    <div
                      className={`chart__bar${value === 0 ? ' chart__bar--empty' : ''}${
                        day.today ? ' chart__bar--today' : ''
                      }`}
                      style={{ height: `${height}%` }}
                    />
                  </div>
                  <span className={`chart__label${day.today ? ' chart__label--today' : ''}`}>
                    {day.label}
                  </span>
                </div>
              )
            })}
          </div>

          <div className="row" style={{ marginTop: 10 }}>
            <span className="row__label">সর্বোচ্চ স্ট্রিক</span>
            <span className="row__value">{bn(learner.bestStreak)} দিন</span>
          </div>
          <div className="row">
            <span className="row__label">মোট অধ্যয়ন</span>
            <span className="row__value">
              {bn(Math.floor(learner.totalMinutes / 60))} ঘণ্টা {bn(learner.totalMinutes % 60)} মিনিট
            </span>
          </div>
        </section>
      </div>

      {/* ---------------------------------------------------- quick actions */}
      <section>
        <div className="section-head">
          <h2>
            দ্রুত শুরু<span className="section-head__jp">すぐに</span>
          </h2>
        </div>
        <div className="quick-grid">
          {quickActions.map((action) => (
            <Link key={action.id} to={action.href} className="quick">
              <span className="quick__icon">
                <IconSparkle size={15} />
              </span>
              <span className="quick__label">{action.label}</span>
              <span className="quick__sub">{action.sub}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------ continue learning */}
      <section className="card card--pad reveal">
        <div className="section-head">
          <h2>
            শেখা চালিয়ে যান<span className="section-head__jp">続き</span>
          </h2>
          <Link to="/learn">সব কোর্স</Link>
        </div>

        <div className="course-list">
          {courses.map((course) => {
            const progress = pct(course.done, course.total)
            return (
              <Link key={course.id} to={course.href} className="course">
                <span className="course__mark serif-jp">{course.glyph}</span>
                <span className="course__body">
                  <span className="course__title bn">
                    {course.title}
                    <span className="jp">{course.jp}</span>
                  </span>
                  <span className="course__meta">
                    <span className="meter" style={{ maxWidth: 120 }}>
                      <span className="meter__fill" style={{ width: `${progress}%` }} />
                    </span>
                    {bn(course.done)}/{bn(course.total)}
                  </span>
                </span>
                <span className="course__pct">{bn(progress)}%</span>
              </Link>
            )
          })}
        </div>
      </section>

      <div className="note">
        <IconGlobe size={15} />
        <span>
          Shohoj Nihongo সম্পূর্ণ বিনামূল্যে — লগইন নেই, বিজ্ঞাপন নেই, কোনো সাবস্ক্রিপশন নেই।
          অগ্রগতি এই ডিভাইসেই সংরক্ষিত থাকবে।
        </span>
      </div>

      <p className="footer-note">
        <span className="jp">日本語を、毎日少しずつ。</span>
        বাংলাভাষীদের জন্য সহজ জাপানি শেখা · Shohoj Nihongo
      </p>
    </div>
  )
}
