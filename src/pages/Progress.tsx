import { IconCheck, IconFlame, IconInfo } from '../components/icons'
import { learner, milestones, progressStats } from '../data/learning'
import { bn, pct } from '../lib/format'

const skills = [
  { id: 'kana', label: 'কানা', done: learner.kanaMastered, total: learner.kanaTotal },
  { id: 'vocab', label: 'শব্দভাণ্ডার', done: learner.wordsLearned, total: 420 },
  { id: 'lessons', label: 'পাঠ', done: learner.lessonsDone, total: learner.lessonsTotal },
]

export function Progress() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">
            <span className="jp">進歩</span> · {bn(learner.level)} স্তর
          </p>
          <h1>অগ্রগতি</h1>
          <p className="page-head__sub bn">ছোট ছোট ধাপগুলো একসাথে যোগ হলে বড় পরিবর্তন হয়।</p>
        </div>
      </header>

      <section className="card card--ink" style={{ padding: 20 }}>
        <div className="hero__top">
          <span className="hero__kicker">
            <IconFlame size={13} /> চলমান স্ট্রিক
          </span>
          <span className="streak-pill">{bn(learner.bestStreak)} সর্বোচ্চ</span>
        </div>
        <p style={{ marginTop: 10, fontSize: 30, fontWeight: 600, color: '#fbf7f1' }}>
          {bn(learner.streakDays)} <span style={{ fontSize: 15, fontWeight: 500 }}>দিন</span>
        </p>
        <p className="bn small" style={{ color: 'rgba(247, 243, 236, 0.62)' }}>
          আজও একটু শিখলে স্ট্রিক বজায় থাকবে।
        </p>
      </section>

      <div className="stat-row">
        {progressStats.map((stat) => (
          <div className="stat" key={stat.label}>
            <span className="stat__value">
              {bn(stat.value)}
              <small>{stat.suffix}</small>
            </span>
            <span className="stat__label">{stat.label}</span>
          </div>
        ))}
      </div>

      <section className="card card--pad">
        <div className="section-head">
          <h2>
            দক্ষতা<span className="section-head__jp">技能</span>
          </h2>
        </div>
        {skills.map((skill) => {
          const value = pct(skill.done, skill.total)
          return (
            <div key={skill.id} style={{ padding: '9px 0' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 12.5,
                  marginBottom: 6,
                }}
              >
                <span className="bn">{skill.label}</span>
                <span className="muted tnum">
                  {bn(skill.done)}/{bn(skill.total)} · {bn(value)}%
                </span>
              </div>
              <div className="meter">
                <div className="meter__fill" style={{ width: `${value}%` }} />
              </div>
            </div>
          )
        })}
      </section>

      <section className="card card--pad">
        <div className="section-head">
          <h2>
            অর্জন<span className="section-head__jp">実績</span>
          </h2>
        </div>
        <div className="plan-list">
          {milestones.map((milestone) => (
            <div
              key={milestone.id}
              className={`plan-item${milestone.done ? '' : ' plan-item--done'}`}
            >
              <span className={`check${milestone.done ? ' check--done' : ''}`}>
                {milestone.done ? <IconCheck size={13} /> : null}
              </span>
              <span className="plan-item__body">
                <span className="plan-item__title bn">{milestone.title}</span>
                <span className="plan-item__meta">
                  <span className="tag">{milestone.jp}</span>
                  {milestone.desc}
                </span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="note">
        <IconInfo size={15} />
        <span>
          বিস্তারিত পরিসংখ্যান ও সাপ্তাহিক রিপোর্ট পরের ধাপে যোগ হবে। সব তথ্য আপনার ডিভাইসেই থাকবে।
        </span>
      </div>
    </div>
  )
}
