export type Session = {
  id: string
  startedAt: string
  duration: number
  mode: 'focus' | 'shortBreak' | 'longBreak'
  completed: boolean
  taskId?: string
}

export type Task = {
  id: string
  color: string
  title: string
  plannedPomodoros: number
  status: 'todo' | 'inProgress' | 'done'
  dueDate?: string
  createdAt: string
}

function getItem<T>(key: string): T[] {
  if (typeof window === 'undefined') return []
  const raw = localStorage.getItem(key)
  return raw ? JSON.parse(raw) : []
}

function setItem<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

function newId(): string {
  return crypto.randomUUID()
}

const SESSIONS_KEY = 'pomodoro_sessions'

export function getSessions(): Session[] {
  return getItem<Session>(SESSIONS_KEY)
}

export function saveSession(session: Session): void {
  const sessions = getSessions()
  sessions.push(session)
  setItem(SESSIONS_KEY, sessions)
}

export function getCompletedPomodorosForTask(taskId: string): number {
  return getSessions().filter(
    (s) => s.taskId === taskId && s.completed && s.mode === 'focus'
  ).length
}

export function updateSession(id: string, patch: Partial<Session>): void {
  const sessions = getSessions()
  const idx = sessions.findIndex((s) => s.id === id)
  if (idx === -1) return
  sessions[idx] = { ...sessions[idx], ...patch }
  setItem(SESSIONS_KEY, sessions)
}

const TASKS_KEY = 'pomodoro_tasks'

export function getTasks(): Task[] {
  return getItem<Task>(TASKS_KEY)
}

export function createTask(data: Omit<Task, 'id' | 'createdAt'>): Task {
  const task: Task = {
    id: newId(),
    createdAt: new Date().toISOString(),
    ...data,
  }
  const list = getTasks()
  list.push(task)
  setItem(TASKS_KEY, list)
  return task
}

export function updateTask(id: string, patch: Partial<Task>): void {
  const tasks = getTasks()
  const idx = tasks.findIndex((t) => t.id === id)
  if (idx === -1) return
  tasks[idx] = { ...tasks[idx], ...patch }
  setItem(TASKS_KEY, tasks)
}

export function deleteTask(id: string): void {
  setItem(TASKS_KEY, getTasks().filter((t) => t.id !== id))
}
