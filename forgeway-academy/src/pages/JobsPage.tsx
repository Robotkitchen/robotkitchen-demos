import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { programById } from '../data/programs'
import { t } from '../i18n'
import { useStore } from '../store'
import { PageBanner } from '../components/PhotoStrip'
import { r2photo } from '../data/gallery'

type L3 = Record<'en' | 'zh' | 'es', string>
type Job = { id: string; title: L3; employer: string; place: string; pay: string; type: L3; skills: L3[]; programs: string[] }

const L = (en: string, zh: string, es: string): L3 => ({ en, zh, es })

const JOBS: Job[] = [
  { id: 'j1', title: L('Shop welder, day shift', '工場焊接，日班', 'Soldador de taller, turno de día'), employer: 'Example Fabrication Co.', place: 'Newark, NJ', pay: '$24/hr example', type: L('Full-time', '全職', 'Tiempo completo'), skills: [L('GMAW fillet', 'GMAW 填角焊', 'Filete GMAW'), L('Blueprint reading', '藍圖判讀', 'Lectura de planos')], programs: ['welding', 'sheet-metal'] },
  { id: 'j2', title: L('Fabrication apprentice', '加工學徒', 'Aprendiz de fabricación'), employer: 'Sample Steel Works', place: 'Jersey City, NJ', pay: '$21/hr example', type: L('Apprenticeship', '學徒', 'Aprendizaje'), skills: [L('Cut and fit', '切割與組裝', 'Cortar y ajustar'), L('Measuring', '量測', 'Medición')], programs: ['welding', 'cnc', 'sheet-metal'] },
  { id: 'j3', title: L('Pipe welder trainee', '管道焊接見習', 'Soldador de tubería en formación'), employer: 'Demo Mechanical LLC', place: 'Elizabeth, NJ', pay: '$26/hr example', type: L('Full-time', '全職', 'Tiempo completo'), skills: [L('GTAW root', 'GTAW 根部焊', 'Raíz GTAW'), L('Pipe fit photo log', '管件組裝紀錄', 'Registro de tubería')], programs: ['welding', 'plumbing'] },
  { id: 'j4', title: L('Maintenance technician', '維修技術員', 'Técnico de mantenimiento'), employer: 'Example Property Group', place: 'Edison, NJ', pay: '$23/hr example', type: L('Full-time', '全職', 'Tiempo completo'), skills: [L('Electrical basics', '電氣基礎', 'Electricidad básica'), L('HVAC checks', 'HVAC 檢查', 'Revisiones HVAC')], programs: ['hvac', 'electrical', 'plumbing'] },
  { id: 'j5', title: L('Automotive service tech', '汽車維修技師', 'Técnico de servicio automotriz'), employer: 'Sample Auto Center', place: 'New Brunswick, NJ', pay: '$22/hr example', type: L('Full-time', '全職', 'Tiempo completo'), skills: [L('Diagnostics', '診斷', 'Diagnóstico'), L('Brake service', '煞車保養', 'Frenos')], programs: ['automotive', 'ev', 'diesel'] },
  { id: 'j6', title: L('Patient care assistant', '病人照護助理', 'Asistente de cuidado de pacientes'), employer: 'Demo Care Partners', place: 'Newark, NJ', pay: '$20/hr example', type: L('Part-time', '兼職', 'Medio tiempo'), skills: [L('Vital signs', '生命徵象', 'Signos vitales'), L('Patient safety', '病人安全', 'Seguridad del paciente')], programs: ['cna', 'medical-assisting'] },
  { id: 'j7', title: L('Solar installer helper', '太陽能安裝助手', 'Ayudante de instalación solar'), employer: 'Example Solar NJ', place: 'Trenton, NJ', pay: '$22/hr example', type: L('Full-time', '全職', 'Tiempo completo'), skills: [L('Roof safety', '屋頂安全', 'Seguridad en techos'), L('Panel mounting', '太陽能板安裝', 'Montaje de paneles')], programs: ['solar', 'electrical', 'roofing'] },
  { id: 'j8', title: L('CNC machine operator', 'CNC 機械操作員', 'Operador de máquina CNC'), employer: 'Sample Precision Inc.', place: 'Paterson, NJ', pay: '$25/hr example', type: L('Full-time', '全職', 'Tiempo completo'), skills: [L('Tool offset', '刀具補正', 'Compensación de herramienta'), L('First article', '首件檢驗', 'Primera pieza')], programs: ['cnc', 'machining'] },
]

const X: Record<string, L3> = {
  match: { en: 'match', zh: '符合', es: 'coincidencia' },
  all: { en: 'All openings', zh: '全部職缺', es: 'Todas las vacantes' },
  best: { en: 'Best matches for my program', zh: '最適合我課程的職缺', es: 'Mejores coincidencias para mi programa' },
  savedOnly: { en: 'Saved', zh: '已儲存', es: 'Guardadas' },
  save: { en: 'Save job', zh: '儲存職缺', es: 'Guardar empleo' },
  unsave: { en: 'Saved ✓', zh: '已儲存 ✓', es: 'Guardado ✓' },
  apply: { en: 'Apply (demo)', zh: '應徵（示範）', es: 'Postular (demo)' },
  applied: { en: 'Application sent (demo)', zh: '已送出應徵（示範）', es: 'Postulación enviada (demo)' },
  skills: { en: 'Skills', zh: '技能', es: 'Destrezas' },
  employers: { en: 'Employer view: search graduates', zh: '雇主檢視：搜尋畢業生', es: 'Vista de empleador: buscar egresados' },
  placement: { en: 'Placement status', zh: '就業安置狀態', es: 'Estado de colocación' },
  placementBody: { en: 'Career advisor review scheduled · resume draft ready · 2 employer introductions pending', zh: '已安排職涯顧問面談 · 履歷草稿完成 · 2 筆雇主引薦待處理', es: 'Revisión con asesor programada · borrador de CV listo · 2 presentaciones a empleadores pendientes' },
  none: { en: 'No openings match this filter.', zh: '沒有符合此篩選的職缺。', es: 'Ninguna vacante coincide con este filtro.' },
  openings: { en: 'openings', zh: '個職缺', es: 'vacantes' },
}

export function JobsPage() {
  const { state } = useStore()
  const lang = state.lang
  const x = (k: string) => X[k][lang]
  const [filter, setFilter] = useState<'all' | 'best' | 'saved'>('all')
  const [saved, setSaved] = useState<string[]>([])
  const [applied, setApplied] = useState<string[]>([])
  const program = programById(state.student.programId)
  const pid = state.student.programId

  const scored = useMemo(() => JOBS.map((job) => {
    let score = 52 + ((job.id.charCodeAt(1) * 7) % 14)
    if (job.programs.includes(pid)) score = 88 + ((job.id.charCodeAt(1) * 3) % 10)
    else if (program && job.programs.some((p) => programById(p)?.industry === program.industry)) score = 74
    return { job, score }
  }).sort((a, b) => b.score - a.score), [pid, program])

  const shown = scored.filter(({ job, score }) => filter === 'all' || (filter === 'best' && score >= 74) || (filter === 'saved' && saved.includes(job.id)))

  return (
    <div className="page">
      <span className="tag">{t(lang, 'sampleTag')}</span>
      <h1>{t(lang, 'jobsTitle')}</h1>
      <p className="lead">{t(lang, 'jobsLead')}</p>
      <p className="muted">{program?.name[lang]} · {program?.credential[lang]}</p>
      <PageBanner src={r2photo('graduation-08-certificate-handshake')} alt="Graduate receiving a diploma folder on stage" />

      <div className="panel">
        <h2>{x('placement')}</h2>
        <p>{x('placementBody')}</p>
        <Link to="/employer">{x('employers')}</Link>
      </div>

      <div className="actions">
        {(['all', 'best', 'saved'] as const).map((f) => (
          <button key={f} type="button" className={filter === f ? 'btn' : 'btn-ghost'} onClick={() => setFilter(f)}>{x(f === 'saved' ? 'savedOnly' : f)}</button>
        ))}
      </div>
      <p className="muted">{shown.length} {x('openings')}</p>
      {shown.length === 0 ? <p>{x('none')}</p> : null}
      <div className="cards">
        {shown.map(({ job, score }) => (
          <div className="card job-card" key={job.id}>
            <div className="job-head">
              <h3>{job.title[lang]}</h3>
              <span className={'match ' + (score >= 85 ? 'high' : score >= 74 ? 'mid' : 'low')}>{score}% {x('match')}</span>
            </div>
            <p>{job.employer} · {job.place}</p>
            <p className="muted">{job.pay} · {job.type[lang]}</p>
            <p className="muted">{x('skills')}: {job.skills.map((s) => s[lang]).join(' · ')}</p>
            <div className="row-actions">
              <button className="mini" type="button" onClick={() => setSaved((c) => c.includes(job.id) ? c.filter((i) => i !== job.id) : [...c, job.id])}>{saved.includes(job.id) ? x('unsave') : x('save')}</button>
              <button className="mini" type="button" onClick={() => setApplied((c) => c.includes(job.id) ? c : [...c, job.id])}>{applied.includes(job.id) ? x('applied') : x('apply')}</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
