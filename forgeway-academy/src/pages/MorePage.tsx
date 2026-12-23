import { Link } from 'react-router-dom'
import { t } from '../i18n'
import { useStore } from '../store'

export function MorePage() {
  const { state } = useStore()
  const lang = state.lang
  const links = [
    ['/student/checklist', t(lang, 'portalChecklist')],
    ['/student/attendance', t(lang, 'portalAttendance')],
    ['/student/schedule', t(lang, 'portalSchedule')],
    ['/student/payments', t(lang, 'hubPayments')],
    ['/student/jobs', t(lang, 'hubJobs')],
    ['/student/grades', t(lang, 'portalGrades')],
    ['/student/credentials', t(lang, 'portalCredentials')],
    ['/student/canvas', t(lang, 'portalCanvas')],
    ['/programs', t(lang, 'navPrograms')],
    ['/enroll', t(lang, 'navEnroll')],
    ['/instructor', lang === 'zh' ? '講師端' : lang === 'es' ? 'Lado del instructor' : 'Instructor side'],
    ['/student/videos', lang === 'zh' ? '影片與教學' : lang === 'es' ? 'Videos y tutoriales' : 'Videos & tutorials'],
  ] as const
  return (
    <div className="page">
      <h1>{t(lang, 'moreNav')}</h1>
      <div className="cards">
        {links.map(([to, label]) => (
          <Link className="card" key={to} to={to}>{label}</Link>
        ))}
      </div>
    </div>
  )
}
