import { useEffect, type ReactNode } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { LANGS, t } from './i18n'
import { CatalogPage, EnrollPage, HomePage, ProgramPage } from './pages/PublicPages'
import {
  AttendancePage,
  ChecklistPage,
  ConnectPage,
  CourseDashPage,
  CoursesPage,
  CredentialsPage,
  GradesPage,
  PaymentsPage,
  PortfolioPage,
  SchedulePage,
  StudentHome,
  SupportPage,
} from './pages/StudentPages'
import { MorePage } from './pages/MorePage'
import { CanvasPage } from './pages/CanvasPage'
import { VideosPage } from './pages/VideosPage'
import { JobsPage } from './pages/JobsPage'
import { AboutPage, ContactPage, EventsPage, StaffPage } from './pages/InfoPages'
import { CoursesCatalogPage, CredentialsCatalogPage, OutcomesPage } from './pages/AcademicPages'
import { DonorsPage, VolunteerPage } from './pages/CommunityPages'
import { GalleryPage } from './pages/GalleryPage'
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

type NavIconName = 'home' | 'courses' | 'connect' | 'support' | 'more' | 'programs' | 'enroll' | 'portal' | 'admin'

const NAV_ICON_PATHS: Record<NavIconName, ReactNode> = {
  home: (<><path d="M3.5 10.5 12 3.5l8.5 7" /><path d="M5.5 9.2V20h13V9.2" /><path d="M10 20v-5.5h4V20" /></>),
  courses: (<><path d="M12 6.5C10.2 5.2 7.8 4.6 4 4.6v13.6c3.8 0 6.2.6 8 1.9 1.8-1.3 4.2-1.9 8-1.9V4.6c-3.8 0-6.2.6-8 1.9Z" /><path d="M12 6.5v13.6" /></>),
  connect: (<><circle cx="9" cy="8.5" r="3.2" /><path d="M3.2 19.5c.6-3.3 2.9-5.2 5.8-5.2s5.2 1.9 5.8 5.2" /><circle cx="16.8" cy="9.3" r="2.5" /><path d="M16.2 14.4c2.4.1 4.1 1.8 4.6 4.6" /></>),
  support: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.6" /><path d="m6 6 3.4 3.4M18 6l-3.4 3.4M18 18l-3.4-3.4M6 18l3.4-3.4" /></>),
  more: (<><rect x="4" y="4" width="6.4" height="6.4" rx="1.8" /><rect x="13.6" y="4" width="6.4" height="6.4" rx="1.8" /><rect x="4" y="13.6" width="6.4" height="6.4" rx="1.8" /><rect x="13.6" y="13.6" width="6.4" height="6.4" rx="1.8" /></>),
  programs: (<><path d="M14.5 6.2a4 4 0 0 0-5.2 5.1L4 16.6a1.9 1.9 0 0 0 2.7 2.7l5.3-5.3a4 4 0 0 0 5.1-5.2l-2.4 2.4-2.3-.6-.6-2.3Z" /></>),
  enroll: (<><rect x="5" y="4.5" width="14" height="16" rx="2" /><path d="M9 4.5V3.2h6v1.3" /><path d="M8.8 11h6.4M8.8 15h4.4" /></>),
  portal: (<><circle cx="12" cy="8.2" r="3.6" /><path d="M4.8 20c.8-3.8 3.6-5.8 7.2-5.8s6.4 2 7.2 5.8" /></>),
  admin: (<><path d="M12 3.5 19 6v5.3c0 4.3-2.9 7.6-7 9.2-4.1-1.6-7-4.9-7-9.2V6Z" /><path d="m9.2 12 2 2 3.8-4" /></>),
}

function NavIcon({ name }: { name: NavIconName }) {
  return (
    <span className="bn-ico" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        {NAV_ICON_PATHS[name]}
      </svg>
    </span>
  )
}

function BottomTab({ to, end, icon, label }: { to: string; end?: boolean; icon: NavIconName; label: string }) {
  return (
    <NavLink to={to} end={end} className={({ isActive }) => `bn-tab${isActive ? ' active' : ''}`}>
      <NavIcon name={icon} />
      <span className="bn-label">{label}</span>
    </NavLink>
  )
}

function roleFromPath(pathname: string): Role | null {
  if (pathname === '/student' || pathname.startsWith('/student/')) return 'student'
  if (pathname === '/instructor' || pathname.startsWith('/instructor/')) return 'instructor'
  if (pathname === '/admin' || pathname.startsWith('/admin/')) return 'admin'
  if (pathname === '/employer' || pathname.startsWith('/employer/')) return 'employer'
  return null
}

function Shell() {
  const { state, setLang, setRole, reset } = useStore()
  const lang = state.lang
  const location = useLocation()
  const navigate = useNavigate()
  const studentNav = location.pathname.startsWith('/student')
  const pathRole = roleFromPath(location.pathname)
  const activeRole: Role = pathRole ?? state.role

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
              className={`role-chip ${activeRole === role ? 'active' : ''}`}
              aria-pressed={activeRole === role}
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
          <NavLink to="/about">{lang === 'zh' ? '關於' : lang === 'es' ? 'Nosotros' : 'About'}</NavLink>
          <NavLink to="/gallery">{lang === 'zh' ? '照片集' : lang === 'es' ? 'Galería' : 'Gallery'}</NavLink>
          <NavLink to="/student">{t(lang, 'navPortal')}</NavLink>
          <NavLink to="/instructor">{t(lang, 'roleInstructor')}</NavLink>
          <NavLink to="/admin">{t(lang, 'roleAdmin')}</NavLink>
          <NavLink to="/employer">{t(lang, 'roleEmployer')}</NavLink>
          <NavLink to="/events">{lang === 'zh' ? '活動' : lang === 'es' ? 'Eventos' : 'Events'}</NavLink>
          <NavLink to="/staff">{lang === 'zh' ? '師資與董事' : lang === 'es' ? 'Personal' : 'Staff'}</NavLink>
          <NavLink to="/contact">{lang === 'zh' ? '聯絡' : lang === 'es' ? 'Contacto' : 'Contact'}</NavLink>
          <NavLink to="/courses">{lang === 'zh' ? '課程' : lang === 'es' ? 'Cursos' : 'Courses'}</NavLink>
          <NavLink to="/credentials">{lang === 'zh' ? '證照' : lang === 'es' ? 'Credenciales' : 'Credentials'}</NavLink>
          <NavLink to="/outcomes">{lang === 'zh' ? '就業成果' : lang === 'es' ? 'Resultados' : 'Outcomes'}</NavLink>
          <NavLink to="/donors">{lang === 'zh' ? '捐助者' : lang === 'es' ? 'Donantes' : 'Donors'}</NavLink>
          <NavLink to="/volunteer">{lang === 'zh' ? '志工' : lang === 'es' ? 'Voluntariado' : 'Volunteer'}</NavLink>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/programs" element={<CatalogPage />} />
        <Route path="/programs/:id" element={<ProgramPage />} />
        <Route path="/enroll" element={<EnrollPage />} />
        <Route path="/gallery" element={<GalleryPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/staff" element={<StaffPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/courses" element={<CoursesCatalogPage />} />
        <Route path="/credentials" element={<CredentialsCatalogPage />} />
        <Route path="/outcomes" element={<OutcomesPage />} />
        <Route path="/donors" element={<DonorsPage />} />
        <Route path="/volunteer" element={<VolunteerPage />} />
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
        <Route path="/student/videos" element={<VideosPage />} />
        <Route path="/instructor" element={<InstructorPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/employer" element={<EmployerPage />} />
        <Route path="/employer/:id" element={<GraduatePage />} />
      </Routes>

      {studentNav ? (
        <nav className="bottom-nav" aria-label={t(lang, 'navPortal')}>
          <BottomTab to="/student" end icon="home" label={t(lang, 'portalHome')} />
          <BottomTab to="/student/courses" icon="courses" label={t(lang, 'portalCourses')} />
          <BottomTab to="/student/connect" icon="connect" label={t(lang, 'portalConnect')} />
          <BottomTab to="/student/support" icon="support" label={t(lang, 'portalSupport')} />
          <BottomTab to="/student/more" icon="more" label={t(lang, 'moreNav')} />
        </nav>
      ) : (
        <nav className="bottom-nav">
          <BottomTab to="/" end icon="home" label={t(lang, 'navHome')} />
          <BottomTab to="/programs" icon="programs" label={t(lang, 'navPrograms')} />
          <BottomTab to="/enroll" icon="enroll" label={t(lang, 'navEnroll')} />
          <BottomTab to="/student" icon="portal" label={t(lang, 'navPortal')} />
          <BottomTab to="/admin" icon="admin" label={t(lang, 'roleAdmin')} />
        </nav>
      )}

      <footer className="footer">
        <div className="footer-inner">
          <p>{t(lang, 'footerNote')}</p>
          <nav className="footer-links" aria-label="Site">
            <Link to="/about">{lang === 'zh' ? '關於' : lang === 'es' ? 'Nosotros' : 'About'}</Link>
            <Link to="/programs">{lang === 'zh' ? '學程' : lang === 'es' ? 'Programas' : 'Programs'}</Link>
            <Link to="/courses">{lang === 'zh' ? '課程' : lang === 'es' ? 'Cursos' : 'Courses'}</Link>
            <Link to="/credentials">{lang === 'zh' ? '證照' : lang === 'es' ? 'Credenciales' : 'Credentials'}</Link>
            <Link to="/outcomes">{lang === 'zh' ? '就業成果' : lang === 'es' ? 'Resultados' : 'Outcomes'}</Link>
            <Link to="/events">{lang === 'zh' ? '活動' : lang === 'es' ? 'Eventos' : 'Events'}</Link>
            <Link to="/staff">{lang === 'zh' ? '師資與董事' : lang === 'es' ? 'Personal' : 'Staff'}</Link>
            <Link to="/volunteer">{lang === 'zh' ? '志工' : lang === 'es' ? 'Voluntariado' : 'Volunteer'}</Link>
            <Link to="/donors">{lang === 'zh' ? '捐助者' : lang === 'es' ? 'Donantes' : 'Donors'}</Link>
            <Link to="/gallery">{lang === 'zh' ? '照片集' : lang === 'es' ? 'Galería' : 'Gallery'}</Link>
            <Link to="/contact">{lang === 'zh' ? '聯絡' : lang === 'es' ? 'Contacto' : 'Contact'}</Link>
          </nav>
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
