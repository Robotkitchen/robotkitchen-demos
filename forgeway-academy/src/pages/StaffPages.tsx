import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { CAMPUSES, GRADUATES, campusById } from '../data/campus'
import { WELD_SKILLS } from '../data/portal'
import { programById } from '../data/programs'
import { t } from '../i18n'
import { useStore } from '../store'
import { PageBanner, PhotoStrip } from '../components/PhotoStrip'
import { CAMPUS_PHOTOS, GRADUATION_PHOTOS, TEACHER_PHOTOS, r2photo } from '../data/gallery'

export function InstructorPage() {
  const { state, setAttendance, saveAttendance, setSkill } = useStore()
  const lang = state.lang
  const [tab, setTab] = useState<'attendance' | 'skills'>('attendance')
  return (
    <div className="page">
      <span className="tag">{t(lang, 'sampleTag')}</span>
      <h1>{t(lang, 'instructorTitle')}</h1>
      <p className="lead">{t(lang, 'instructorLead')}</p>
      <p>{t(lang, 'classWelding')} · {t(lang, 'instructorName')}</p>
      <PageBanner src={r2photo('teacher-01-welding')} alt="Welding instructor coaching two students" />
      <div className="actions">
        <button className={tab === 'attendance' ? 'btn' : 'btn-ghost'} type="button" onClick={() => setTab('attendance')}>{t(lang, 'takeAttendance')}</button>
        <button className={tab === 'skills' ? 'btn' : 'btn-ghost'} type="button" onClick={() => setTab('skills')}>{t(lang, 'skillAssess')}</button>
      </div>
      {tab === 'attendance' ? (
        <div className="panel">
          {state.classAttendance.map((row) => (
            <div className="card" key={row.studentId} style={{ marginBottom: '0.6rem' }}>
              <h3>{row.name}</h3>
              <div className="row-actions">
                {(['present', 'late', 'absent'] as const).map((status) => (
                  <button
                    key={status}
                    className={`mini ${row.status === status ? 'active' : ''}`}
                    type="button"
                    onClick={() => setAttendance(row.studentId, status)}
                  >
                    {t(lang, status)}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <button className="btn" type="button" onClick={saveAttendance}>{t(lang, 'saveAttendance')}</button>
          {state.attendanceSaved ? <p>{t(lang, 'attendanceSaved')}</p> : null}
        </div>
      ) : (
        <div className="panel">
          {state.classAttendance.map((row) => (
            <div className="card" key={row.studentId} style={{ marginBottom: '0.7rem' }}>
              <h3>{row.name}</h3>
              {WELD_SKILLS.map((skill) => {
                const mark = state.skills.find((item) => item.studentId === row.studentId && item.skill === skill)
                return (
                  <div key={skill} style={{ marginBottom: '0.45rem' }}>
                    <div className="muted">{skill}</div>
                    <div className="skill-row">
                      {(['not', 'practice', 'pass'] as const).map((level) => (
                        <button
                          key={level}
                          className={`mini ${mark?.level === level ? 'active' : ''}`}
                          type="button"
                          onClick={() => setSkill(row.studentId, skill, level)}
                        >
                          {level === 'not' ? t(lang, 'skillNot') : level === 'practice' ? t(lang, 'skillPractice') : t(lang, 'skillPass')}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function AdminPage() {
  const { state } = useStore()
  const lang = state.lang
  const [campusId, setCampusId] = useState('all')
  const rows = campusId === 'all' ? CAMPUSES : CAMPUSES.filter((item) => item.id === campusId)
  const totals = rows.reduce(
    (acc, row) => ({
      enrolled: acc.enrolled + row.enrolled,
      attendance: acc.attendance + row.attendance,
      graduation: acc.graduation + row.graduation,
    }),
    { enrolled: 0, attendance: 0, graduation: 0 },
  )
  return (
    <div className="page">
      <span className="tag">{t(lang, 'sampleTag')}</span>
      <h1>{t(lang, 'adminTitle')}</h1>
      <p className="lead">{t(lang, 'adminLead')}</p>
      <PageBanner src={r2photo('campus-01-workshop-exterior')} alt="Students walking to the training workshop building" />
      <div className="field">
        <label htmlFor="campus">{t(lang, 'allStates')}</label>
        <select id="campus" value={campusId} onChange={(e) => setCampusId(e.target.value)}>
          <option value="all">{t(lang, 'allStates')}</option>
          {CAMPUSES.map((campus) => (
            <option key={campus.id} value={campus.id}>{campus.state} · {campus.city}</option>
          ))}
        </select>
      </div>
      <div className="state-grid">
        {CAMPUSES.map((campus) => (
          <button type="button" key={campus.id} className={'state-tile' + (campusId === campus.id ? ' active' : '')} onClick={() => setCampusId(campusId === campus.id ? 'all' : campus.id)}>
            <b>{campus.state}</b>
            <span>{campus.city}</span>
            <small>{campus.enrolled.toLocaleString()}</small>
          </button>
        ))}
      </div>
      <div className="stats">
        <div className="stat"><b>{totals.enrolled.toLocaleString()}</b><span>{t(lang, 'enrollment')}</span></div>
        <div className="stat"><b>{Math.round(totals.attendance / rows.length)}%</b><span>{t(lang, 'attendanceRate')}</span></div>
        <div className="stat"><b>{Math.round(totals.graduation / rows.length)}%</b><span>{t(lang, 'graduation')}</span></div>
      </div>
      <div className="panel table-wrap">
        <table className="table">
          <thead>
            <tr>
              <th>{t(lang, 'state')}</th>
              <th>{t(lang, 'enrollment')}</th>
              <th>{t(lang, 'attendanceRate')}</th>
              <th>{t(lang, 'graduation')}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((campus) => (
              <tr key={campus.id}>
                <td>{campus.state} · {campus.city}</td>
                <td>{campus.enrolled}</td>
                <td>{campus.attendance}%</td>
                <td>{campus.graduation}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <PhotoStrip items={[GRADUATION_PHOTOS[4], TEACHER_PHOTOS[4], CAMPUS_PHOTOS[3]]} />
    </div>
  )
}

export function EmployerPage() {
  const { state } = useStore()
  const lang = state.lang
  const [query, setQuery] = useState('')
  const hits = useMemo(() => {
    const q = query.trim().toLowerCase()
    return GRADUATES.filter((grad) => {
      const program = programById(grad.programId)
      const hay = [grad.name, program?.name[lang], ...grad.skills[lang], ...grad.credentials[lang]].join(' ').toLowerCase()
      return !q || hay.includes(q)
    })
  }, [lang, query])
  return (
    <div className="page">
      <span className="tag">{t(lang, 'sampleTag')}</span>
      <h1>{t(lang, 'employerTitle')}</h1>
      <p className="lead">{t(lang, 'employerLead')}</p>
      <PageBanner src={r2photo('graduation-05-group-portrait')} alt="Graduating class group portrait" />
      <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={t(lang, 'searchGrads')} />
      <div className="cards" style={{ marginTop: '0.8rem' }}>
        {hits.map((grad) => {
          const program = programById(grad.programId)
          const campus = campusById(grad.campusId)
          return (
            <Link className="card program-card" key={grad.id} to={`/employer/${grad.id}`}>
              <h3>{grad.name}</h3>
              <p>{program?.name[lang]} · {campus?.city}, {campus?.state}</p>
              <p className="muted">{grad.credentials[lang].join(' · ')}</p>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function GraduatePage() {
  const { id } = useParams()
  const { state, requestIntro } = useStore()
  const lang = state.lang
  const grad = GRADUATES.find((item) => item.id === id)
  if (!grad) return <div className="page"><p>{t(lang, 'noResults')}</p></div>
  const program = programById(grad.programId)
  const campus = campusById(grad.campusId)
  return (
    <div className="page">
      <Link to="/employer">{t(lang, 'employerTitle')}</Link>
      <span className="tag">{t(lang, 'sampleTag')}</span>
      <h1>{grad.name}</h1>
      <p>{program?.name[lang]} · {campus?.name[lang]}</p>
      <div className="panel">
        <h2>{t(lang, 'credential')}</h2>
        <ul>{grad.credentials[lang].map((item) => <li key={item}>{item}</li>)}</ul>
        <h2>{t(lang, 'skills')}</h2>
        <ul>{grad.skills[lang].map((item) => <li key={item}>{item}</li>)}</ul>
        <p>{grad.available[lang]}</p>
        <button className="btn" type="button" onClick={() => requestIntro(grad.id)}>{t(lang, 'contactDemo')}</button>
        {state.introRequests.includes(grad.id) ? <p>{t(lang, 'introSent')}</p> : null}
      </div>
    </div>
  )
}
