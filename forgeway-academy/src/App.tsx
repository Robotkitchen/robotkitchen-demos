import { useEffect } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { LANGS, t } from './i18n'
import { CatalogPage, EnrollPage, HomePage, ProgramPage } from './pages/PublicPages'
import {
  AttendancePage,
  CanvasPage,
  ChecklistPage,
  ConnectPage,
  CourseDashPage,
  CoursesPage,
  CredentialsPage,
  GradesPage,
  JobsPage,
  PaymentsPage,
  PortfolioPage,
  SchedulePage,
  StudentHome,
  SupportPage,
} from './pages/StudentPages'
import { MorePage } from './pages/MorePage'
import { AdminPage, EmployerPage, GraduatePage, InstructorPage } from './pages/StaffPages'
import { useStore } from './store'
import type { Role } from './types'
import './index.css'

const ROLES: Role[] = ['visitor', 'student', 'instructor', 'admin', 'employer']

function rolePath(role: Role) {
  if (role === 'student') return '/student'
  if (role === 'instructor') return '/instructor'
  if (role === 'admin') return '/admin'
  if (role === 'employer') return '/employer'
  return '/'
}

function Shell() {
  const { state, setLang, setRole, reset } = useStore()
  const lang = state.lang
  const location = useLocation()
  const navigate = useNavigate()
  const studentNav = location.pathname.startsWith('/student')

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [location.pathname])

  return (
    <div className="app-shell">
      <div className="sample-banner">{t(lang, 'demoBanner')}</div>
      <header className="topbar">
        <div className="topbar-inner">
          <NavLink className="brand" to="/">
            <div className="brand-mark">FW</div>
            <div>
              <strong>{t(lang, 'brand')}</strong>
              <span>{t(lang, 'brandSub')}</span>
            </div>
          </NavLink>
          <div className="top-tools">
            <div className="lang-switch" aria-label={t(lang, 'langLabel')}>
              {LANGS.map((item) => (
                <button
                  key={item.id}
                  className={`lang-chip ${state.lang === item.id ? 'active' : ''}`}
                  type="button"
                  onClick={() => setLang(item.id)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="role-row" aria-label={t(lang, 'roleLabel')}>
          {ROLES.map((role) => (
            <button
              key={role}
              className={`role-chip ${state.role === role ? 'active' : ''}`}
              type="button"
              onClick={() => {
                setRole(role)
                navigate(rolePath(role))
              }}
            >
              {t(lang, role === 'visitor' ? 'roleVisitor' : role === 'student' ? 'roleStudent' : role === 'instructor' ? 'roleInstructor' : role === 'admin' ? 'roleAdmin' : 'roleEmployer')}
            </button>
          ))}
        </div>
        <nav className="nav-row topbar-inner">
          <NavLink to="/" end>{t(lang, 'navHome')}</NavLink>
          <NavLink to="/programs">{t(lang, 'navPrograms')}</NavLink>
          <NavLink to="/enroll">{t(lang, 'navEnroll')}</NavLink>
          <NavLink to="/student">{t(lang, 'navPortal')}</NavLink>
          <NavLink to="/instructor">{t(lang, 'roleInstructor')}</NavLink>
          <NavLink to="/admin">{t(lang, 'roleAdmin')}</NavLink>
          <NavLink to="/employer">{t(lang, 'roleEmployer')}</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/programs" element={<CatalogPage />} />
        <Route path="/programs/:id" element={<ProgramPage />} />
        <Route path="/enroll" element={<EnrollPage />} />
        <Route path="/student" element={<StudentHome />} />
        <Route path="/student/checklist" element={<ChecklistPage />} />
        <Route path="/student/courses" element={<CoursesPage />} />
        <Route path="/student/courses/:id" element={<CourseDashPage />} />
        <Route path="/student/attendance" element={<AttendancePage />} />
        <Route path="/student/schedule" element={<SchedulePage />} />
        <Route path="/student/grades" element={<GradesPage />} />
        <Route path="/student/credentials" element={<CredentialsPage />} />
        <Route path="/student/connect" element={<ConnectPage />} />
        <Route path="/student/support" element={<SupportPage />} />
        <Route path="/student/portfolio" element={<PortfolioPage />} />
        <Route path="/student/canvas" element={<CanvasPage />} />
        <Route path="/student/payments" element={<PaymentsPage />} />
        <Route path="/student/jobs" element={<JobsPage />} />
        <Route path="/student/more" element={<MorePage />} />
        <Route path="/instructor" element={<InstructorPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/employer" element={<EmployerPage />} />
        <Route path="/employer/:id" element={<GraduatePage />} />
      </Routes>

      {studentNav ? (
        <nav className="bottom-nav">
          <NavLink to="/student" end className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'portalHome')}</NavLink>
          <NavLink to="/student/courses" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'portalCourses')}</NavLink>
          <NavLink to="/student/connect" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'portalConnect')}</NavLink>
          <NavLink to="/student/support" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'portalSupport')}</NavLink>
          <NavLink to="/student/more" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'moreNav')}</NavLink>
        </nav>
      ) : (
        <nav className="bottom-nav">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'navHome')}</NavLink>
          <NavLink to="/programs" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'navPrograms')}</NavLink>
          <NavLink to="/enroll" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'navEnroll')}</NavLink>
          <NavLink to="/student" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'navPortal')}</NavLink>
          <NavLink to="/admin" className={({ isActive }) => (isActive ? 'active' : '')}>{t(lang, 'roleAdmin')}</NavLink>
        </nav>
      )}

      <footer className="footer">
        <div className="footer-inner">
          <p>{t(lang, 'footerNote')}</p>
          <p>
            <a href="https://robotkitchen.us" target="_blank" rel="noreferrer">{t(lang, 'footerCredit')}</a>
          </p>
          <button className="btn-ghost" type="button" onClick={reset}>
            {t(lang, 'resetDemo')}
          </button>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return <Shell />
}
