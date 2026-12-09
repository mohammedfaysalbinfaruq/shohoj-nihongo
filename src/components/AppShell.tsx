import { useEffect } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  IconBook,
  IconChart,
  IconGlobe,
  IconHome,
  IconLibrary,
  IconSparkle,
  IconTarget,
} from './icons'

const NAV = [
  { to: '/', label: 'ড্যাশবোর্ড', jp: 'ホーム', Icon: IconHome, end: true },
  { to: '/learn', label: 'শিখুন', jp: '学ぶ', Icon: IconBook, end: false },
  { to: '/practice', label: 'অভ্যাস', jp: '練習', Icon: IconTarget, end: false },
  { to: '/library', label: 'লাইব্রেরি', jp: '本棚', Icon: IconLibrary, end: false },
  { to: '/progress', label: 'অগ্রগতি', jp: '進歩', Icon: IconChart, end: false },
]

export function AppShell() {
  const { pathname } = useLocation()

  // A new section should start at the top of the page on every route change.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname])

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand__mark" aria-hidden="true">
            日
          </span>
          <span className="brand__text">
            <span className="brand__name">Shohoj Nihongo</span>
            <span className="brand__jp">সহজ日本語</span>
          </span>
        </div>

        <nav aria-label="প্রধান নেভিগেশন">
          <p className="nav-label">শেখা</p>
          <ul className="nav-list">
            {NAV.map(({ to, label, jp, Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) => `nav-item${isActive ? ' nav-item--active' : ''}`}
                >
                  <Icon size={18} />
                  <span className="bn">{label}</span>
                  <span className="jp small muted" style={{ marginLeft: 'auto', fontSize: 10.5 }}>
                    {jp}
                  </span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="sidebar__foot">
          <div className="free-note">
            <p className="free-note__title">
              <IconGlobe size={14} />
              সবার জন্য বিনামূল্যে
            </p>
            <p className="bn">
              লগইন নেই, বিজ্ঞাপন নেই, কোনো সাবস্ক্রিপশন নেই। যা শিখবেন, সবই উন্মুক্ত।
            </p>
          </div>
          <p className="bn small muted" style={{ paddingInline: 4 }}>
            <IconSparkle size={12} style={{ verticalAlign: -2, marginRight: 5 }} />
            প্রতিদিন একটু একটু করে — 毎日少しずつ
          </p>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="topbar__brand">
            <span className="topbar__mark" aria-hidden="true">
              日
            </span>
            <div>
              <div className="topbar__title">Shohoj Nihongo</div>
              <div className="topbar__sub">সহজ日本語</div>
            </div>
          </div>
          <span className="badge-free">
            <IconGlobe size={12} />
            ফ্রি
          </span>
        </header>

        <main>
          <Outlet />
        </main>
      </div>

      <nav className="bottom-nav" aria-label="মোবাইল নেভিগেশন">
        {NAV.map(({ to, label, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `bottom-nav__item${isActive ? ' bottom-nav__item--active' : ''}`
            }
          >
            <Icon size={21} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
