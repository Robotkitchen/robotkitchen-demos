import type { Assignment, ChecklistTask, Course, Localized, PortfolioItem } from '../types'

function L(en: string, zh: string, es: string): Localized {
  return { en, zh, es }
}

export const SAMPLE_STUDENT = {
  firstName: 'Jordan',
  lastName: 'Hale',
  email: 'jordan.hale@example.forgeway.edu',
  phone: '2015550148',
  city: 'Newark',
  state: 'NJ',
  programId: 'welding',
  startTerm: 'Spring 2027',
}

export const CHECKLIST_SEED: ChecklistTask[] = [
  { id: 'app', group: 'admission', status: 'done' },
  { id: 'id', group: 'admission', status: 'done' },
  { id: 'transcript', group: 'admission', status: 'progress' },
  { id: 'orient', group: 'admission', status: 'todo' },
  { id: 'fafsa', group: 'aid', status: 'progress' },
  { id: 'verify', group: 'aid', status: 'todo' },
  { id: 'award', group: 'aid', status: 'todo' },
  { id: 'shopgrant', group: 'scholarship', status: 'progress' },
  { id: 'toolfund', group: 'scholarship', status: 'todo' },
]

export const CHECKLIST_LABELS: Record<string, Localized> = {
  app: L('Submit sample application', '送出範例申請', 'Enviar solicitud de ejemplo'),
  id: L('Upload sample photo ID', '上傳範例證件照', 'Subir identificación de ejemplo'),
  transcript: L('Send prior school record', '寄送先前學校紀錄', 'Enviar historial escolar previo'),
  orient: L('Book orientation session', '預約說明會', 'Reservar sesión de orientación'),
  fafsa: L('Start FAFSA worksheet', '開始 FAFSA 工作表', 'Empezar hoja de FAFSA'),
  verify: L('Complete aid verification', '完成補助驗證', 'Completar verificación de ayuda'),
  award: L('Review sample aid award', '查看範例補助結果', 'Revisar adjudicación de ayuda de ejemplo'),
  shopgrant: L('Apply for shop grant', '申請工場獎助', 'Solicitar beca de taller'),
  toolfund: L('Request tool fund', '申請工具補助', 'Solicitar fondo de herramientas'),
}

export const COURSES: Course[] = [
  { id: 'weld-core', programId: 'welding', code: 'WELD 140', title: L('Core Welding', '核心焊接', 'Soldadura básica'), progress: 68, grade: 'B+', instructor: 'Dana Holt', canvas: 'FW-WELD-140' },
  { id: 'weld-print', programId: 'welding', code: 'WELD 118', title: L('Blueprint Reading', '藍圖判讀', 'Lectura de planos'), progress: 81, grade: 'A-', instructor: 'Luis Ortega', canvas: 'FW-WELD-118' },
  { id: 'shop-safe', programId: 'welding', code: 'SHOP 100', title: L('Shop Safety', '工場安全', 'Seguridad de taller'), progress: 94, grade: 'A', instructor: 'Dana Holt', canvas: 'FW-SHOP-100' },
]

export const ASSIGNMENTS: Assignment[] = [
  { id: 'a1', courseId: 'weld-core', title: L('GMAW fillet coupon', 'GMAW 填角試片', 'Cupón de filete GMAW'), due: '2027-02-12', status: 'upcoming' },
  { id: 'a2', courseId: 'weld-core', title: L('Pipe fit photo log', '管件組裝照片紀錄', 'Registro fotográfico de ajuste de tubería'), due: '2027-02-04', status: 'late' },
  { id: 'a3', courseId: 'weld-print', title: L('Weld symbol quiz', '焊接符號測驗', 'Prueba de símbolos de soldadura'), due: '2027-02-10', status: 'upcoming' },
  { id: 'a4', courseId: 'shop-safe', title: L('Lockout checklist', '上鎖檢核表', 'Lista de bloqueo'), due: '2027-01-28', status: 'done' },
  { id: 'a5', courseId: 'weld-print', title: L('Isometric sketch', '等角草圖', 'Boceto isométrico'), due: '2027-02-18', status: 'upcoming' },
]

export const ATTENDANCE_LOG = [
  { date: '2027-02-02', course: 'WELD 140', status: 'present' as const },
  { date: '2027-02-03', course: 'SHOP 100', status: 'present' as const },
  { date: '2027-02-04', course: 'WELD 118', status: 'late' as const },
  { date: '2027-02-05', course: 'WELD 140', status: 'present' as const },
  { date: '2027-02-06', course: 'WELD 140', status: 'absent' as const },
  { date: '2027-02-09', course: 'WELD 118', status: 'present' as const },
]

export const SCHEDULE = [
  { day: L('Monday', '星期一', 'Lunes'), time: '8:00–11:30', title: L('WELD 140 shop', 'WELD 140 工場', 'Taller WELD 140'), room: 'Bay 3' },
  { day: L('Tuesday', '星期二', 'Martes'), time: '9:00–10:30', title: L('WELD 118 prints', 'WELD 118 圖說', 'Planos WELD 118'), room: 'Room 12' },
  { day: L('Wednesday', '星期三', 'Miércoles'), time: '8:00–11:30', title: L('WELD 140 shop', 'WELD 140 工場', 'Taller WELD 140'), room: 'Bay 3' },
  { day: L('Thursday', '星期四', 'Jueves'), time: '13:00–15:00', title: L('SHOP 100 safety', 'SHOP 100 安全', 'Seguridad SHOP 100'), room: 'Lab A' },
  { day: L('Friday', '星期五', 'Viernes'), time: '8:00–12:00', title: L('Open shop practice', '工場自主練習', 'Práctica abierta de taller'), room: 'Bay 3' },
]

export const NEWS = [
  { id: 'n1', title: L('Spring shop hours posted', '春季工場時段已公布', 'Horario de taller de primavera publicado'), body: L('Bay 3 stays open Friday mornings for practice. Example notice.', 'Bay 3 週五早上開放練習。範例公告。', 'La bahía 3 abre los viernes por la mañana para práctica. Aviso de ejemplo.') },
  { id: 'n2', title: L('Canvas grade sync tonight', '今晚進行 Canvas 成績同步', 'Sincronización de notas de Canvas esta noche'), body: L('Demo notice: coursework remains in Canvas.', '示範公告：課業仍保留在 Canvas。', 'Aviso de demo: el trabajo del curso permanece en Canvas.') },
]

export const EVENTS = [
  { id: 'e1', title: L('Employer shop walk', '雇主工場參訪', 'Recorrido de empleadores'), when: '2027-02-20 16:00', place: 'Newark Bay 3' },
  { id: 'e2', title: L('FAFSA help night', 'FAFSA 協助夜', 'Noche de ayuda FAFSA'), when: '2027-02-14 18:00', place: 'Hall B' },
]

export const CLUBS = [
  { id: 'c1', name: L('Weld Guild', '焊接社', 'Gremio de soldadura'), blurb: L('After-hours coupons and critique.', '課後試片與講評。', 'Cupones y crítica fuera de horario.') },
  { id: 'c2', name: L('Campus Makers', '校區創客', 'Creadores del campus'), blurb: L('Cross-program build nights.', '跨學程製作夜。', 'Noches de construcción entre programas.') },
]

export const COLLABORATORS = [
  { id: 'p1', name: 'Luis Ortega', role: L('Prints instructor', '圖說講師', 'Instructor de planos') },
  { id: 'p2', name: 'Shop peer: Riley Chen', role: L('Study partner', '讀書夥伴', 'Compañero de estudio') },
]

export const KB = [
  { id: 'k1', q: L('Where do I submit coursework?', '課業要交到哪裡？', '¿Dónde entrego el trabajo del curso?'), a: L('Submit coursework in Canvas. This portal shows progress and the demo sync.', '請在 Canvas 繳交課業。此入口顯示進度與示範同步。', 'Entrega el trabajo en Canvas. Este portal muestra el progreso y la sincronización de demo.') },
  { id: 'k2', q: L('How do I reset a portal password?', '如何重設入口密碼？', '¿Cómo restablezco la contraseña del portal?'), a: L('This demo has no login. Use the role switcher instead.', '此示範沒有登入。請改用角色切換。', 'Esta demo no tiene inicio de sesión. Usa el selector de roles.') },
  { id: 'k3', q: L('When does the Canvas sync run?', 'Canvas 同步何時執行？', '¿Cuándo corre la sincronización de Canvas?'), a: L('After the demo enrollment payment, the simulated sync adds the student to the matching Canvas course.', '示範註冊付款後，模擬同步會把學生加入對應的 Canvas 課程。', 'Después del pago de inscripción de demo, la sincronización simulada agrega al estudiante al curso de Canvas correspondiente.') },
  { id: 'k4', q: L('Who do I ask about FAFSA?', 'FAFSA 要問誰？', '¿A quién pregunto sobre FAFSA?'), a: L('Open a support ticket or attend the sample FAFSA help night.', '開啟協助單或參加範例 FAFSA 協助夜。', 'Abre un ticket de soporte o asiste a la noche de ayuda FAFSA de ejemplo.') },
]

export const PORTFOLIO_SEED: PortfolioItem[] = [
  { id: 'pf1', programId: 'welding', year: '2027', title: L('Pipe root coupon', '管件根部試片', 'Cupón de raíz de tubería'), summary: L('GTAW root and hot pass on 6-inch sample pipe.', '6 吋範例管的 GTAW 根部與熱道。', 'Raíz GTAW y pase caliente en tubería de muestra de 6 pulgadas.') },
  { id: 'pf2', programId: 'welding', year: '2027', title: L('Shop safety board', '工場安全看板', 'Tablero de seguridad de taller'), summary: L('Photo log of lockout stations in Bay 3.', 'Bay 3 上鎖站的照片紀錄。', 'Registro fotográfico de estaciones de bloqueo en la bahía 3.') },
]

export const CLASS_ROSTER = [
  { studentId: 's1', name: 'Jordan Hale' },
  { studentId: 's2', name: 'Priya Shah' },
  { studentId: 's3', name: 'Mateo Ruiz' },
  { studentId: 's4', name: 'Amina Cole' },
  { studentId: 's5', name: 'Chris Nguyen' },
]

export const WELD_SKILLS = ['SMAW plate', 'GMAW fillet', 'GTAW root', 'Cut and fit']
