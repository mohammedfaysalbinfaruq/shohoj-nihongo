import { Link } from 'react-router-dom'
import { IconArrowRight, IconBook, IconHeadphones, IconInfo, IconPen } from '../components/icons'
import { courses, learner } from '../data/learning'
import { bn, pct } from '../lib/format'

const modules = [
  {
    id: 'hiragana',
    jp: 'ひらがな',
    glyph: 'あ',
    title: 'হিরাগানা',
    desc: 'জাপানি লেখার প্রথম ধাপ — ৪৬টি মৌলিক অক্ষর।',
    lessons: 46,
    done: 32,
    Icon: IconPen,
  },
  {
    id: 'katakana',
    jp: 'カタカナ',
    glyph: 'ア',
    title: 'কাতাকানা',
    desc: 'বিদেশি শব্দ ও নাম লেখার অক্ষরমালা।',
    lessons: 46,
    done: 14,
    Icon: IconPen,
  },
  {
    id: 'vocab',
    jp: '単語',
    glyph: '語',
    title: 'শব্দভাণ্ডার',
    desc: 'দৈনন্দিন জীবনের প্রয়োজনীয় শব্দ, বাংলা অর্থসহ।',
    lessons: 120,
    done: 38,
    Icon: IconBook,
  },
  {
    id: 'grammar',
    jp: '文法',
    glyph: '文',
    title: 'ব্যাকরণ',
    desc: 'は, が, を — সহজ বাক্য গঠনের নিয়ম।',
    lessons: 48,
    done: 9,
    Icon: IconBook,
  },
  {
    id: 'listening',
    jp: '聴解',
    glyph: '聞',
    title: 'শ্রবণ',
    desc: 'ধীর গতির সংলাপ শুনে অর্থ বোঝার অভ্যাস।',
    lessons: 30,
    done: 4,
    Icon: IconHeadphones,
  },
  {
    id: 'reading',
    jp: '読解',
    glyph: '読',
    title: 'পঠন',
    desc: 'ছোট অনুচ্ছেদ পড়ে প্রশ্নের উত্তর দেওয়া।',
    lessons: 24,
    done: 0,
    Icon: IconBook,
  },
]

export function Learn() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">
            <span className="jp">学ぶ</span> · {bn(learner.level)} {learner.levelJp}
          </p>
          <h1>শিখুন</h1>
          <p className="page-head__sub bn">
            ধাপে ধাপে সাজানো পাঠ — নিজের গতিতে এগিয়ে যান, কোনো তাড়া নেই।
          </p>
        </div>
      </header>

      <section className="card card--pad">
        <div className="section-head">
          <h2>
            চলমান কোর্স<span className="section-head__jp">進行中</span>
          </h2>
        </div>
        <div className="course-list">
          {courses.map((course) => {
            const progress = pct(course.done, course.total)
            return (
              <div key={course.id} className="course">
                <span className="course__mark serif-jp">{course.glyph}</span>
                <span className="course__body">
                  <span className="course__title bn">
                    {course.title}
                    <span className="jp">{course.jp}</span>
                  </span>
                  <span className="course__meta">
                    <span className="meter" style={{ maxWidth: 140 }}>
                      <span className="meter__fill" style={{ width: `${progress}%` }} />
                    </span>
                    {bn(course.done)}/{bn(course.total)} পাঠ
                  </span>
                </span>
                <span className="course__pct">{bn(progress)}%</span>
              </div>
            )
          })}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>
            সব মডিউল<span className="section-head__jp">全課程</span>
          </h2>
        </div>
        <div className="tile-grid">
          {modules.map(({ id, jp, glyph, title, desc, lessons, done, Icon }) => (
            <article key={id} className="tile">
              <span className="tile__jp">
                {jp} · {glyph}
              </span>
              <span className="tile__title">{title}</span>
              <span className="tile__desc bn">{desc}</span>
              <span className="tile__foot">
                <Icon size={13} />
                {bn(done)}/{bn(lessons)} পাঠ
              </span>
            </article>
          ))}
        </div>
      </section>

      <div className="note">
        <IconInfo size={15} />
        <span>
          পাঠের ভেতরের অনুশীলন (ফ্ল্যাশকার্ড, কুইজ ও অডিও) পরের ধাপে যোগ হবে। এখন কাঠামো ও
          ড্যাশবোর্ড প্রস্তুত।
        </span>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <Link to="/practice" className="btn btn--outline">
          অভ্যাসে যান <IconArrowRight size={14} />
        </Link>
      </div>
    </div>
  )
}
