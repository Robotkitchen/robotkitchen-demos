import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CHECKLIST_SEED, CLASS_ROSTER, PORTFOLIO_SEED, SAMPLE_STUDENT, WELD_SKILLS } from './data/portal'
import type {
  AttendanceRow,
  ChecklistTask,
  Lang,
  PortfolioItem,
  Role,
  SkillMark,
  StudentInfo,
  TaskStatus,
  Ticket,
} from './types'

const KEY = 'forgeway-demo-v1'

export interface DemoState {
  lang: Lang
  role: Role
  enrolled: boolean
  student: StudentInfo
  paid: boolean
  canvasSynced: boolean
  checklist: ChecklistTask[]
  tickets: Ticket[]
  portfolio: PortfolioItem[]
  rsvps: string[]
  clubs: string[]
  classAttendance: AttendanceRow[]
  skills: SkillMark[]
  attendanceSaved: boolean
  introRequests: string[]
}

const defaultAttendance: AttendanceRow[] = CLASS_ROSTER.map((row) => ({
  ...row,
  status: 'unset',
}))

const defaultSkills: SkillMark[] = CLASS_ROSTER.flatMap((row) =>
  WELD_SKILLS.map((skill) => ({
    studentId: row.studentId,
    skill,
    level: row.studentId === 's1' && skill === 'GMAW fillet' ? 'pass' : 'practice',
  })),
)

export const DEFAULT_STATE: DemoState = {
  lang: 'en',
  role: 'visitor',
  enrolled: true,
  student: SAMPLE_STUDENT,
  paid: true,
  canvasSynced: true,
  checklist: CHECKLIST_SEED,
  tickets: [
    {
      id: 't-seed',
      subject: 'Canvas course not showing',
      body: 'Sample ticket: the welding course card is delayed after demo sync.',
      status: 'waiting',
      created: '2027-02-03',
    },
  ],
  portfolio: PORTFOLIO_SEED,
  rsvps: [],
  clubs: ['c1'],
  classAttendance: defaultAttendance,
  skills: defaultSkills,
  attendanceSaved: false,
  introRequests: [],
}

function loadState(): DemoState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return DEFAULT_STATE
    return { ...DEFAULT_STATE, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_STATE
  }
}

interface StoreValue {
  state: DemoState
  setLang: (lang: Lang) => void
  setRole: (role: Role) => void
  saveStudent: (student: StudentInfo) => void
  markPaid: () => void
  markCanvasSynced: () => void
  loadSample: () => void
  setTask: (id: string, status: TaskStatus) => void
  addTicket: (subject: string, body: string) => void
  addProject: (item: PortfolioItem) => void
  toggleRsvp: (id: string) => void
  joinClub: (id: string) => void
  setAttendance: (studentId: string, status: AttendanceRow['status']) => void
  saveAttendance: () => void
  setSkill: (studentId: string, skill: string, level: SkillMark['level']) => void
  requestIntro: (id: string) => void
  reset: () => void
}

const StoreContext = createContext<StoreValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<DemoState>(() =>
    typeof window === 'undefined' ? DEFAULT_STATE : loadState(),
  )

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
    document.documentElement.lang = state.lang === 'zh' ? 'zh-Hant' : state.lang
  }, [state])

  const value = useMemo<StoreValue>(
    () => ({
      state,
      setLang: (lang) => setState((s) => ({ ...s, lang })),
      setRole: (role) => setState((s) => ({ ...s, role })),
      saveStudent: (student) =>
        setState((s) => ({ ...s, student, enrolled: true, paid: false, canvasSynced: false })),
      markPaid: () => setState((s) => ({ ...s, paid: true })),
      markCanvasSynced: () => setState((s) => ({ ...s, canvasSynced: true })),
      loadSample: () =>
        setState((s) => ({
          ...s,
          enrolled: true,
          student: SAMPLE_STUDENT,
          paid: true,
          canvasSynced: true,
          role: 'student',
        })),
      setTask: (id, status) =>
        setState((s) => ({
          ...s,
          checklist: s.checklist.map((task) => (task.id === id ? { ...task, status } : task)),
        })),
      addTicket: (subject, body) =>
        setState((s) => ({
          ...s,
          tickets: [
            {
              id: `t-${Date.now()}`,
              subject,
              body,
              status: 'open',
              created: new Date().toISOString().slice(0, 10),
            },
            ...s.tickets,
          ],
        })),
      addProject: (item) => setState((s) => ({ ...s, portfolio: [item, ...s.portfolio] })),
      toggleRsvp: (id) =>
        setState((s) => ({
          ...s,
          rsvps: s.rsvps.includes(id) ? s.rsvps.filter((item) => item !== id) : [...s.rsvps, id],
        })),
      joinClub: (id) =>
        setState((s) => ({ ...s, clubs: s.clubs.includes(id) ? s.clubs : [...s.clubs, id] })),
      setAttendance: (studentId, status) =>
        setState((s) => ({
          ...s,
          classAttendance: s.classAttendance.map((row) =>
            row.studentId === studentId ? { ...row, status } : row,
          ),
        })),
      saveAttendance: () => setState((s) => ({ ...s, attendanceSaved: true })),
      setSkill: (studentId, skill, level) =>
        setState((s) => ({
          ...s,
          skills: s.skills.map((mark) =>
            mark.studentId === studentId && mark.skill === skill ? { ...mark, level } : mark,
          ),
        })),
      requestIntro: (id) =>
        setState((s) => ({
          ...s,
          introRequests: s.introRequests.includes(id) ? s.introRequests : [...s.introRequests, id],
        })),
      reset: () => setState({ ...DEFAULT_STATE, lang: state.lang }),
    }),
    [state],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const value = useContext(StoreContext)
  if (!value) throw new Error('Store missing')
  return value
}
