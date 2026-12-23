export type Lang = 'en' | 'zh' | 'es'
export type Role = 'visitor' | 'student' | 'instructor' | 'admin' | 'employer'

export type IndustryId =
  | 'construction'
  | 'transportation'
  | 'healthcare'
  | 'media'
  | 'technology'
  | 'manufacturing'
  | 'beauty'
  | 'culinary'
  | 'logistics'
  | 'business'

export type Localized = Record<Lang, string>
export type LocalizedList = Record<Lang, string[]>

export interface Program {
  id: string
  industry: IndustryId
  weeks: number
  hours: number
  canvas: string
  name: Localized
  summary: Localized
  credential: Localized
  skills: LocalizedList
}

export interface Campus {
  id: string
  state: string
  stateName: Localized
  city: string
  name: Localized
  enrolled: number
  attendance: number
  graduation: number
  flagship?: boolean
}

export interface StudentInfo {
  firstName: string
  lastName: string
  email: string
  phone: string
  city: string
  state: string
  programId: string
  startTerm: string
}

export type TaskStatus = 'todo' | 'progress' | 'done'

export interface ChecklistTask {
  id: string
  group: 'admission' | 'aid' | 'scholarship'
  status: TaskStatus
}

export interface Assignment {
  id: string
  courseId: string
  title: Localized
  due: string
  status: 'upcoming' | 'late' | 'done'
}

export interface Course {
  id: string
  programId: string
  code: string
  title: Localized
  progress: number
  grade: string
  instructor: string
  canvas: string
}

export interface Ticket {
  id: string
  subject: string
  body: string
  status: 'open' | 'waiting' | 'closed'
  created: string
}

export interface PortfolioItem {
  id: string
  title: Localized
  programId: string
  summary: Localized
  year: string
}

export interface Graduate {
  id: string
  name: string
  programId: string
  campusId: string
  credentials: LocalizedList
  skills: LocalizedList
  available: Localized
}

export interface AttendanceRow {
  studentId: string
  name: string
  status: 'present' | 'late' | 'absent' | 'unset'
}

export interface SkillMark {
  studentId: string
  skill: string
  level: 'not' | 'practice' | 'pass'
}
