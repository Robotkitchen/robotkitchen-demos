import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { INDUSTRIES, PROGRAMS, programsByIndustry } from '../data/programs'
import { CAMPUSES } from '../data/campus'
import { useStore } from '../store'
import { PageBanner, PhotoStrip } from '../components/PhotoStrip'
import { GRADUATION_PHOTOS, STUDENT_PHOTOS, TEACHER_PHOTOS, r2photo } from '../data/gallery'
import type { IndustryId, Program } from '../types'

type Lang = 'en' | 'zh' | 'es'
type L3 = Record<Lang, string>
const L = (en: string, zh: string, es: string): L3 => ({ en, zh, es })

function hash(s: string) {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0
  return h
}

export function coursesFor(program: Program, lang: Lang) {
  const code = program.canvas.replace('FW-', '')
  const base = parseInt(code.replace(/\D/g, ''), 10) || 100
  const prefix = code.replace(/[-\d]/g, '') || 'TRD'
  const skills = program.skills[lang]
  const n = Math.max(4, Math.min(6, skills.length + 2))
  const titles: L3[] = [
    L('Shop safety and professional practices', '工場安全與專業實務', 'Seguridad de taller y prácticas profesionales'),
    ...skills.map((s) => L(s, s, s)),
    L('Blueprint, documentation, and measurement', '圖面、文件與量測', 'Planos, documentación y medición'),
    L('Industry credential prep and portfolio', '證照準備與作品集', 'Preparación de credencial y portafolio'),
    L('Externship and employer practicum', '企業實習', 'Prácticas con empleadores'),
  ]
  const hours = Math.round(program.hours / n / 5) * 5
  return Array.from({ length: n }, (_, i) => ({
    code: prefix + ' ' + (base + i * 2),
    title: titles[i % titles.length][lang],
    hours,
    canvas: 'FW-' + prefix + '-' + (base + i * 2),
  }))
}

export function ProgramCourses({ program }: { program: Program }) {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const courses = coursesFor(program, lang)
  return (
    <section className="section panel table-wrap">
      <h2>{zh ? '課程規劃（範例）' : es ? 'Plan de cursos (ejemplo)' : 'Course plan (sample)'}</h2>
      <table className="table">
        <thead><tr><th>{zh ? '課程代碼' : es ? 'Código' : 'Course'}</th><th>{zh ? '課程名稱' : es ? 'Curso' : 'Title'}</th><th>{zh ? '時數' : es ? 'Horas' : 'Hours'}</th><th>Canvas</th></tr></thead>
        <tbody>{courses.map((c) => <tr key={c.code}><td>{c.code}</td><td>{c.title}</td><td>{c.hours}</td><td>{c.canvas}</td></tr>)}</tbody>
      </table>
      <p className="muted">{zh ? '結業可取得：' : es ? 'Al terminar: ' : 'Completion leads to: '}{program.credential[lang]}</p>
    </section>
  )
}

export function CoursesCatalogPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const [industry, setIndustry] = useState<IndustryId | 'all'>('all')
  const [query, setQuery] = useState('')
  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return PROGRAMS.filter((p) => (industry === 'all' || p.industry === industry) && (!q || p.name[lang].toLowerCase().includes(q) || coursesFor(p, lang).some((c) => (c.code + ' ' + c.title).toLowerCase().includes(q))))
  }, [industry, query, lang])
  const totalCourses = PROGRAMS.reduce((n, p) => n + coursesFor(p, 'en').length, 0)
  return (
    <div className="page">
      <span className="tag">{zh ? '範例課程' : es ? 'Cursos de ejemplo' : 'Sample courses'}</span>
      <h1>{zh ? '課程與學程' : es ? 'Cursos y programas' : 'Courses and programs'}</h1>
      <p className="lead">{zh ? '每個學程都有完整的課程規劃、時數與 Canvas 課程代碼。' : es ? 'Cada programa tiene su plan de cursos, horas y código de Canvas.' : 'Every program has a full course plan with hours and Canvas course codes.'}</p>
      <PageBanner src={r2photo('campus-04-classroom-lecture')} alt="Instructor giving a classroom lecture" />
      <div className="stats">
        <div className="stat"><b>{PROGRAMS.length}</b><span>{zh ? '學程' : es ? 'Programas' : 'Programs'}</span></div>
        <div className="stat"><b>{totalCourses}</b><span>{zh ? '課程' : es ? 'Cursos' : 'Courses'}</span></div>
        <div className="stat"><b>{INDUSTRIES.length}</b><span>{zh ? '產業類別' : es ? 'Sectores' : 'Industry areas'}</span></div>
      </div>
      <div className="two">
        <input className="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder={zh ? '搜尋課程' : es ? 'Buscar cursos' : 'Search courses'} />
        <select value={industry} onChange={(e) => setIndustry(e.target.value as IndustryId | 'all')}>
          <option value="all">{zh ? '全部類別' : es ? 'Todos los sectores' : 'All areas'}</option>
          {INDUSTRIES.map((i) => <option key={i.id} value={i.id}>{i.name[lang]}</option>)}
        </select>
      </div>
      {list.map((p) => (
        <details className="panel course-block" key={p.id}>
          <summary><b>{p.name[lang]}</b> <span className="muted">· {p.weeks} {zh ? '週' : es ? 'semanas' : 'weeks'} · {p.hours} {zh ? '小時' : es ? 'horas' : 'hours'} · {coursesFor(p, lang).length} {zh ? '門課' : es ? 'cursos' : 'courses'}</span></summary>
          <table className="table">
            <tbody>{coursesFor(p, lang).map((c) => <tr key={c.code}><td>{c.code}</td><td>{c.title}</td><td>{c.hours} h</td><td>{c.canvas}</td></tr>)}</tbody>
          </table>
          <Link to={'/programs/' + p.id}>{zh ? '查看學程' : es ? 'Ver programa' : 'View program'}</Link>
        </details>
      ))}
    </div>
  )
}

export function CredentialsCatalogPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  return (
    <div className="page">
      <span className="tag">{zh ? '範例證照' : es ? 'Credenciales de ejemplo' : 'Sample credentials'}</span>
      <h1>{zh ? '證照與證書' : es ? 'Credenciales y certificados' : 'Credentials and certificates'}</h1>
      <p className="lead">{zh ? '各學程結業後可準備的證書與業界證照（範例資料）。' : es ? 'Certificados y credenciales de la industria que prepara cada programa (datos de ejemplo).' : 'Certificates and industry credentials each program prepares students for (sample data).'}</p>
      <PageBanner src={r2photo('graduation-02-certificates')} alt="Graduate holding a diploma and folder" />
      {INDUSTRIES.map((ind) => {
        const ps = programsByIndustry(ind.id)
        if (!ps.length) return null
        return (
          <section className="section panel table-wrap" key={ind.id}>
            <h2>{ind.name[lang]}</h2>
            <table className="table">
              <thead><tr><th>{zh ? '學程' : es ? 'Programa' : 'Program'}</th><th>{zh ? 'Forgeway 結業證書' : es ? 'Certificado Forgeway' : 'Forgeway completion certificate'}</th><th>{zh ? '準備的業界證照' : es ? 'Credencial de industria' : 'Industry credential prepared'}</th></tr></thead>
              <tbody>
                {ps.map((p) => (
                  <tr key={p.id}>
                    <td><Link to={'/programs/' + p.id}>{p.name[lang]}</Link></td>
                    <td>{p.name[lang]} {zh ? '結業證書' : es ? '– certificado' : 'Certificate'}</td>
                    <td>{p.credential[lang]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )
      })}
      <PhotoStrip items={[GRADUATION_PHOTOS[0], GRADUATION_PHOTOS[7], GRADUATION_PHOTOS[3]]} />
    </div>
  )
}

export function OutcomesPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const rows = INDUSTRIES.map((ind) => {
    const ps = programsByIndustry(ind.id)
    const h = hash(ind.id)
    return { ind, programs: ps.length, placed: 76 + (h % 15), wage: 19 + (h % 9), employers: 8 + (h % 20) }
  }).filter((r) => r.programs)
  const placed = Math.round(rows.reduce((n, r) => n + r.placed, 0) / rows.length)
  return (
    <div className="page">
      <span className="tag">{zh ? '範例成果' : es ? 'Resultados de ejemplo' : 'Sample outcomes'}</span>
      <h1>{zh ? '就業成果' : es ? 'Resultados de empleo' : 'Employment outcomes'}</h1>
      <p className="lead">{zh ? '畢業後就業、薪資與雇主合作的範例數據，並非真實統計。' : es ? 'Datos de ejemplo sobre empleo, salarios y empleadores; no son estadísticas reales.' : 'Sample figures for job placement, wages, and employer partners. Not real statistics.'}</p>
      <PageBanner src={r2photo('graduation-05-group-portrait')} alt="Graduating class group portrait" />
      <div className="stats">
        <div className="stat"><b>{placed}%</b><span>{zh ? '畢業六個月內就業' : es ? 'Empleados en 6 meses' : 'Employed within 6 months'}</span></div>
        <div className="stat"><b>{CAMPUSES.length}</b><span>{zh ? '州校區' : es ? 'Estados' : 'State campuses'}</span></div>
        <div className="stat"><b>{rows.reduce((n, r) => n + r.employers, 0)}</b><span>{zh ? '合作雇主' : es ? 'Empleadores socios' : 'Employer partners'}</span></div>
      </div>
      <div className="panel table-wrap">
        <table className="table">
          <thead><tr><th>{zh ? '產業類別' : es ? 'Sector' : 'Industry area'}</th><th>{zh ? '學程數' : es ? 'Programas' : 'Programs'}</th><th>{zh ? '就業率' : es ? 'Colocación' : 'Placement'}</th><th>{zh ? '起始時薪中位數' : es ? 'Salario inicial' : 'Median starting wage'}</th><th>{zh ? '合作雇主' : es ? 'Empleadores' : 'Employers'}</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.ind.id}><td>{r.ind.name[lang]}</td><td>{r.programs}</td><td><div className="bar"><span style={{ width: r.placed + '%' }} /></div>{r.placed}%</td><td>{'$' + r.wage + '/hr'}</td><td>{r.employers}</td></tr>)}</tbody>
        </table>
      </div>
      <section className="section">
        <h2>{zh ? '就業服務' : es ? 'Servicios de empleo' : 'Career services'}</h2>
        <div className="cards">
          {[
            L('Resume and interview workshops in the final term.', '最後一學期的履歷與面試工作坊。', 'Talleres de CV y entrevistas en el último periodo.'),
            L('Employer shop walks where hiring managers meet students.', '雇主工場參訪，讓招聘主管認識學生。', 'Recorridos de empleadores para conocer a estudiantes.'),
            L('Job matching that scores openings against each program.', '依學程為職缺評分的就業媒合。', 'Emparejamiento de empleos según cada programa.'),
            L('Apprenticeship and externship placements with partners.', '與合作夥伴的學徒與實習安排。', 'Aprendizajes y prácticas con socios.'),
          ].map((v) => <div className="card" key={v.en}>{v[lang]}</div>)}
        </div>
        <div className="actions"><Link className="btn" to="/student/jobs">{zh ? '查看就業媒合' : es ? 'Ver empleos' : 'See job matching'}</Link><Link className="btn-ghost" to="/employer">{zh ? '雇主搜尋畢業生' : es ? 'Empleadores' : 'Employer graduate search'}</Link></div>
      </section>
      <PhotoStrip items={[STUDENT_PHOTOS[3], TEACHER_PHOTOS[5], GRADUATION_PHOTOS[4]]} />
    </div>
  )
}
