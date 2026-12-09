import { IconDownload, IconInfo, IconLibrary } from '../components/icons'
import { libraryShelves } from '../data/learning'

export function Library() {
  return (
    <div className="page">
      <header className="page-head">
        <div>
          <p className="page-head__eyebrow">
            <span className="jp">本棚</span> · রেফারেন্স
          </p>
          <h1>লাইব্রেরি</h1>
          <p className="page-head__sub bn">
            কানা চার্ট, শব্দতালিকা ও ব্যাকরণ নোট — এক জায়গায়, সবসময় হাতের কাছে।
          </p>
        </div>
      </header>

      <div className="chip-row">
        <span className="chip chip--on">সব</span>
        <span className="chip">কানা</span>
        <span className="chip">শব্দ</span>
        <span className="chip">ব্যাকরণ</span>
        <span className="chip">কাঞ্জি</span>
      </div>

      <section>
        <div className="section-head">
          <h2>
            সংগ্রহ<span className="section-head__jp">資料</span>
          </h2>
        </div>
        <div className="tile-grid">
          {libraryShelves.map((item) => (
            <article key={item.id} className="tile">
              <span className="tile__jp">{item.jp}</span>
              <span className="tile__title">{item.title}</span>
              <span className="tile__desc bn">{item.desc}</span>
              <span className="tile__foot">
                <IconLibrary size={13} />
                {item.count}
              </span>
            </article>
          ))}
        </div>
      </section>

      <section className="card card--pad">
        <div className="section-head">
          <h2>
            অফলাইনে পড়ুন<span className="section-head__jp">オフライン</span>
          </h2>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <span className="quick__icon" style={{ flex: '0 0 auto' }}>
            <IconDownload size={15} />
          </span>
          <p className="bn small muted" style={{ lineHeight: 1.75 }}>
            এই অ্যাপটি মোবাইলে ইনস্টল করা যায়। ইনস্টল করলে লাইব্রেরি ও পাঠ অফলাইনেও খোলা যাবে —
            ইন্টারনেট ছাড়াই শেখা চালিয়ে যেতে পারবেন।
          </p>
        </div>
      </section>

      <div className="note">
        <IconInfo size={15} />
        <span>সামগ্রীর বিস্তারিত পাতা (চার্ট, শব্দতালিকা) পরের ধাপে যোগ করা হবে।</span>
      </div>
    </div>
  )
}
