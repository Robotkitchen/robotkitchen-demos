import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CAMPUSES } from '../data/campus'
import { INDUSTRIES, PROGRAMS, programById } from '../data/programs'
import { t } from '../i18n'
import { useStore } from '../store'
import type { IndustryId, StudentInfo } from '../types'
import { GRADUATION_PHOTO, industryPhoto, programPhoto } from '../data/photos'
import { CAMPUS_PHOTOS, GRADUATION_PHOTOS, STUDENT_PHOTOS, TEACHER_PHOTOS, r2photo } from '../data/gallery'
import { PhotoStrip } from '../components/PhotoStrip'
import { ProgramCourses } from './AcademicPages'

export function HomePage() {
  const { state, loadSample } = useStore()
  const navigate = useNavigate()
  const lang = state.lang
  return (
    <div className="page">
      <section className="hero">
        <div>
          <div className="kicker">{t(lang, 'heroKicker')}</div>
          <h1>{t(lang, 'heroTitle')}</h1>
          <p className="lead">{t(lang, 'heroLead')}</p>
          <div className="actions">
            <Link className="btn" to="/enroll">{t(lang, 'heroCtaEnroll')}</Link>
            <Link className="btn-ghost" to="/programs">{t(lang, 'heroCtaCatalog')}</Link>
            <button
              className="btn-teal"
              type="button"
              onClick={() => {
                loadSample()
                navigate('/student')
              }}
            >
              {t(lang, 'heroCtaPortal')}
            </button>
          </div>
        </div>
        <div className="panel">
          <span className="tag">{t(lang, 'sampleTag')}</span>
          <h2>{t(lang, 'howTitle')}</h2>
          <p>{t(lang, 'how1')}</p>
          <p>{t(lang, 'how2')}</p>
          <p>{t(lang, 'how3')}</p>
          <p>{t(lang, 'how4')}</p>
        </div>
      </section>
      <div className="hero-photos">
        <img src={r2photo('teacher-05-hvac')} alt="HVAC instructor coaching students at an open furnace" width={1152} height={864} fetchPriority="high" />
        <img src={r2photo('student-01-welding')} alt="Welding student lifting her helmet beside a steel workbench" width={1152} height={864} />
      </div>
      <div className="stats">
        <div className="stat"><b>{PROGRAMS.length}</b><span>{t(lang, 'statPrograms')}</span></div>
        <div className="stat"><b>14</b><span>{t(lang, 'statCampuses')}</span></div>
        <div className="stat"><b>{t(lang, 'statCanvasValue')}</b><span>{t(lang, 'statCanvas')}</span></div>
      </div>
      <section className="section two">
        <div>
          <img className="campus-photo" src={GRADUATION_PHOTO} alt="Trade school graduates in caps and gowns holding diplomas" width={1200} height={675} loading="lazy" />
          <h2>{t(lang, 'campusTitle')}</h2>
          <p>{t(lang, 'campusLead')}</p>
          <p className="muted">{CAMPUSES[0].name[lang]} · Newark, NJ</p>
        </div>
        <iframe
          className="map"
          title="Forgeway Newark Shop map"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=Newark%20New%20Jersey&output=embed"
        />
      </section>
      <PhotoStrip
        title={lang === 'zh' ? 'Forgeway 的日常生活' : lang === 'es' ? 'La vida en Forgeway' : 'Life at Forgeway'}
        more={{ to: '/gallery', label: lang === 'zh' ? '查看全部 60 張照片' : lang === 'es' ? 'Ver las 60 fotos' : 'See all 60 photos' }}
        items={[STUDENT_PHOTOS[2], TEACHER_PHOTOS[1], GRADUATION_PHOTOS[5], CAMPUS_PHOTOS[1], STUDENT_PHOTOS[8], TEACHER_PHOTOS[10], GRADUATION_PHOTOS[4], CAMPUS_PHOTOS[0]]}
      />
    </div>
  )
}

export function CatalogPage() {
  const { state } = useStore()
  const lang = state.lang
  const [query, setQuery] = useState('')
  const [industry, setIndustry] = useState<IndustryId | 'all'>('all')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROGRAMS.filter((program) => {
      if (industry !== 'all' && program.industry !== industry) return false
      if (!q) return true
      const hay = [
        program.name[lang],
        program.summary[lang],
        program.credential[lang],
        ...program.skills[lang],
      ].join(' ').toLowerCase()
      return hay.includes(q)
    })
  }, [industry, lang, query])

  return (
    <div className="page">
      <h1>{t(lang, 'catalogTitle')}</h1>
      <p className="lead">{t(lang, 'catalogLead')}</p>
      <input
        className="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={t(lang, 'searchPlaceholder')}
        aria-label={t(lang, 'searchPlaceholder')}
      />
      <div className="filters" style={{ margin: '0.8rem 0' }}>
        <button className={`filter ${industry === 'all' ? 'active' : ''}`} type="button" onClick={() => setIndustry('all')}>
          {t(lang, 'allIndustries')}
        </button>
        {INDUSTRIES.map((item) => (
          <button
            key={item.id}
            className={`filter ${industry === item.id ? 'active' : ''}`}
            type="button"
            onClick={() => setIndustry(item.id)}
          >
            {item.name[lang]}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? <p>{t(lang, 'noResults')}</p> : null}
      {INDUSTRIES.filter((item) => industry === 'all' || item.id === industry).map((group) => {
        const items = filtered.filter((program) => program.industry === group.id)
        if (!items.length) return null
        return (
          <section className="section" key={group.id}>
            <div className="industry-head">
              <img src={industryPhoto(group.id)} alt={group.name.en} width={1000} height={750} loading="lazy" />
              <div>
                <h2>{group.name[lang]}</h2>
                <p className="muted">{group.blurb[lang]}</p>
              </div>
            </div>
            <div className="cards">
              {items.map((program) => (
                <Link className="card program-card" key={program.id} to={`/programs/${program.id}`}>
                  <img className="card-photo" src={programPhoto(program.id, program.industry)} alt={program.name.en} width={1000} height={750} loading="lazy" />
                  <span className="tag">{t(lang, 'sampleTag')}</span>
                  <h3>{program.name[lang]}</h3>
                  <p>{program.summary[lang]}</p>
                  <div className="meta">
                    <span className="muted">{program.weeks} {t(lang, 'weeks')}</span>
                    <span className="muted">{program.credential[lang]}</span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )
      })}
    </div>
  )
}

export function ProgramPage() {
  const { id } = useParams()
  const { state } = useStore()
  const lang = state.lang
  const program = id ? programById(id) : undefined
  if (!program) {
    return (
      <div className="page">
        <p>{t(lang, 'noResults')}</p>
        <Link to="/programs">{t(lang, 'backCatalog')}</Link>
      </div>
    )
  }
  return (
    <div className="page">
      <Link to="/programs">{t(lang, 'backCatalog')}</Link>
      <div className="kicker" style={{ marginTop: '0.8rem' }}>{t(lang, 'sampleTag')}</div>
      <h1>{program.name[lang]}</h1>
      <img className="program-photo" src={programPhoto(program.id, program.industry)} alt={program.name.en} width={1000} height={750} />
      <p className="lead">{program.summary[lang]}</p>
      <div className="two">
        <div className="panel">
          <h2>{t(lang, 'length')}</h2>
          <p>{program.weeks} {t(lang, 'weeks')} · {program.hours} {t(lang, 'hours')}</p>
          <h2>{t(lang, 'credential')}</h2>
          <p>{program.credential[lang]}</p>
          <h2>{t(lang, 'canvasCourse')}</h2>
          <p>{program.canvas}</p>
        </div>
        <div className="panel">
          <h2>{t(lang, 'skills')}</h2>
          <ul>
            {program.skills[lang].map((skill) => <li key={skill}>{skill}</li>)}
          </ul>
          <Link className="btn" to={`/enroll?program=${program.id}`}>{t(lang, 'enrollThis')}</Link>
        </div>
      </div>
      <ProgramCourses program={program} />
    </div>
  )
}

const emptyStudent: StudentInfo = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  city: '',
  state: 'NJ',
  programId: '',
  startTerm: 'Spring 2027',
}

export function EnrollPage() {
  const { state, saveStudent, markPaid, markCanvasSynced, setRole } = useStore()
  const lang = state.lang
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<StudentInfo>({
    ...emptyStudent,
    programId: params.get('program') ?? '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [syncStep, setSyncStep] = useState(0)
  const program = programById(form.programId)

  function update<K extends keyof StudentInfo>(key: K, value: StudentInfo[K]) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function validateInfo() {
    const next: Record<string, string> = {}
    if (!form.firstName.trim()) next.firstName = t(lang, 'errRequired')
    if (!form.lastName.trim()) next.lastName = t(lang, 'errRequired')
    if (!form.email.trim()) next.email = t(lang, 'errRequired')
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) next.email = t(lang, 'errEmail')
    if (!form.phone.trim()) next.phone = t(lang, 'errRequired')
    else if (form.phone.replace(/\D/g, '').length < 10) next.phone = t(lang, 'errPhone')
    if (!form.city.trim()) next.city = t(lang, 'errRequired')
    setErrors(next)
    return Object.keys(next).length === 0
  }

  function goNext() {
    if (step === 1 && !validateInfo()) return
    if (step === 2 && !form.programId) {
      setErrors({ programId: t(lang, 'errProgram') })
      return
    }
    if (step === 2) saveStudent(form)
    setErrors({})
    setStep((current) => current + 1)
  }

  function pay() {
    markPaid()
    setStep(4)
    setSyncStep(1)
    window.setTimeout(() => setSyncStep(2), 500)
    window.setTimeout(() => setSyncStep(3), 1000)
    window.setTimeout(() => {
      setSyncStep(4)
      markCanvasSynced()
    }, 1500)
  }

  return (
    <div className="page">
      <h1>{t(lang, 'enrollTitle')}</h1>
      <p className="lead">{t(lang, 'enrollLead')}</p>
      <div className="steps">
        {[t(lang, 'stepInfo'), t(lang, 'stepClass'), t(lang, 'stepPay'), t(lang, 'stepDone')].map((label, index) => (
          <div key={label} className={`step ${step === index + 1 ? 'on' : ''}`}>{label}</div>
        ))}
      </div>

      {step === 1 ? (
        <div className="panel">
          {(['firstName', 'lastName', 'email', 'phone', 'city'] as const).map((key) => (
            <div className="field" key={key}>
              <label htmlFor={key}>{t(lang, key)}</label>
              <input id={key} value={form[key]} onChange={(e) => update(key, e.target.value)} />
              {errors[key] ? <p className="error">{errors[key]}</p> : null}
            </div>
          ))}
          <div className="field">
            <label htmlFor="state">{t(lang, 'state')}</label>
            <select id="state" value={form.state} onChange={(e) => update('state', e.target.value)}>
              {CAMPUSES.map((campus) => <option key={campus.id} value={campus.state}>{campus.stateName[lang]}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="term">{t(lang, 'startTerm')}</label>
            <select id="term" value={form.startTerm} onChange={(e) => update('startTerm', e.target.value)}>
              <option value="Spring 2027">{t(lang, 'termSpring')}</option>
              <option value="Fall 2027">{t(lang, 'termFall')}</option>
            </select>
          </div>
          <button className="btn" type="button" onClick={goNext}>{t(lang, 'next')}</button>
        </div>
      ) : null}

      {step === 2 ? (
        <div className="panel">
          <div className="field">
            <label htmlFor="program">{t(lang, 'chooseProgram')}</label>
            <select id="program" value={form.programId} onChange={(e) => update('programId', e.target.value)}>
              <option value="">{t(lang, 'chooseProgram')}</option>
              {PROGRAMS.map((item) => (
                <option key={item.id} value={item.id}>{item.name[lang]}</option>
              ))}
            </select>
            {errors.programId ? <p className="error">{errors.programId}</p> : null}
          </div>
          {program ? <p>{program.summary[lang]}</p> : null}
          <div className="actions">
            <button className="btn-ghost" type="button" onClick={() => setStep(1)}>{t(lang, 'back')}</button>
            <button className="btn" type="button" onClick={goNext}>{t(lang, 'next')}</button>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div className="panel">
          <span className="tag">{t(lang, 'sampleTag')}</span>
          <h2>{program?.name[lang]}</h2>
          <p>{t(lang, 'tuition')}: {t(lang, 'exampleTuitionValue')}</p>
          <p>{t(lang, 'deposit')}: {t(lang, 'exampleDepositValue')}</p>
          <p>{t(lang, 'payNote')}</p>
          <div className="actions">
            <button className="btn-ghost" type="button" onClick={() => setStep(2)}>{t(lang, 'back')}</button>
            <button className="btn" type="button" onClick={pay}>{t(lang, 'payButton')}</button>
          </div>
        </div>
      ) : null}

      {step === 4 ? (
        <div className="panel">
          <h2>{t(lang, 'canvasTitle')}</h2>
          <p>{t(lang, 'canvasLead')}</p>
          <p className="muted">{program?.canvas}</p>
          <ul className="sync-list">
            {[t(lang, 'canvasStep1'), t(lang, 'canvasStep2'), t(lang, 'canvasStep3'), t(lang, 'canvasStep4')].map((label, index) => (
              <li key={label} className={syncStep > index ? 'done' : ''}>{label}</li>
            ))}
          </ul>
          {syncStep >= 4 ? (
            <div className="actions">
              <p>{t(lang, 'canvasDone')}</p>
              <button
                className="btn"
                type="button"
                onClick={() => {
                  setRole('student')
                  navigate('/student')
                }}
              >
                {t(lang, 'openPortal')}
              </button>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  )
}
