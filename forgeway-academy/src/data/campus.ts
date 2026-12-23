import type { Campus, Graduate, Localized } from '../types'

function L(en: string, zh: string, es: string): Localized {
  return { en, zh, es }
}

export const CAMPUSES: Campus[] = [
  { id: 'nj', state: 'NJ', stateName: L('New Jersey', '紐澤西', 'Nueva Jersey'), city: 'Newark', name: L('Forgeway Newark Shop', 'Forgeway 紐華克工場', 'Taller Forgeway Newark'), enrolled: 842, attendance: 93, graduation: 81, flagship: true },
  { id: 'pa', state: 'PA', stateName: L('Pennsylvania', '賓夕法尼亞', 'Pensilvania'), city: 'Philadelphia', name: L('Forgeway Philadelphia Yard', 'Forgeway 費城場區', 'Patio Forgeway Philadelphia'), enrolled: 610, attendance: 91, graduation: 78 },
  { id: 'ny', state: 'NY', stateName: L('New York', '紐約', 'Nueva York'), city: 'Albany', name: L('Forgeway Albany Hall', 'Forgeway 奧爾巴尼館', 'Salón Forgeway Albany'), enrolled: 574, attendance: 90, graduation: 76 },
  { id: 'de', state: 'DE', stateName: L('Delaware', '德拉瓦', 'Delaware'), city: 'Wilmington', name: L('Forgeway Wilmington Bench', 'Forgeway 威明頓工作台', 'Banco Forgeway Wilmington'), enrolled: 288, attendance: 94, graduation: 83 },
  { id: 'md', state: 'MD', stateName: L('Maryland', '馬里蘭', 'Maryland'), city: 'Baltimore', name: L('Forgeway Baltimore Dock', 'Forgeway 巴爾的摩碼頭', 'Muelle Forgeway Baltimore'), enrolled: 466, attendance: 89, graduation: 74 },
  { id: 'va', state: 'VA', stateName: L('Virginia', '維吉尼亞', 'Virginia'), city: 'Richmond', name: L('Forgeway Richmond Works', 'Forgeway 里奇蒙廠區', 'Obras Forgeway Richmond'), enrolled: 501, attendance: 92, graduation: 79 },
  { id: 'nc', state: 'NC', stateName: L('North Carolina', '北卡羅來納', 'Carolina del Norte'), city: 'Charlotte', name: L('Forgeway Charlotte Line', 'Forgeway 夏洛特產線', 'Línea Forgeway Charlotte'), enrolled: 538, attendance: 91, graduation: 77 },
  { id: 'sc', state: 'SC', stateName: L('South Carolina', '南卡羅來納', 'Carolina del Sur'), city: 'Columbia', name: L('Forgeway Columbia Floor', 'Forgeway 哥倫比亞工場', 'Piso Forgeway Columbia'), enrolled: 312, attendance: 90, graduation: 75 },
  { id: 'ga', state: 'GA', stateName: L('Georgia', '喬治亞', 'Georgia'), city: 'Atlanta', name: L('Forgeway Atlanta Bay', 'Forgeway 亞特蘭大工位', 'Bahía Forgeway Atlanta'), enrolled: 629, attendance: 88, graduation: 73 },
  { id: 'fl', state: 'FL', stateName: L('Florida', '佛羅里達', 'Florida'), city: 'Tampa', name: L('Forgeway Tampa Shop', 'Forgeway 坦帕工場', 'Taller Forgeway Tampa'), enrolled: 587, attendance: 90, graduation: 76 },
  { id: 'oh', state: 'OH', stateName: L('Ohio', '俄亥俄', 'Ohio'), city: 'Columbus', name: L('Forgeway Columbus Mill', 'Forgeway 哥倫布工廠', 'Molino Forgeway Columbus'), enrolled: 455, attendance: 92, graduation: 80 },
  { id: 'tx', state: 'TX', stateName: L('Texas', '德州', 'Texas'), city: 'Houston', name: L('Forgeway Houston Yard', 'Forgeway 休士頓場區', 'Patio Forgeway Houston'), enrolled: 704, attendance: 89, graduation: 74 },
  { id: 'ca', state: 'CA', stateName: L('California', '加州', 'California'), city: 'Sacramento', name: L('Forgeway Sacramento Hall', 'Forgeway 沙加緬度館', 'Salón Forgeway Sacramento'), enrolled: 668, attendance: 91, graduation: 78 },
  { id: 'az', state: 'AZ', stateName: L('Arizona', '亞利桑那', 'Arizona'), city: 'Phoenix', name: L('Forgeway Phoenix Bench', 'Forgeway 鳳凰城工作台', 'Banco Forgeway Phoenix'), enrolled: 421, attendance: 93, graduation: 82 },
]

export const GRADUATES: Graduate[] = [
  {
    id: 'g1',
    name: 'Jordan Hale',
    programId: 'welding',
    campusId: 'nj',
    credentials: { en: ['Example AWS sense credential', 'OSHA 10 sample card'], zh: ['範例 AWS 技能證書', 'OSHA 10 範例卡'], es: ['Credencial AWS de ejemplo', 'Tarjeta OSHA 10 de muestra'] },
    skills: { en: ['GMAW fillet', 'Blueprint reading', 'Shop safety'], zh: ['GMAW 填角', '藍圖判讀', '工場安全'], es: ['Filete GMAW', 'Lectura de planos', 'Seguridad de taller'] },
    available: L('Available March 2027', '2027 年 3 月可到職', 'Disponible en marzo de 2027'),
  },
  {
    id: 'g2',
    name: 'Priya Shah',
    programId: 'electrical',
    campusId: 'nj',
    credentials: { en: ['Example NCCER Electrical Level 2'], zh: ['範例 NCCER 電氣二級'], es: ['NCCER Eléctrico nivel 2 de ejemplo'] },
    skills: { en: ['Circuit testing', 'Conduit bending', 'Print reading'], zh: ['電路測試', '導管彎折', '圖說判讀'], es: ['Prueba de circuitos', 'Doblado de conduit', 'Lectura de planos'] },
    available: L('Available April 2027', '2027 年 4 月可到職', 'Disponible en abril de 2027'),
  },
  {
    id: 'g3',
    name: 'Mateo Ruiz',
    programId: 'hvac',
    campusId: 'pa',
    credentials: { en: ['Example EPA 608 readiness'], zh: ['範例 EPA 608 準備'], es: ['Preparación EPA 608 de ejemplo'] },
    skills: { en: ['Charge and recover', 'Leak find', 'Airflow measure'], zh: ['充填與回收', '查漏', '風量量測'], es: ['Carga y recuperación', 'Detección de fugas', 'Medición de flujo'] },
    available: L('Available May 2027', '2027 年 5 月可到職', 'Disponible en mayo de 2027'),
  },
  {
    id: 'g4',
    name: 'Amina Cole',
    programId: 'cna',
    campusId: 'md',
    credentials: { en: ['Example CNA exam readiness'], zh: ['範例 CNA 考試準備'], es: ['Preparación para examen CNA de ejemplo'] },
    skills: { en: ['Vital signs', 'Transfer assist', 'Hand hygiene'], zh: ['生命徵象', '移位協助', '手部衛生'], es: ['Signos vitales', 'Ayuda de traslado', 'Higiene de manos'] },
    available: L('Available February 2027', '2027 年 2 月可到職', 'Disponible en febrero de 2027'),
  },
  {
    id: 'g5',
    name: 'Chris Nguyen',
    programId: 'film',
    campusId: 'ca',
    credentials: { en: ['Example production portfolio credential'], zh: ['範例製作作品集證書'], es: ['Credencial de portafolio de producción de ejemplo'] },
    skills: { en: ['Camera operate', 'Edit timeline', 'Lighting plot'], zh: ['攝影機操作', '剪輯時間軸', '燈光計畫'], es: ['Operación de cámara', 'Línea de edición', 'Plano de luces'] },
    available: L('Available June 2027', '2027 年 6 月可到職', 'Disponible en junio de 2027'),
  },
  {
    id: 'g6',
    name: 'Elena Brooks',
    programId: 'cybersecurity',
    campusId: 'tx',
    credentials: { en: ['Example security analyst certificate'], zh: ['範例資安分析證書'], es: ['Certificado de analista de seguridad de ejemplo'] },
    skills: { en: ['Log review', 'Access control', 'Incident note'], zh: ['日誌檢視', '存取控制', '事件紀錄'], es: ['Revisión de registros', 'Control de acceso', 'Nota de incidente'] },
    available: L('Available March 2027', '2027 年 3 月可到職', 'Disponible en marzo de 2027'),
  },
  {
    id: 'g7',
    name: 'Sam Okonkwo',
    programId: 'cnc',
    campusId: 'oh',
    credentials: { en: ['Example CNC certificate'], zh: ['範例 CNC 證書'], es: ['Certificado CNC de ejemplo'] },
    skills: { en: ['Tool offset', 'First article', 'Measure part'], zh: ['刀具補正', '首件', '零件量測'], es: ['Compensación de herramienta', 'Primera pieza', 'Medir pieza'] },
    available: L('Available April 2027', '2027 年 4 月可到職', 'Disponible en abril de 2027'),
  },
  {
    id: 'g8',
    name: 'Riley Chen',
    programId: 'culinary',
    campusId: 'ny',
    credentials: { en: ['Example culinary certificate'], zh: ['範例廚藝證書'], es: ['Certificado culinario de ejemplo'] },
    skills: { en: ['Knife cut', 'Station pace', 'Sanitation'], zh: ['刀工', '爐台節奏', '衛生'], es: ['Corte de cuchillo', 'Ritmo de estación', 'Saneamiento'] },
    available: L('Available May 2027', '2027 年 5 月可到職', 'Disponible en mayo de 2027'),
  },
]

export function campusById(id: string): Campus | undefined {
  return CAMPUSES.find((item) => item.id === id)
}
