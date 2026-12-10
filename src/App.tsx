import { Link, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { Dashboard } from './pages/Dashboard'
import { Learn } from './pages/Learn'
import { Practice } from './pages/Practice'
import { Library } from './pages/Library'
import { Reader } from './pages/Reader'
import { Progress } from './pages/Progress'

function NotFound() {
  return (
    <div className="page">
      <div className="card card--pad" style={{ textAlign: 'center', padding: '48px 20px' }}>
        <p className="serif-jp" style={{ fontSize: 34, marginBottom: 8 }}>
          404
        </p>
        <h1 style={{ fontSize: 18 }}>পাতাটি খুঁজে পাওয়া যায়নি</h1>
        <p className="bn muted" style={{ marginTop: 6, fontSize: 13 }}>
          ফিরে গিয়ে আবার চেষ্টা করুন।
        </p>
        <Link to="/" className="btn btn--primary" style={{ marginTop: 18 }}>
          ড্যাশবোর্ডে ফিরুন
        </Link>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="learn" element={<Learn />} />
        <Route path="practice" element={<Practice />} />
        <Route path="library" element={<Library />} />
        <Route path="library/book/:bookId" element={<Reader />} />
        <Route path="progress" element={<Progress />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
