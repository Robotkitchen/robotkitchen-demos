import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { PageBanner } from '../components/PhotoStrip'
import { r2photo } from '../data/gallery'

type Lang = 'en' | 'zh' | 'es'
type L3 = Record<Lang, string>
const L = (en: string, zh: string, es: string): L3 => ({ en, zh, es })

const DONORS: { name: string; kind: L3; gift: L3 }[] = [
  { name: 'Example Fabrication Co.', kind: L('Employer partner', '雇主合作夥伴', 'Empleador socio'), gift: L('Welding equipment and paid externships', '焊接設備與帶薪實習', 'Equipo de soldadura y prácticas pagadas') },
  { name: 'Sample Steel Works', kind: L('Employer partner', '雇主合作夥伴', 'Empleador socio'), gift: L('Steel stock for shop projects', '工場專題用鋼材', 'Acero para proyectos de taller') },
  { name: 'Newark Community Fund (fictional)', kind: L('Foundation', '基金會', 'Fundación'), gift: L('Tuition scholarships for 24 students', '24 名學生的學費獎學金', 'Becas para 24 estudiantes') },
  { name: 'Demo Mechanical LLC', kind: L('Employer partner', '雇主合作夥伴', 'Empleador socio'), gift: L('HVAC trainers and apprenticeship slots', 'HVAC 訓練機與學徒名額', 'Entrenadores HVAC y plazas de aprendizaje') },
  { name: 'Garden State Builders Guild (fictional)', kind: L('Trade association', '工會協會', 'Asociación gremial'), gift: L('Tool kits for carpentry graduates', '木工畢業生工具組', 'Kits de herramientas para egresados de carpintería') },
  { name: 'The Alvarez Family (fictional)', kind: L('Individual donors', '個人捐助者', 'Donantes individuales'), gift: L('Emergency student support fund', '學生急難救助基金', 'Fondo de apoyo de emergencia') },
  { name: 'Example Solar NJ', kind: L('Employer partner', '雇主合作夥伴', 'Empleador socio'), gift: L('Solar panel training arrays', '太陽能板訓練陣列', 'Arreglos solares de práctica') },
  { name: 'Forgeway Alumni Circle (fictional)', kind: L('Alumni', '校友', 'Egresados'), gift: L('Mentoring and interview practice', '導師指導與面試練習', 'Mentoría y práctica de entrevistas') },
]

const TIERS: { name: L3; amount: string; perks: L3 }[] = [
  { name: L('Shop Friend', '工場之友', 'Amigo del taller'), amount: '$50', perks: L('Name on the sample donor wall', '列入範例捐助牆', 'Nombre en el muro de donantes') },
  { name: L('Tool Sponsor', '工具贊助', 'Patrocinador de herramientas'), amount: '$250', perks: L('Funds a student tool kit', '資助一套學生工具', 'Financia un kit de herramientas') },
  { name: L('Scholarship Partner', '獎學金夥伴', 'Socio de becas'), amount: '$1,000', perks: L('Supports one term of tuition', '支持一學期學費', 'Apoya un periodo de matrícula') },
  { name: L('Program Patron', '學程贊助', 'Patrocinador de programa'), amount: '$5,000', perks: L('Equips a shop bay for a program', '為學程裝備一間工場', 'Equipa un taller para un programa') },
]

export function DonorsPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const [pledged, setPledged] = useState<string | null>(null)
  return (
    <div className="page">
      <span className="tag">{zh ? '虛構捐助者' : es ? 'Donantes ficticios' : 'Fictional donors'}</span>
      <h1>{zh ? '捐助者與支持者' : es ? 'Donantes y colaboradores' : 'Donors and supporters'}</h1>
      <p className="lead">{zh ? '感謝支持 Forgeway 學生的雇主、基金會、校友與個人（範例資料）。' : es ? 'Gracias a empleadores, fundaciones, egresados y personas que apoyan a estudiantes (datos de ejemplo).' : 'Thank you to the employers, foundations, alumni, and individuals who support Forgeway students (sample data).'}</p>
      <PageBanner src={r2photo('graduation-07-family-photo')} alt="Graduate posing with family" />
      <div className="stats">
        <div className="stat"><b>{DONORS.length}</b><span>{zh ? '範例支持者' : es ? 'Colaboradores' : 'Sample supporters'}</span></div>
        <div className="stat"><b>24</b><span>{zh ? '獎學金名額' : es ? 'Becas' : 'Scholarships'}</span></div>
        <div className="stat"><b>6</b><span>{zh ? '設備捐贈工場' : es ? 'Talleres equipados' : 'Equipped shop bays'}</span></div>
      </div>
      <section className="section panel table-wrap">
        <h2>{zh ? '支持者名單' : es ? 'Lista de colaboradores' : 'Supporter list'}</h2>
        <table className="table">
          <thead><tr><th>{zh ? '名稱' : es ? 'Nombre' : 'Name'}</th><th>{zh ? '類型' : es ? 'Tipo' : 'Type'}</th><th>{zh ? '支持內容' : es ? 'Aporte' : 'Support'}</th></tr></thead>
          <tbody>{DONORS.map((d) => <tr key={d.name}><td>{d.name}</td><td>{d.kind[lang]}</td><td>{d.gift[lang]}</td></tr>)}</tbody>
        </table>
      </section>
      <section className="section">
        <h2>{zh ? '支持方式' : es ? 'Formas de apoyar' : 'Ways to give'}</h2>
        <div className="cards">
          {TIERS.map((t) => (
            <div className="card" key={t.amount}>
              <h3>{t.name[lang]}</h3>
              <p><b>{t.amount}</b> <span className="muted">{zh ? '範例' : es ? 'ejemplo' : 'example'}</span></p>
              <p className="muted">{t.perks[lang]}</p>
              <button className="mini" type="button" onClick={() => setPledged(t.name.en)}>{pledged === t.name.en ? (zh ? '感謝支持（示範）' : es ? 'Gracias (demo)' : 'Thank you (demo) ✓') : (zh ? '選擇（示範）' : es ? 'Elegir (demo)' : 'Choose (demo)')}</button>
            </div>
          ))}
        </div>
        <p className="muted">{zh ? '示範網站，不會收取任何款項。' : es ? 'Sitio de demostración; no se cobra nada.' : 'Demo site. No payment is taken.'}</p>
      </section>
    </div>
  )
}

const ROLES: { title: L3; when: L3; body: L3; photo: string }[] = [
  { title: L('Open house guide', '開放日引導', 'Guía de puertas abiertas'), when: L('Weekends, 3 hours', '週末，3 小時', 'Fines de semana, 3 horas'), body: L('Welcome visitors and lead shop tours.', '接待訪客並帶領工場導覽。', 'Recibe visitantes y guía recorridos.'), photo: 'campus-02-open-house' },
  { title: L('Shop mentor', '工場導師', 'Mentor de taller'), when: L('Evenings, weekly', '每週晚上', 'Tardes, semanal'), body: L('Graduates coach current students on shop skills.', '畢業生指導在校學生工場技能。', 'Egresados guían a estudiantes en el taller.'), photo: 'teacher-02-carpentry' },
  { title: L('Community build crew', '社區建造隊', 'Cuadrilla comunitaria'), when: L('One Saturday a month', '每月一個週六', 'Un sábado al mes'), body: L('Build ramps and repair homes with students.', '與學生一起建造坡道、修繕住宅。', 'Construye rampas y repara viviendas.'), photo: 'campus-03-community-service' },
  { title: L('Mock interview coach', '模擬面試教練', 'Coach de entrevistas'), when: L('Spring term', '春季學期', 'Periodo de primavera'), body: L('Employer volunteers run practice interviews.', '雇主志工進行模擬面試。', 'Voluntarios empleadores hacen entrevistas.'), photo: 'graduation-08-certificate-handshake' },
  { title: L('Food packing helper', '食物分裝志工', 'Ayuda con alimentos'), when: L('Weekday mornings', '平日上午', 'Mañanas entre semana'), body: L('Sort and pack donated food for neighbors.', '為鄰居分裝捐贈食物。', 'Clasifica y empaca alimentos donados.'), photo: 'campus-03-community-service' },
  { title: L('Graduation day helper', '畢業典禮協助', 'Ayuda en graduación'), when: L('June and December', '六月與十二月', 'Junio y diciembre'), body: L('Help with seating, photos, and family welcome.', '協助座位、拍照與接待家屬。', 'Ayuda con asientos, fotos y bienvenida.'), photo: 'graduation-06-caps-toss' },
]

export function VolunteerPage() {
  const { state } = useStore()
  const lang = state.lang
  const zh = lang === 'zh', es = lang === 'es'
  const [picked, setPicked] = useState<string[]>([])
  const [sent, setSent] = useState(false)
  return (
    <div className="page">
      <span className="tag">{zh ? '範例內容' : es ? 'Contenido de ejemplo' : 'Sample content'}</span>
      <h1>{zh ? '招募志工' : es ? 'Voluntariado' : 'Volunteer with Forgeway'}</h1>
      <p className="lead">{zh ? '分享您的時間與經驗，陪伴學生學習與就業。' : es ? 'Comparte tu tiempo y experiencia para acompañar a los estudiantes.' : 'Share your time and experience to help students learn and find work.'}</p>
      <PageBanner src={r2photo('campus-03-community-service')} alt="Students building a ramp and sorting donated food" />
      <div className="cards event-cards">
        {ROLES.map((r) => (
          <div className="card event-card" key={r.title.en}>
            <img className="card-photo" src={r2photo(r.photo)} alt={r.title.en} width={1152} height={864} loading="lazy" />
            <h3>{r.title[lang]}</h3>
            <p className="muted">{r.when[lang]}</p>
            <p>{r.body[lang]}</p>
            <button className="mini" type="button" onClick={() => setPicked((c) => c.includes(r.title.en) ? c.filter((x) => x !== r.title.en) : [...c, r.title.en])}>
              {picked.includes(r.title.en) ? (zh ? '已選擇 ✓' : es ? 'Elegido ✓' : 'Selected ✓') : (zh ? '我想參加' : es ? 'Me interesa' : 'I am interested')}
            </button>
          </div>
        ))}
      </div>
      <form className="panel section" onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
        <h2>{zh ? '志工報名（示範）' : es ? 'Inscripción de voluntarios (demo)' : 'Volunteer sign-up (demo)'}</h2>
        <p className="muted">{picked.length ? (zh ? '已選角色：' : es ? 'Roles elegidos: ' : 'Selected roles: ') + picked.length : (zh ? '可先在上方選擇角色。' : es ? 'Puedes elegir roles arriba.' : 'You can pick roles above first.')}</p>
        <div className="two">
          <div className="field"><label htmlFor="v-name">{zh ? '姓名' : es ? 'Nombre' : 'Name'}</label><input id="v-name" required /></div>
          <div className="field"><label htmlFor="v-email">Email</label><input id="v-email" type="email" required /></div>
        </div>
        <button className="btn" type="submit">{zh ? '送出（示範）' : es ? 'Enviar (demo)' : 'Sign up (demo)'}</button>
        {sent ? <p role="status">{zh ? '已收到報名（示範，不會真的寄出）。' : es ? 'Inscripción recibida (demo).' : 'Sign-up received (demo, nothing is actually sent).'}</p> : null}
      </form>
      <p><Link to="/events">{zh ? '查看活動' : es ? 'Ver eventos' : 'See events'}</Link></p>
    </div>
  )
}
