import { getSessions, getTasks, type Session } from './storage'

export type DailyPoint = {
  date: string
  totalMinutes: number
  pomodoroCount: number
}

export type HeatmapDay = {
  date: string
  totalMinutes: number
}

export type TaskDuration = {
  taskId: string
  name: string
  color: string
  totalMinutes: number
}

export type StackedWeekData = {
  rows: Record<string, string | number>[]
  tasks: { taskId: string; name: string; color: string }[]
}

function toDateStr(isoString: string): string {
  return isoString.slice(0, 10)
}

function focusSessions(sessions: Session[]): Session[] {
  return sessions.filter((s) => s.mode === 'focus' && s.completed)
}

export function getTodayStats(): { pomodoroCount: number; totalMinutes: number } {
  const today = toDateStr(new Date().toISOString())
  const sessions = focusSessions(getSessions()).filter(
    (s) => toDateStr(s.startedAt) === today
  )
  return {
    pomodoroCount: sessions.length,
    totalMinutes: Math.round(sessions.reduce((sum, s) => sum + s.duration, 0) / 60),
  }
}

export function getDurationByTask(): TaskDuration[] {
  const sessions = focusSessions(getSessions())
  const tasks = getTasks()

  const map: Record<string, number> = {}
  for (const s of sessions) {
    const key = s.taskId ?? '__notask__'
    map[key] = (map[key] ?? 0) + s.duration
  }

  const result: TaskDuration[] = tasks
    .map((t) => ({
      taskId: t.id,
      name: t.title,
      color: t.color ?? '#94a3b8',
      totalMinutes: Math.round((map[t.id] ?? 0) / 60),
    }))
    .filter((t) => t.totalMinutes > 0)

  const noTaskMinutes = Math.round((map['__notask__'] ?? 0) / 60)
  if (noTaskMinutes > 0) {
    result.push({ taskId: '__notask__', name: 'Görevsiz', color: '#94a3b8', totalMinutes: noTaskMinutes })
  }

  return result
}

export function getWeekDataByTask(weekOffset: number): StackedWeekData {
  const sessions = focusSessions(getSessions())
  const tasks = getTasks()
  const taskMap = new Map(tasks.map((t) => [t.id, t]))

  const today = new Date()
  const dayOfWeek = (today.getDay() + 6) % 7
  const monday = new Date(today)
  monday.setDate(today.getDate() - dayOfWeek - weekOffset * 7)

  const weekTaskIds = new Set<string>()
  const rows: Record<string, string | number>[] = []

  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const dateStr = toDateStr(d.toISOString())
    const row: Record<string, string | number> = { date: dateStr }

    for (const s of sessions.filter((s) => toDateStr(s.startedAt) === dateStr)) {
      const key = s.taskId ?? '__notask__'
      weekTaskIds.add(key)
      row[key] = ((row[key] as number) ?? 0) + Math.round(s.duration / 60)
    }
    rows.push(row)
  }

  const taskList = Array.from(weekTaskIds).map((id) => {
    if (id === '__notask__') return { taskId: id, name: 'Görevsiz', color: '#94a3b8' }
    const t = taskMap.get(id)
    return { taskId: id, name: t?.title ?? 'Silinmiş Görev', color: t?.color ?? '#94a3b8' }
  })

  return { rows, tasks: taskList }
}

export function getWeekData(weekOffset: number): DailyPoint[] {
  const sessions = focusSessions(getSessions())
  const today = new Date()
  const dayOfWeek = (today.getDay() + 6) % 7
  const monday = new Date(today)
  monday.setDate(today.getDate() - dayOfWeek - weekOffset * 7)

  const result: DailyPoint[] = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const dateStr = toDateStr(d.toISOString())
    const daySessions = sessions.filter((s) => toDateStr(s.startedAt) === dateStr)
    result.push({
      date: dateStr,
      totalMinutes: Math.round(daySessions.reduce((sum, s) => sum + s.duration, 0) / 60),
      pomodoroCount: daySessions.length,
    })
  }
  return result
}

export function getHeatmapData(days: number): HeatmapDay[] {
  const sessions = focusSessions(getSessions())
  const result: HeatmapDay[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const dateStr = toDateStr(d.toISOString())
    const daySessions = sessions.filter((s) => toDateStr(s.startedAt) === dateStr)
    result.push({
      date: dateStr,
      totalMinutes: Math.round(daySessions.reduce((sum, s) => sum + s.duration, 0) / 60),
    })
  }
  return result
}

export function daysFromStartOfYear(): number {
  const now = new Date()
  const jan1 = new Date(now.getFullYear(), 0, 1)
  return Math.floor((now.getTime() - jan1.getTime()) / (1000 * 60 * 60 * 24)) + 1
}
