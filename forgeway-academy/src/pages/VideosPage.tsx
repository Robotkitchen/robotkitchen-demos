import { Link } from 'react-router-dom'
import { useStore } from '../store'

type L3 = { en: string; zh: string; es: string }
const L = (en: string, zh: string, es: string): L3 => ({ en, zh, es })

const TEXT = {
  title: L('Videos', '影片', 'Videos'),
  lead: L(
    'Watch the Forgeway enrollment ad and step-by-step tutorials for the student portal, instructor side, admin view, job matching, and the Canvas demo.',
    '觀看 Forgeway 招生廣告，以及學生入口、講師端、管理端、就業媒合與 Canvas 示範的逐步教學。',
    'Mira el anuncio de inscripción de Forgeway y los tutoriales paso a paso del portal del estudiante, el lado del instructor, la vista de administración, el empleo y la demo de Canvas.',
  ),
  english: L('All videos are narrated in English.', '所有影片皆為英語旁白。', 'Todos los videos están narrados en inglés.'),
  adHeading: L('Enrollment ad', '招生廣告', 'Anuncio de inscripción'),
  tutorialsHeading: L('Tutorials', '教學影片', 'Tutoriales'),
  vertical: L('Vertical version (9:16)', '直式版本（9:16）', 'Versión vertical (9:16)'),
  landscape: L('Landscape version (16:9)', '橫式版本（16:9）', 'Versión horizontal (16:9)'),
  sample: L(
    'Robot Kitchen demo. Forgeway is a fictional school, and all people, records, and figures shown are sample data.',
    'Robot Kitchen 示範。Forgeway 為虛構學校，影片中的人物、紀錄與數字皆為範例資料。',
    'Demo de Robot Kitchen. Forgeway es una escuela ficticia y todas las personas, registros y cifras son datos de ejemplo.',
  ),
  instructorHeading: L('Instructor side', '講師端', 'Lado del instructor'),
  instructorLead: L(
    'See how instructors take attendance and record hands-on skill assessments.',
    '看看講師如何點名並記錄實作技能評量。',
    'Mira cómo los instructores toman asistencia y registran evaluaciones prácticas.',
  ),
  openInstructor: L('Open instructor side', '開啟講師端', 'Abrir lado del instructor'),
  back: L('Back to student home', '回到學生首頁', 'Volver al inicio del estudiante'),
}

const AD = {
  title: L('Why study at Forgeway Trade Academy', '為什麼選擇 Forgeway 技職學院', 'Por qué estudiar en Forgeway Trade Academy'),
  desc: L('A short enrollment ad about hands-on training, instructors, credentials, the student portal, and job matching.', '介紹實作訓練、講師指導、證照、學生入口與就業媒合的招生短片。', 'Un anuncio breve sobre formación práctica, instructores, credenciales, el portal y el empleo.'),
}

const TUTORIALS: { file: string; title: L3; desc: L3 }[] = [
  { file: 'tutorial-01-enroll', title: L('How to enroll', '如何註冊入學', 'Cómo inscribirse'), desc: L('Student info, choosing a program, the demo payment, and the Canvas sync.', '填寫學生資料、選擇學程、示範付款與 Canvas 同步。', 'Datos del estudiante, elegir programa, pago demo y sincronización con Canvas.') },
  { file: 'tutorial-02-view-courses', title: L('How to view courses', '如何查看課程', 'Cómo ver los cursos'), desc: L('Open Courses from the student portal and view a course dashboard.', '從學生入口開啟「課程」並查看課程頁面。', 'Abre Cursos desde el portal y mira el panel de un curso.') },
  { file: 'tutorial-03-view-grades', title: L('How to view grades', '如何查看成績', 'Cómo ver las calificaciones'), desc: L('Find Grades from the student home tile or the More tab.', '從學生首頁的成績磚或「更多」找到成績。', 'Encuentra Calificaciones desde el inicio o la pestaña Más.') },
  { file: 'tutorial-04-student-portal', title: L('Student portal tour', '學生入口導覽', 'Recorrido del portal'), desc: L('Progress at a glance, the hub tiles, contacts, and the More tab.', '進度總覽、功能磚、聯絡人與「更多」。', 'Progreso, accesos, contactos y la pestaña Más.') },
  { file: 'tutorial-05-instructor', title: L('Instructor side', '講師端', 'Lado del instructor'), desc: L('Take attendance and record skill assessments.', '點名並記錄技能評量。', 'Tomar asistencia y registrar evaluaciones.') },
  { file: 'tutorial-06-admin-14-states', title: L('Admin: 14-state view', '管理端：14 州檢視', 'Administración: vista de 14 estados'), desc: L('Enrollment, attendance, and graduation across 14 sample state campuses.', '14 個範例州校區的註冊、出席與畢業。', 'Inscripción, asistencia y graduación en 14 campus estatales de ejemplo.') },
  { file: 'tutorial-07-job-matching', title: L('Job matching', '就業媒合', 'Empleo'), desc: L('Student job matches, saved jobs, and the employer graduate search.', '學生職缺媒合、收藏職缺與雇主畢業生搜尋。', 'Vacantes para estudiantes, guardadas y búsqueda de egresados.') },
  { file: 'tutorial-08-canvas-demo', title: L('Canvas integration demo', 'Canvas 整合示範', 'Demo de integración con Canvas'), desc: L('The simulated Canvas sync, courses, assignments, and modules.', '模擬的 Canvas 同步、課程、作業與單元。', 'La sincronización simulada, cursos, tareas y módulos.') },
  { file: 'tutorial-09-checklist-schedule-attendance', title: L('Checklist, schedule and attendance', '清單、課表與出席', 'Lista, horario y asistencia'), desc: L('Enrollment tasks, the weekly schedule, and attendance records.', '註冊任務、每週課表與出席紀錄。', 'Tareas de inscripción, horario semanal y asistencia.') },
  { file: 'tutorial-10-support', title: L('Support and help tickets', '支援與協助單', 'Soporte y tickets'), desc: L('Advisor and instructor contacts, the knowledge base, and opening a ticket.', '顧問與講師聯絡方式、知識庫與開啟協助單。', 'Contactos, base de conocimiento y abrir un ticket.') },
]

function Player({ src, portrait }: { src: string; portrait?: boolean }) {
  return (
    <video
      className={`video-player ${portrait ? 'video-portrait' : 'video-landscape'}`}
      src={src}
      poster={src.replace('.mp4', '-poster.jpg')}
      controls
      playsInline
      preload="metadata"
    />
  )
}

export function VideosPage() {
  const { state } = useStore()
  const lang = state.lang
  const t = (key: keyof typeof TEXT) => TEXT[key][lang]
  return (
    <div className="page videos-page">
      <span className="tag">Robot Kitchen demo</span>
      <h1>{t('title')}</h1>
      <p className="lead">{t('lead')}</p>
      <p className="muted">{t('english')}</p>

      <section className="section panel">
        <h2>{t('instructorHeading')}</h2>
        <p>{t('instructorLead')}</p>
        <Link className="btn" to="/instructor">{t('openInstructor')}</Link>
      </section>

      <section className="section">
        <h2>{t('adHeading')}</h2>
        <div className="video-grid">
          <article className="card video-card">
            <Player src="/videos/forgeway-enrollment-ad-vertical-9x16.mp4" portrait />
            <h3>{AD.title[lang]}</h3>
            <p className="muted">{t('vertical')}</p>
            <p>{AD.desc[lang]}</p>
          </article>
          <article className="card video-card">
            <Player src="/videos/forgeway-enrollment-ad-landscape-16x9.mp4" />
            <h3>{AD.title[lang]}</h3>
            <p className="muted">{t('landscape')}</p>
            <p>{AD.desc[lang]}</p>
          </article>
        </div>
      </section>

      <section className="section">
        <h2>{t('tutorialsHeading')}</h2>
        <div className="video-grid">
          {TUTORIALS.map((item, index) => (
            <article className="card video-card" key={item.file}>
              <Player src={`/videos/${item.file}.mp4`} portrait />
              <h3>{index + 1}. {item.title[lang]}</h3>
              <p>{item.desc[lang]}</p>
            </article>
          ))}
        </div>
      </section>

      <p className="muted">{t('sample')}</p>
      <p><Link to="/student">{t('back')}</Link></p>
    </div>
  )
}
