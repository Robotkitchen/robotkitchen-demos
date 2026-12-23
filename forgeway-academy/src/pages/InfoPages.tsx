import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CAMPUSES } from '../data/campus'
import { PROGRAMS } from '../data/programs'
import { useStore } from '../store'
import { PageBanner, PhotoStrip } from '../components/PhotoStrip'
import { CAMPUS_PHOTOS, GRADUATION_PHOTOS, STUDENT_PHOTOS, TEACHER_PHOTOS, r2photo } from '../data/gallery'

type Lang = 'en' | 'zh' | 'es'
type L3 = Record<Lang, string>
const L = (en: string, zh: string, es: string): L3 => ({ en, zh, es })

const STAFF: { name: string; role: L3; bio: L3; photo: string }[] = [
  { name: 'Dana Holt', role: L('Lead welding instructor', '焊接主任講師', 'Instructora principal de soldadura'), bio: L('Former structural welder with 18 years in fabrication shops.', '曾任結構焊工，在加工廠有 18 年經驗。', 'Ex soldadora estructural con 18 años en talleres de fabricación.'), photo: 'teacher-01-welding' },
  { name: 'Luis Ortega', role: L('Blueprint and machining instructor', '藍圖與機械加工講師', 'Instructor de planos y mecanizado'), bio: L('Teaches print reading and CNC setup.', '教授圖面判讀與 CNC 設定。', 'Enseña lectura de planos y configuración CNC.'), photo: 'teacher-10-machining' },
  { name: 'Priya Natarajan', role: L('Electrical instructor', '電氣講師', 'Instructora de electricidad'), bio: L('Licensed electrician focused on residential and commercial wiring labs.', '持照電工，專注住宅與商業配線實作。', 'Electricista con licencia enfocada en laboratorios de cableado.'), photo: 'teacher-03-electrical' },
  { name: 'Marcus Bell', role: L('HVAC and solar instructor', 'HVAC 與太陽能講師', 'Instructor de HVAC y solar'), bio: L('Coaches heating, cooling, and rooftop solar installs.', '指導冷暖空調與屋頂太陽能安裝。', 'Guía instalaciones de climatización y solar.'), photo: 'teacher-05-hvac' },
  { name: 'Aisha Rahman', role: L('Healthcare programs instructor', '醫療課程講師', 'Instructora de programas de salud'), bio: L('Registered nurse leading nursing assistant labs.', '註冊護理師，帶領護理助理實習。', 'Enfermera registrada a cargo de laboratorios de asistente.'), photo: 'teacher-07-nursing' },
  { name: 'Grace Lin', role: L('Student advisor', '學生顧問', 'Asesora estudiantil'), bio: L('Helps students with enrollment, payments, and schedules.', '協助學生處理註冊、付款與課表。', 'Ayuda con inscripción, pagos y horarios.'), photo: 'campus-02-open-house' },
  { name: 'Tomás Rivera', role: L('Career and job placement coordinator', '職涯與就業安置協調員', 'Coordinador de empleo'), bio: L('Connects graduates with employers and apprenticeship partners.', '協助畢業生與雇主及學徒合作夥伴媒合。', 'Conecta egresados con empleadores y aprendizajes.'), photo: 'graduation-08-certificate-handshake' },
  { name: 'Hannah Brooks', role: L('Culinary instructor', '廚藝講師', 'Instructora de cocina'), bio: L('Restaurant chef teaching kitchen stations and food safety.', '餐廳主廚，教授廚藝崗位與食品安全。', 'Chef de restaurante que enseña estaciones y seguridad alimentaria.'), photo: 'teacher-09-culinary' },
]

const BOARD: { name: string; role: L3 }[] = [
  { name: 'Robert Chen', role: L('Board chair (sample)', '董事長（範例）', 'Presidente de la junta (ejemplo)') },
  { name: 'Marisol Vega', role: L('Vice chair (sample)', '副董事長（範例）', 'Vicepresidenta (ejemplo)') },
  { name: 'Samuel Adeyemi', role: L('Treasurer (sample)', '財務長（範例）', 'Tesorero (ejemplo)') },
  { name: 'Karen Whitfield', role: L('Employer partner seat (sample)', '雇主合作代表（範例）', 'Representante de empleadores (ejemplo)') },
  { name: 'David Okafor', role: L('Graduate representative (sample)', '畢業生代表（範例）', 'Representante de egresados (ejemplo)') },
]

const EVENTS: { date: string; title: L3; place: L3; kind: L3; photo: string }[] = [
  { date: '2027-02-14', title: L('Financial aid help night', '助學金協助夜', 'Noche de ayuda financiera'), place: L('Newark Shop, Hall B', '紐華克工場 B 廳', 'Taller Newark, Sala B'), kind: L('Students', '學生', 'Estudiantes'), photo: 'campus-04-classroom-lecture' },
  { date: '2027-02-20', title: L('Employer shop walk', '雇主工場參訪', 'Recorrido de empleadores'), place: L('Newark Bay 3', '紐華克 3 號工場', 'Taller 3 de Newark'), kind: L('Employers', '雇主', 'Empleadores'), photo: 'teacher-06-automotive' },
  { date: '2027-03-06', title: L('Spring open house', '春季開放日', 'Jornada de puertas abiertas'), place: L('Workshop hall, Newark', '紐華克工場大廳', 'Nave de talleres, Newark'), kind: L('Public', '大眾', 'Público'), photo: 'campus-02-open-house' },
  { date: '2027-03-20', title: L('Community ramp build day', '社區坡道建造日', 'Día de construcción de rampas'), place: L('Neighborhood partner homes', '社區合作住宅', 'Viviendas colaboradoras'), kind: L('Volunteers', '志工', 'Voluntarios'), photo: 'campus-03-community-service' },
  { date: '2027-04-10', title: L('Solar installation showcase', '太陽能安裝成果展', 'Muestra de instalación solar'), place: L('Training yard', '訓練場', 'Patio de formación'), kind: L('Public', '大眾', 'Público'), photo: 'teacher-11-solar' },
  { date: '2027-06-12', title: L('Summer commencement', '夏季畢業典禮', 'Graduación de verano'), place: L('Newark campus auditorium', '紐華克校區禮堂', 'Auditorio del campus de Newark'), kind: L('Graduates', '畢業生', 'Egresados'), photo: 'graduation-04-stage' },
]

export function AboutPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  return (
    <div className="page">
      <span className="tag">{zh ? '範例內容' : es ? 'Contenido de ejemplo' : 'Sample content'}</span>
      <h1>{zh ? '關於 Forgeway Trade Academy' : es ? 'Sobre Forgeway Trade Academy' : 'About Forgeway Trade Academy'}</h1>
      <p className="lead">{zh ? '以實作為本的技職教育，協助成年人在工場中學會一技之長，並銜接就業。' : es ? 'Formación técnica práctica que ayuda a adultos a aprender un oficio en el taller y encontrar empleo.' : 'Hands-on trade education that helps adults learn a craft in the shop and move into work.'}</p>
      <PageBanner src={r2photo('campus-01-workshop-exterior')} alt="Students walking to the training workshop building" />
      <section className="section two">
        <div className="panel">
          <h2>{zh ? '使命' : es ? 'Misión' : 'Mission'}</h2>
          <p>{zh ? '讓每位學生都能在安全、設備完善的工場中練習，取得業界認可的技能，並在畢業前就與雇主建立連結。' : es ? 'Que cada estudiante practique en talleres seguros y bien equipados, obtenga destrezas reconocidas por la industria y conecte con empleadores antes de graduarse.' : 'Every student practices in safe, well-equipped shops, earns industry-recognized skills, and connects with employers before graduation.'}</p>
        </div>
        <div className="panel">
          <h2>{zh ? '願景' : es ? 'Visión' : 'Vision'}</h2>
          <p>{zh ? '建立一個規劃中的 14 州校區網絡，讓技職訓練、出席、證照與就業媒合都在同一個系統中完成。' : es ? 'Una red planificada de campus en 14 estados donde formación, asistencia, credenciales y empleo vivan en un solo sistema.' : 'A planned 14-state campus network where training, attendance, credentials, and job matching live in one system.'}</p>
        </div>
      </section>
      <section className="section">
        <h2>{zh ? '我們的做法' : es ? 'Cómo trabajamos' : 'How we work'}</h2>
        <div className="cards">
          {[
            L('Small shop classes with instructors who worked in the trade.', '小班工場課程，由曾在業界工作的講師授課。', 'Clases pequeñas con instructores que trabajaron en el oficio.'),
            L('Skills checked step by step, from practice to pass.', '技能逐步檢核，從練習到通過。', 'Destrezas verificadas paso a paso, de práctica a aprobado.'),
            L('Coursework connected to Canvas with sample sync.', '課程內容與 Canvas 連結，提供範例同步。', 'Cursos conectados con Canvas mediante sincronización de ejemplo.'),
            L('Job matching and employer introductions for graduates.', '為畢業生提供就業媒合與雇主引薦。', 'Empleo y presentaciones a empleadores para egresados.'),
          ].map((v) => <div className="card" key={v.en}>{v[lang]}</div>)}
        </div>
      </section>
      <div className="stats">
        <div className="stat"><b>{PROGRAMS.length}</b><span>{zh ? '課程' : es ? 'Programas' : 'Programs'}</span></div>
        <div className="stat"><b>{CAMPUSES.length}</b><span>{zh ? '州校區' : es ? 'Estados' : 'State campuses'}</span></div>
        <div className="stat"><b>{STAFF.length}</b><span>{zh ? '範例教職員' : es ? 'Personal de ejemplo' : 'Sample staff'}</span></div>
      </div>
      <PhotoStrip title={zh ? '校園生活' : es ? 'Vida del campus' : 'Campus life'} more={{ to: '/gallery', label: zh ? '照片集' : es ? 'Galería' : 'Gallery' }} items={[STUDENT_PHOTOS[1], TEACHER_PHOTOS[3], STUDENT_PHOTOS[10], CAMPUS_PHOTOS[2]]} />
      <div className="actions"><Link className="btn" to="/enroll">{zh ? '開始註冊' : es ? 'Inscribirse' : 'Start enrollment'}</Link><Link className="btn-ghost" to="/staff">{zh ? '認識師資' : es ? 'Conocer al personal' : 'Meet the staff'}</Link></div>
    </div>
  )
}

export function EventsPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const [rsvp, setRsvp] = useState<string[]>([])
  return (
    <div className="page">
      <span className="tag">{zh ? '範例活動' : es ? 'Eventos de ejemplo' : 'Sample events'}</span>
      <h1>{zh ? '活動' : es ? 'Eventos' : 'Events'}</h1>
      <p className="lead">{zh ? '開放日、雇主參訪、社區服務與畢業典禮。' : es ? 'Puertas abiertas, visitas de empleadores, servicio comunitario y graduaciones.' : 'Open houses, employer visits, community service, and graduation.'}</p>
      <div className="cards event-cards">
        {EVENTS.map((e) => (
          <div className="card event-card" key={e.date}>
            <img className="card-photo" src={r2photo(e.photo)} alt={e.title.en} width={1152} height={864} loading="lazy" />
            <span className="tag">{e.kind[lang]}</span>
            <h3>{e.title[lang]}</h3>
            <p>{e.date} · {e.place[lang]}</p>
            <button className="mini" type="button" onClick={() => setRsvp((c) => c.includes(e.date) ? c.filter((d) => d !== e.date) : [...c, e.date])}>
              {rsvp.includes(e.date) ? (zh ? '已報名（示範）✓' : es ? 'Inscrito (demo) ✓' : 'RSVP saved (demo) ✓') : (zh ? '我要參加（示範）' : es ? 'Asistir (demo)' : 'RSVP (demo)')}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export function StaffPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const [volunteer, setVolunteer] = useState(false)
  return (
    <div className="page">
      <span className="tag">{zh ? '虛構人物' : es ? 'Personas ficticias' : 'Fictional people'}</span>
      <h1>{zh ? '師資與董事會' : es ? 'Personal y junta' : 'Staff and board'}</h1>
      <p className="lead">{zh ? '講師、學生服務與就業安置團隊（範例）。' : es ? 'Instructores, servicios estudiantiles y empleo (ejemplo).' : 'Instructors, student services, and job placement (sample).'}</p>
      <div className="cards staff-cards">
        {STAFF.map((s) => (
          <div className="card staff-card" key={s.name}>
            <img className="card-photo" src={r2photo(s.photo)} alt={s.role.en} width={1152} height={864} loading="lazy" />
            <h3>{s.name}</h3>
            <p><b>{s.role[lang]}</b></p>
            <p className="muted">{s.bio[lang]}</p>
          </div>
        ))}
      </div>
      <section className="section panel table-wrap">
        <h2>{zh ? '董事會' : es ? 'Junta directiva' : 'Board of directors'}</h2>
        <table className="table"><tbody>{BOARD.map((b) => <tr key={b.name}><td>{b.name}</td><td>{b.role[lang]}</td></tr>)}</tbody></table>
      </section>
      <section className="section two">
        <div>
          <img className="campus-photo" src={r2photo('campus-03-community-service')} alt="Students building a ramp and sorting donated food" width={1152} height={864} loading="lazy" />
        </div>
        <div className="panel">
          <h2>{zh ? '志工' : es ? 'Voluntariado' : 'Volunteers'}</h2>
          <p>{zh ? '志工協助開放日、社區坡道建造與食物分裝。' : es ? 'Los voluntarios ayudan en puertas abiertas, rampas comunitarias y reparto de alimentos.' : 'Volunteers help at open houses, community ramp builds, and food packing.'}</p>
          <button className="btn" type="button" onClick={() => setVolunteer(true)}>{volunteer ? (zh ? '感謝報名（示範）' : es ? 'Gracias (demo)' : 'Thanks for signing up (demo)') : (zh ? '成為志工（示範）' : es ? 'Ser voluntario (demo)' : 'Become a volunteer (demo)')}</button>
        </div>
      </section>
      <section className="section panel">
        <h2>{zh ? '支持者與捐助者' : es ? 'Colaboradores y donantes' : 'Supporters and donors'}</h2>
        <p>{zh ? '範例合作夥伴：Example Fabrication Co.、Sample Steel Works、Demo Mechanical LLC、Example Property Group、Newark 社區基金（虛構）。' : es ? 'Socios de ejemplo: Example Fabrication Co., Sample Steel Works, Demo Mechanical LLC, Example Property Group, Fondo Comunitario de Newark (ficticios).' : 'Sample partners: Example Fabrication Co., Sample Steel Works, Demo Mechanical LLC, Example Property Group, and the Newark Community Fund (fictional).'}</p>
        <PhotoStrip items={[GRADUATION_PHOTOS[2], GRADUATION_PHOTOS[6], TEACHER_PHOTOS[8]]} />
      </section>
    </div>
  )
}

export function ContactPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', topic: 'enroll', message: '' })
  return (
    <div className="page">
      <span className="tag">{zh ? '示範表單' : es ? 'Formulario demo' : 'Demo form'}</span>
      <h1>{zh ? '聯絡我們' : es ? 'Contacto' : 'Contact us'}</h1>
      <p className="lead">{zh ? '詢問課程、註冊、雇主合作或參訪。' : es ? 'Pregunta por programas, inscripción, empleadores o visitas.' : 'Ask about programs, enrollment, employer partnerships, or visits.'}</p>
      <section className="section two">
        <form className="panel" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
          <div className="field"><label htmlFor="c-name">{zh ? '姓名' : es ? 'Nombre' : 'Name'}</label><input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="field"><label htmlFor="c-email">Email</label><input id="c-email" type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="field"><label htmlFor="c-topic">{zh ? '主題' : es ? 'Tema' : 'Topic'}</label>
            <select id="c-topic" value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })}>
              <option value="enroll">{zh ? '註冊' : es ? 'Inscripción' : 'Enrollment'}</option>
              <option value="employer">{zh ? '雇主合作' : es ? 'Empleadores' : 'Employer partnership'}</option>
              <option value="visit">{zh ? '參訪' : es ? 'Visita' : 'Campus visit'}</option>
            </select>
          </div>
          <div className="field"><label htmlFor="c-msg">{zh ? '訊息' : es ? 'Mensaje' : 'Message'}</label><textarea id="c-msg" rows={4} required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} /></div>
          <button className="btn" type="submit">{zh ? '送出（示範）' : es ? 'Enviar (demo)' : 'Send (demo)'}</button>
          {sent ? <p role="status">{zh ? '已收到您的訊息（示範，不會真的寄出）。' : es ? 'Mensaje recibido (demo, no se envía).' : 'Message received (demo, nothing is actually sent).'}</p> : null}
        </form>
        <div className="panel">
          <h2>Forgeway Newark Shop</h2>
          <p>{zh ? '招生辦公室（範例）' : es ? 'Oficina de admisiones (ejemplo)' : 'Admissions office (sample)'}<br />admissions@forgeway.example<br />(555) 010-0140</p>
          <p className="muted">{zh ? '週一至週五 9:00–18:00' : es ? 'Lunes a viernes 9:00–18:00' : 'Monday to Friday 9:00–18:00'}</p>
          <iframe className="map" title="Forgeway Newark Shop map" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src="https://maps.google.com/maps?q=Newark%20New%20Jersey&output=embed" />
        </div>
      </section>
      <PhotoStrip items={CAMPUS_PHOTOS} />
    </div>
  )
}
