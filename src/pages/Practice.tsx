import { IconClock, IconInfo, IconTarget } from '../components/icons'
import { practiceModes } from '../data/learning'
import { bn } from '../lib/format'

export function Practice() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">
            <span className="jp">練習</span> · দৈনিক ড্রিল
          </p>
          <h1>অভ্যাস</h1>
          <p className="page-head__sub bn">
            যা শিখেছেন তা মনে রাখার সবচেয়ে সহজ উপায় — ছোট ছোট অনুশীলন।
          </p>
        </div>
      </header>

      <section>
        <div className="section-head">
          <h2>
            অনুশীলনের ধরন<span className="section-head__jp">練習方法</span>
          </h2>
          <span className="soon">
            <IconClock size={11} /> শীঘ্রই
          </span>
        </div>
        <div className="tile-grid">
          {practiceModes.map((mode) => (
            <article key={mode.id} className="tile">
              <span className="tile__jp">{mode.jp}</span>
              <span className="tile__title">{mode.title}</span>
              <span className="tile__desc bn">{mode.desc}</span>
              <span className="tile__foot">
                <IconTarget size={13} />
                প্রায় {bn(mode.minutes)} মিনিট
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="card card--pad">
        <div className="section-head">
          <h2>
            আজকের রিভিশন তালিকা<span className="section-head__jp">復習</span>
          </h2>
        </div>
        <div className="row">
          <span className="row__label">হিরাগানা — প্রথম ২০টি অক্ষর</span>
          <span className="row__value">২০ কার্ড</span>
        </div>
        <div className="row">
          <span className="row__label">অভিবাদন — ১০টি শব্দ</span>
          <span className="row__value">১০ কার্ড</span>
        </div>
        <div className="row">
          <span className="row__label">পার্টিকেল — は / が / を</span>
          <span className="row__value">১৫ প্রশ্ন</span>
        </div>
      </section>

      <div className="note">
        <IconInfo size={15} />
        <span>
          ইন্টারঅ্যাকটিভ কুইজ ও ফ্ল্যাশকার্ড পরের ধাপে আসছে। কোনো অভ্যাসই লক করা থাকবে না —
          সবকিছু সবসময় বিনামূল্যে।
        </span>
      </div>
    </div>
  )
}
