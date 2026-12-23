import { useState } from 'react'
import { ASSIGNMENTS, COURSES } from '../data/portal'
import { programById } from '../data/programs'
import { t } from '../i18n'
import { useStore } from '../store'
import { PageBanner } from '../components/PhotoStrip'
import { r2photo } from '../data/gallery'

type L3 = Record<'en' | 'zh' | 'es', string>
const X: Record<string, L3> = {
  notEnrolledNote: { en: 'Showing the sample student. Enroll or load the sample student to see your own view.', zh: '目前顯示範例學生。註冊或載入範例學生即可查看自己的畫面。', es: 'Mostrando al estudiante de ejemplo. Inscríbete o carga al estudiante de ejemplo para ver tu propia vista.' },
  connection: { en: 'Canvas connection (demo)', zh: 'Canvas 連線（示範）', es: 'Conexión con Canvas (demo)' },
  connected: { en: 'Connected · sample Canvas data', zh: '已連線 · 範例 Canvas 資料', es: 'Conectado · datos de Canvas de ejemplo' },
  notSynced: { en: 'Not synced yet', zh: '尚未同步', es: 'Aún sin sincronizar' },
  note: { en: 'Demo only. Forgeway shows sample Canvas courses, assignments, and grades. It does not connect to a real Canvas account.', zh: '僅供示範。Forgeway 顯示範例 Canvas 課程、作業與成績，不會連線到真實的 Canvas 帳號。', es: 'Solo demostración. Forgeway muestra cursos, tareas y notas de Canvas de ejemplo. No se conecta a una cuenta real de Canvas.' },
  sync: { en: 'Sync with Canvas', zh: '與 Canvas 同步', es: 'Sincronizar con Canvas' },
  resync: { en: 'Sync again', zh: '再次同步', es: 'Sincronizar de nuevo' },
  syncing: { en: 'Syncing sample data…', zh: '正在同步範例資料…', es: 'Sincronizando datos de ejemplo…' },
  disconnect: { en: 'Reset demo sync', zh: '重設示範同步', es: 'Restablecer sincronización' },
  lastSync: { en: 'Last sync', zh: '上次同步', es: 'Última sincronización' },
  courses: { en: 'Courses imported from Canvas', zh: '從 Canvas 匯入的課程', es: 'Cursos importados de Canvas' },
  assignments: { en: 'Assignments and due dates', zh: '作業與截止日期', es: 'Tareas y fechas de entrega' },
  modules: { en: 'Modules', zh: '單元', es: 'Módulos' },
  announcements: { en: 'Canvas announcements', zh: 'Canvas 公告', es: 'Anuncios de Canvas' },
  gradebook: { en: 'Gradebook', zh: '成績簿', es: 'Libro de calificaciones' },
  due: { en: 'Due', zh: '截止', es: 'Entrega' },
  log: { en: 'Sync log', zh: '同步紀錄', es: 'Registro de sincronización' },
  upcoming: { en: 'Upcoming', zh: '即將到期', es: 'Próxima' },
  late: { en: 'Late', zh: '逾期', es: 'Atrasada' },
  done: { en: 'Submitted', zh: '已繳交', es: 'Entregada' },
  instructor: { en: 'Instructor', zh: '講師', es: 'Instructor' },
}

const MODULES: { course: string; items: L3[] }[] = [
  { course: 'WELD 140', items: [
    { en: 'Module 1 · Shop safety and PPE', zh: '單元 1 · 工場安全與防護裝備', es: 'Módulo 1 · Seguridad y equipo de protección' },
    { en: 'Module 2 · GMAW setup and fillet welds', zh: '單元 2 · GMAW 設定與填角焊', es: 'Módulo 2 · Configuración GMAW y soldaduras de filete' },
    { en: 'Module 3 · Pipe fitting basics', zh: '單元 3 · 管件組裝基礎', es: 'Módulo 3 · Fundamentos de ajuste de tubería' },
  ] },
  { course: 'WELD 118', items: [
    { en: 'Module 1 · Lines, views, and scales', zh: '單元 1 · 線條、視圖與比例', es: 'Módulo 1 · Líneas, vistas y escalas' },
    { en: 'Module 2 · Weld symbols', zh: '單元 2 · 焊接符號', es: 'Módulo 2 · Símbolos de soldadura' },
  ] },
]

const ANNOUNCEMENTS: { when: string; title: L3; body: L3 }[] = [
  { when: '2027-02-08', title: { en: 'Shop bay 2 closed Friday', zh: '週五 2 號工場關閉', es: 'Taller 2 cerrado el viernes' }, body: { en: 'Use bay 4 for open practice this Friday.', zh: '本週五請至 4 號工場自由練習。', es: 'Usa el taller 4 para práctica libre este viernes.' } },
  { when: '2027-02-05', title: { en: 'Weld symbol quiz moved', zh: '焊接符號測驗改期', es: 'Prueba de símbolos reprogramada' }, body: { en: 'The quiz is now due February 10.', zh: '測驗改為 2 月 10 日截止。', es: 'La prueba vence ahora el 10 de febrero.' } },
]

export function CanvasPage() {
  const { state, markCanvasSynced } = useStore()
  const lang = state.lang
  const x = (k: string) => X[k][lang]
  const program = programById(state.student.programId)
  const [busy, setBusy] = useState(false)
  const [reset, setReset] = useState(false)
  const [lastSync, setLastSync] = useState<string | null>(null)
  const [log, setLog] = useState<string[]>([])
  const synced = state.canvasSynced && !reset

  function sync() {
    setBusy(true)
    window.setTimeout(() => {
      const stamp = new Date().toLocaleString()
      markCanvasSynced()
      setReset(false)
      setLastSync(stamp)
      setLog((cur) => [
        stamp + ' · ' + COURSES.length + ' courses, ' + ASSIGNMENTS.length + ' assignments, ' + COURSES.length + ' grades imported (sample)',
        ...cur,
      ])
      setBusy(false)
    }, 900)
  }

  return (
    <div className="page">
      <span className="tag">{t(lang, 'sampleTag')}</span>
      <h1>{t(lang, 'canvasTitle')}</h1>
      <p className="lead">{t(lang, 'canvasLead')}</p>
      {!state.enrolled ? <p className="muted">{x('notEnrolledNote')}</p> : null}
      <PageBanner src={r2photo('campus-04-classroom-lecture')} alt="Instructor giving a classroom lecture" />

      <div className="panel canvas-status">
        <h2>{x('connection')}</h2>
        <p>
          <span className={'status-dot ' + (synced ? 'on' : 'off')} aria-hidden="true" />
          <b>{synced ? x('connected') : x('notSynced')}</b>
        </p>
        <p>{program?.name[lang]} · {program?.canvas}</p>
        <p className="muted">{x('note')}</p>
        {lastSync ? <p className="muted">{x('lastSync')}: {lastSync}</p> : null}
        <div className="actions">
          <button className="btn" type="button" disabled={busy} onClick={sync}>{busy ? x('syncing') : synced ? x('resync') : x('sync')}</button>
          {synced ? <button className="btn-ghost" type="button" onClick={() => setReset(true)}>{x('disconnect')}</button> : null}
        </div>
      </div>

      {synced ? (
        <>
          <section className="section">
            <h2>{x('courses')}</h2>
            <div className="cards">
              {COURSES.map((c) => (
                <div className="card" key={c.id}>
                  <span className="tag">{c.canvas}</span>
                  <h3>{c.code} · {c.title[lang]}</h3>
                  <p className="muted">{x('instructor')}: {c.instructor}</p>
                  <div className="bar"><span style={{ width: c.progress + '%' }} /></div>
                  <p>{c.progress}% · {c.grade}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="section panel table-wrap">
            <h2>{x('assignments')}</h2>
            <table className="table">
              <tbody>
                {ASSIGNMENTS.map((a) => {
                  const course = COURSES.find((c) => c.id === a.courseId)
                  return (
                    <tr key={a.id}>
                      <td>{a.title[lang]}<br /><span className="muted">{course?.code}</span></td>
                      <td>{x('due')} {a.due}</td>
                      <td><span className={'pill ' + a.status}>{x(a.status)}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </section>

          <section className="section two">
            <div className="panel">
              <h2>{x('modules')}</h2>
              {MODULES.map((m) => (
                <div key={m.course}>
                  <h3>{m.course}</h3>
                  <ul>{m.items.map((i) => <li key={i.en}>{i[lang]}</li>)}</ul>
                </div>
              ))}
            </div>
            <div className="panel">
              <h2>{x('announcements')}</h2>
              {ANNOUNCEMENTS.map((a) => (
                <p key={a.when}><b>{a.title[lang]}</b> <span className="muted">{a.when}</span><br />{a.body[lang]}</p>
              ))}
            </div>
          </section>

          <section className="section panel table-wrap">
            <h2>{x('gradebook')}</h2>
            <table className="table">
              <tbody>
                {COURSES.map((c) => (
                  <tr key={c.id}><td>{c.title[lang]}</td><td>{c.grade}</td><td>{c.progress}%</td></tr>
                ))}
              </tbody>
            </table>
          </section>

          {log.length ? (
            <section className="section panel">
              <h2>{x('log')}</h2>
              <ul>{log.map((l) => <li key={l}>{l}</li>)}</ul>
            </section>
          ) : null}
        </>
      ) : null}
    </div>
  )
}
