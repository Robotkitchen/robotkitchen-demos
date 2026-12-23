import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ASSIGNMENTS,
  ATTENDANCE_LOG,
  CHECKLIST_LABELS,
  CLUBS,
  COLLABORATORS,
  COURSES,
  EVENTS,
  KB,
  NEWS,
  SCHEDULE,
} from '../data/portal'
import { programById } from '../data/programs'
import { t } from '../i18n'
import { useStore } from '../store'
import type { TaskStatus } from '../types'

function NeedEnroll() {
  const { state, loadSample } = useStore()
  const lang = state.lang
  return (
    <div className="page">
      <h1>{t(lang, 'portalHome')}</h1>
      <p>{t(lang, 'notEnrolled')}</p>
      <div className="actions">
        <Link className="btn" to="/enroll">{t(lang, 'startEnroll')}</Link>
        <button className="btn-teal" type="button" onClick={loadSample}>{t(lang, 'loadSample')}</button>
      </div>
    </div>
  )
}

function ticketStatusLabel(lang: 'en' | 'zh' | 'es', status: string) {
  if (status === 'waiting') return t(lang, 'ticketStatusWaiting')
  if (status === 'closed') return t(lang, 'ticketStatusClosed')
  return t(lang, 'ticketStatusOpen')
}

export function StudentHome() {
  const { state } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  const program = programById(state.student.programId)
  const doneTasks = state.checklist.filter((task) => task.status === 'done')
  const nextTask = state.checklist.find((task) => task.status !== 'done')
  const lateItems = ASSIGNMENTS.filter((item) => item.status === 'late')
  const nextAssignment = ASSIGNMENTS.find((item) => item.status === 'upcoming')
  const nextClass = SCHEDULE[0]
  const openTicket = state.tickets.find((ticket) => ticket.status !== 'closed')
  const hubs = [
    ['/student/checklist', t(lang, 'hubTasks')],
    ['/student/schedule', t(lang, 'hubSchedule')],
    ['/student/payments', t(lang, 'hubPayments')],
    ['/student/grades', t(lang, 'hubGrades')],
    ['/student/attendance', t(lang, 'hubAttendance')],
    ['/student/portfolio', t(lang, 'hubPortfolio')],
    ['/student/jobs', t(lang, 'hubJobs')],
    ['/student/support', t(lang, 'hubHelp')],
  ] as const
  return (
    <div className="page">
      <span className="tag">{t(lang, 'sampleTag')}</span>
      <h1>{t(lang, 'welcomeBack')}, {state.student.firstName}</h1>
      <p className="lead">{t(lang, 'oneAppLead')}</p>
      <p className="muted">{program?.name[lang]} · {state.student.startTerm}</p>

      <section className="section">
        <h2>{t(lang, 'progressGlance')}</h2>
        <div className="progress-grid">
          <div className="panel progress-done">
            <h3>{t(lang, 'progressDone')}</h3>
            <p><b>{doneTasks.length}</b> {t(lang, 'hubTasks')}</p>
            <p>{state.paid ? t(lang, 'paymentPaid') : t(lang, 'paymentDue')}</p>
            <p>{state.canvasSynced ? t(lang, 'canvasDone') : t(lang, 'canvasTitle')}</p>
          </div>
          <div className="panel progress-next">
            <h3>{t(lang, 'progressNext')}</h3>
            <p><b>{t(lang, 'nextClass')}</b><br />{nextClass.day[lang]} · {nextClass.title[lang]}</p>
            {nextTask ? <p><b>{t(lang, 'nextTask')}</b><br />{CHECKLIST_LABELS[nextTask.id][lang]}</p> : null}
            {nextAssignment ? <p><b>{t(lang, 'nextAssignment')}</b><br />{nextAssignment.title[lang]}</p> : null}
          </div>
          <div className="panel progress-late">
            <h3>{t(lang, 'progressLate')}</h3>
            {lateItems.length === 0 ? <p>{t(lang, 'nothingLate')}</p> : lateItems.map((item) => (
              <p key={item.id}><b>{item.title[lang]}</b><br />{item.due}</p>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <h2>{t(lang, 'oneAppTitle')}</h2>
        <div className="hub-grid">
          {hubs.map(([to, label]) => (
            <Link className="hub-tile" key={to} to={to}>{label}</Link>
          ))}
        </div>
      </section>

      <section className="section panel">
        <h2>{t(lang, 'helpTitle')}</h2>
        <p>{t(lang, 'helpLead')}</p>
        <div className="two">
          <div>
            <h3>{t(lang, 'advisorName')}</h3>
            <p>{t(lang, 'advisorRole')}</p>
            <p>{t(lang, 'advisorEmail')}<br />{t(lang, 'advisorPhone')}</p>
            <p className="muted">{t(lang, 'advisorHours')}</p>
          </div>
          <div>
            <h3>{t(lang, 'instructorName')}</h3>
            <p>{t(lang, 'instructorEmail')}<br />{t(lang, 'instructorPhone')}</p>
            <p className="muted">{t(lang, 'instructorHours')}</p>
          </div>
        </div>
        {openTicket ? (
          <p><b>{openTicket.subject}</b> · {ticketStatusLabel(lang, openTicket.status)}</p>
        ) : (
          <p>{t(lang, 'noTickets')}</p>
        )}
        <Link className="btn" to="/student/support">{t(lang, 'openHelp')}</Link>
      </section>
    </div>
  )
}

export function ChecklistPage() {
  const { state, setTask } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  const groups = [
    ['admission', t(lang, 'groupAdmission')],
    ['aid', t(lang, 'groupAid')],
    ['scholarship', t(lang, 'groupScholarship')],
  ] as const
  const statusLabel = (status: TaskStatus) =>
    status === 'done' ? t(lang, 'statusDone') : status === 'progress' ? t(lang, 'statusProgress') : t(lang, 'statusTodo')
  return (
    <div className="page">
      <h1>{t(lang, 'checklistTitle')}</h1>
      <p className="lead">{t(lang, 'checklistLead')}</p>
      {groups.map(([group, label]) => (
        <section className="section" key={group}>
          <h2>{label}</h2>
          <div className="cards">
            {state.checklist.filter((task) => task.group === group).map((task) => (
              <div className="card" key={task.id}>
                <h3>{CHECKLIST_LABELS[task.id][lang]}</h3>
                <p className={`status-${task.status}`}>{statusLabel(task.status)}</p>
                <div className="row-actions">
                  <button className="mini" type="button" onClick={() => setTask(task.id, 'progress')}>{t(lang, 'markProgress')}</button>
                  <button className="mini" type="button" onClick={() => setTask(task.id, 'done')}>{t(lang, 'markDone')}</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}

export function CoursesPage() {
  const { state } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'portalCourses')}</h1>
      <p className="lead">{t(lang, 'canvasHint')}</p>
      <div className="cards">
        {COURSES.map((course) => (
          <Link className="card program-card" key={course.id} to={`/student/courses/${course.id}`}>
            <span className="tag">{course.canvas}</span>
            <h3>{course.title[lang]}</h3>
            <div className="ring-wrap">
              <div className="ring" style={{ ['--p' as string]: course.progress }}><span>{course.progress}%</span></div>
              <div>
                <p>{course.code}</p>
                <p className="muted">{course.instructor}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function CourseDashPage() {
  const { id } = useParams()
  const { state } = useStore()
  const lang = state.lang
  const course = COURSES.find((item) => item.id === id)
  if (!state.enrolled) return <NeedEnroll />
  if (!course) return <div className="page"><p>{t(lang, 'noResults')}</p></div>
  const upcoming = ASSIGNMENTS.filter((item) => item.courseId === course.id && item.status === 'upcoming')
  const late = ASSIGNMENTS.filter((item) => item.courseId === course.id && item.status === 'late')
  return (
    <div className="page">
      <Link to="/student/courses">{t(lang, 'portalCourses')}</Link>
      <h1>{t(lang, 'courseDash')}</h1>
      <div className="panel">
        <div className="ring-wrap">
          <div className="ring" style={{ ['--p' as string]: course.progress }}><span>{course.progress}%</span></div>
          <div>
            <h2>{course.title[lang]}</h2>
            <p>{course.code} · {course.canvas}</p>
            <p className="muted">{t(lang, 'progress')}</p>
          </div>
        </div>
        <p>{t(lang, 'canvasHint')}</p>
        <button className="btn-ghost" type="button">{t(lang, 'openCanvas')}</button>
      </div>
      <section className="section">
        <h2>{t(lang, 'upcomingWork')}</h2>
        {upcoming.map((item) => <div className="card" key={item.id}><b>{item.title[lang]}</b><p className="muted">{item.due}</p></div>)}
      </section>
      <section className="section">
        <h2>{t(lang, 'lateWork')}</h2>
        {late.length === 0 ? <p>{t(lang, 'noLate')}</p> : late.map((item) => <div className="card" key={item.id}><b>{item.title[lang]}</b><p className="muted">{item.due}</p></div>)}
      </section>
    </div>
  )
}

export function AttendancePage() {
  const { state } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  const label = { present: t(lang, 'present'), late: t(lang, 'late'), absent: t(lang, 'absent') }
  return (
    <div className="page">
      <h1>{t(lang, 'attendanceTitle')}</h1>
      <p className="lead">{t(lang, 'attendanceLead')}</p>
      <div className="panel table-wrap">
        <table className="table">
          <tbody>
            {ATTENDANCE_LOG.map((row) => (
              <tr key={`${row.date}-${row.course}`}>
                <td>{row.date}</td>
                <td>{row.course}</td>
                <td>{label[row.status]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function SchedulePage() {
  const { state } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'scheduleTitle')}</h1>
      <div className="cards">
        {SCHEDULE.map((row) => (
          <div className="card" key={`${row.day.en}-${row.time}`}>
            <h3>{row.day[lang]}</h3>
            <p>{row.time} · {row.title[lang]}</p>
            <p className="muted">{row.room}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function GradesPage() {
  const { state } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'gradesTitle')}</h1>
      <div className="panel table-wrap">
        <table className="table">
          <tbody>
            {COURSES.map((course) => (
              <tr key={course.id}>
                <td>{course.title[lang]}</td>
                <td>{course.grade}</td>
                <td>{course.progress}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function CredentialsPage() {
  const { state } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  const program = programById(state.student.programId)
  return (
    <div className="page">
      <h1>{t(lang, 'credentialsTitle')}</h1>
      <div className="panel">
        <h2>{program?.name[lang]}</h2>
        <p>{program?.credential[lang]}</p>
        <div className="bars">
          {(program?.skills[lang] ?? []).map((skill, index) => (
            <div key={skill}>
              <div className="muted">{skill}</div>
              <div className="bar"><i style={{ width: `${70 + index * 6}%` }} /></div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ConnectPage() {
  const { state, toggleRsvp, joinClub } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'connectTitle')}</h1>
      <p className="lead">{t(lang, 'connectLead')}</p>
      <section className="section">
        <h2>{t(lang, 'news')}</h2>
        {NEWS.map((item) => <div className="card" key={item.id}><h3>{item.title[lang]}</h3><p>{item.body[lang]}</p></div>)}
      </section>
      <section className="section">
        <h2>{t(lang, 'events')}</h2>
        {EVENTS.map((item) => (
          <div className="card" key={item.id}>
            <h3>{item.title[lang]}</h3>
            <p>{item.when} · {item.place}</p>
            <button className="mini" type="button" onClick={() => toggleRsvp(item.id)}>
              {state.rsvps.includes(item.id) ? t(lang, 'rsvped') : t(lang, 'rsvp')}
            </button>
          </div>
        ))}
      </section>
      <section className="section">
        <h2>{t(lang, 'clubs')}</h2>
        {CLUBS.map((item) => (
          <div className="card" key={item.id}>
            <h3>{item.name[lang]}</h3>
            <p>{item.blurb[lang]}</p>
            <button className="mini" type="button" onClick={() => joinClub(item.id)}>
              {state.clubs.includes(item.id) ? t(lang, 'joined') : t(lang, 'joinClub')}
            </button>
          </div>
        ))}
      </section>
      <section className="section">
        <h2>{t(lang, 'collaborators')}</h2>
        {COLLABORATORS.map((item) => <div className="card" key={item.id}><h3>{item.name}</h3><p>{item.role[lang]}</p></div>)}
      </section>
    </div>
  )
}

export function SupportPage() {
  const { state, addTicket } = useStore()
  const lang = state.lang
  const [query, setQuery] = useState('')
  const [subject, setSubject] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState('')
  const hits = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return KB
    return KB.filter((item) => `${item.q[lang]} ${item.a[lang]}`.toLowerCase().includes(q))
  }, [lang, query])
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'supportTitle')}</h1>
      <p className="lead">{t(lang, 'helpLead')}</p>
      <div className="two" style={{ marginBottom: '0.8rem' }}>
        <div className="panel">
          <h2>{t(lang, 'advisorName')}</h2>
          <p>{t(lang, 'advisorRole')}</p>
          <p>{t(lang, 'advisorEmail')}<br />{t(lang, 'advisorPhone')}</p>
          <p className="muted">{t(lang, 'advisorHours')}</p>
        </div>
        <div className="panel">
          <h2>{t(lang, 'instructorName')}</h2>
          <p>{t(lang, 'instructorEmail')}<br />{t(lang, 'instructorPhone')}</p>
          <p className="muted">{t(lang, 'instructorHours')}</p>
        </div>
      </div>
      <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t(lang, 'kbSearch')} />
      <div className="cards" style={{ marginTop: '0.8rem' }}>
        {hits.map((item) => <div className="card" key={item.id}><h3>{item.q[lang]}</h3><p>{item.a[lang]}</p></div>)}
      </div>
      <section className="section panel">
        <h2>{t(lang, 'newTicket')}</h2>
        <div className="field">
          <label htmlFor="subject">{t(lang, 'ticketSubject')}</label>
          <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="body">{t(lang, 'ticketBody')}</label>
          <textarea id="body" rows={4} value={body} onChange={(e) => setBody(e.target.value)} />
        </div>
        {error ? <p className="error">{error}</p> : null}
        <button
          className="btn"
          type="button"
          onClick={() => {
            if (!subject.trim() || !body.trim()) {
              setError(t(lang, 'errTicket'))
              return
            }
            addTicket(subject.trim(), body.trim())
            setSubject('')
            setBody('')
            setError('')
          }}
        >
          {t(lang, 'submitTicket')}
        </button>
      </section>
      <section className="section">
        <h2>{t(lang, 'tickets')}</h2>
        {state.tickets.length === 0 ? <p>{t(lang, 'noTickets')}</p> : state.tickets.map((ticket) => (
          <div className="card" key={ticket.id}>
            <h3>{ticket.subject}</h3>
            <p>{ticket.body}</p>
            <p className="muted">{ticket.created} · {ticketStatusLabel(lang, ticket.status)}</p>
          </div>
        ))}
      </section>
    </div>
  )
}

export function PortfolioPage() {
  const { state, addProject } = useStore()
  const lang = state.lang
  const [note, setNote] = useState('')
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'portfolioTitle')}</h1>
      <p className="lead">{t(lang, 'portfolioLead')}</p>
      <button
        className="btn"
        type="button"
        onClick={() => {
          addProject({
            id: `pf-${Date.now()}`,
            programId: state.student.programId,
            year: '2027',
            title: { en: 'Sample shop plate', zh: '範例工場試板', es: 'Placa de taller de ejemplo' },
            summary: { en: 'Added during the demo walkthrough.', zh: '於示範導覽中新增。', es: 'Agregado durante el recorrido de la demo.' },
          })
          setNote(t(lang, 'projectAdded'))
        }}
      >
        {t(lang, 'addProject')}
      </button>
      {note ? <p>{note}</p> : null}
      <div className="cards" style={{ marginTop: '0.8rem' }}>
        {state.portfolio.map((item) => (
          <div className="card" key={item.id}>
            <span className="tag">{t(lang, 'sampleTag')}</span>
            <h3>{item.title[lang]}</h3>
            <p>{item.summary[lang]}</p>
            <p className="muted">{item.year}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export function PaymentsPage() {
  const { state } = useStore()
  const lang = state.lang
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'paymentsTitle')}</h1>
      <p className="lead">{t(lang, 'paymentsLead')}</p>
      <div className="cards">
        <div className="card">
          <h3>{t(lang, 'paymentDeposit')}</h3>
          <p>{t(lang, 'exampleDepositValue')}</p>
          <p>{state.paid ? t(lang, 'paymentPaid') : t(lang, 'paymentDue')}</p>
        </div>
        <div className="card">
          <h3>{t(lang, 'paymentTuition')}</h3>
          <p>{t(lang, 'exampleTuitionValue')}</p>
          <p>{t(lang, 'paymentDue')}</p>
        </div>
      </div>
    </div>
  )
}

const JOBS = [
  { id: 'j1', title: { en: 'Shop welder, day shift', zh: '工場焊接，日班', es: 'Soldador de taller, turno de día' }, place: 'Newark, NJ', pay: '$24/hr example' },
  { id: 'j2', title: { en: 'Fabrication apprentice', zh: '加工學徒', es: 'Aprendiz de fabricación' }, place: 'Jersey City, NJ', pay: '$21/hr example' },
]

export function JobsPage() {
  const { state } = useStore()
  const lang = state.lang
  const [saved, setSaved] = useState<string[]>([])
  if (!state.enrolled) return <NeedEnroll />
  const program = programById(state.student.programId)
  return (
    <div className="page">
      <h1>{t(lang, 'jobsTitle')}</h1>
      <p className="lead">{t(lang, 'jobsLead')}</p>
      <p className="muted">{program?.credential[lang]}</p>
      <div className="cards">
        {JOBS.map((job) => (
          <div className="card" key={job.id}>
            <span className="tag">{t(lang, 'sampleTag')}</span>
            <h3>{job.title[lang]}</h3>
            <p>{job.place} · {job.pay}</p>
            <button className="mini" type="button" onClick={() => setSaved((current) => current.includes(job.id) ? current : [...current, job.id])}>
              {saved.includes(job.id) ? t(lang, 'interestSaved') : t(lang, 'applyDemo')}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export function CanvasPage() {
  const { state } = useStore()
  const lang = state.lang
  const program = programById(state.student.programId)
  if (!state.enrolled) return <NeedEnroll />
  return (
    <div className="page">
      <h1>{t(lang, 'canvasTitle')}</h1>
      <p className="lead">{t(lang, 'canvasLead')}</p>
      <div className="panel">
        <p>{program?.name[lang]} · {program?.canvas}</p>
        <p>{state.canvasSynced ? t(lang, 'canvasDone') : t(lang, 'canvasTitle')}</p>
      </div>
    </div>
  )
}
