import { useEffect } from 'react'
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
