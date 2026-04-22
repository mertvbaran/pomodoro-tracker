'use client'

import { useState, useEffect } from 'react'
import { getTasks, createTask, updateTask, deleteTask, getSessions, updateSession, type Task } from '@/lib/storage'

const STATUS_LABELS: Record<Task['status'], string> = {
  todo: 'Bekliyor',
  inProgress: 'Devam',
  done: 'Tamamlandı',
}

const STATUS_COLORS: Record<Task['status'], string> = {
  todo: 'bg-slate-100 text-slate-600',
  inProgress: 'bg-amber-100 text-amber-700',
  done: 'bg-emerald-100 text-emerald-700',
}

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
]

const STATUS_FILTERS = [
  { value: 'all', label: 'Tümü' },
  { value: 'todo', label: 'Bekliyor' },
  { value: 'inProgress', label: 'Devam' },
  { value: 'done', label: 'Tamamlandı' },
] as const

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<'all' | Task['status']>('all')
  const [title, setTitle] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [plannedPomodoros, setPlannedPomodoros] = useState('1')
  const [dueDate, setDueDate] = useState('')
  const [editingPomodorosId, setEditingPomodorosId] = useState<string | null>(null)
  const [editingPomodorosValue, setEditingPomodorosValue] = useState('1')
  const [editingColorId, setEditingColorId] = useState<string | null>(null)
  const [unassigned, setUnassigned] = useState<{ id: string; startedAt: string; duration: number; selectValue: string }[]>([])

  useEffect(() => {
    setTasks(getTasks())
    setUnassigned(
      getSessions()
        .filter((s) => s.mode === 'focus' && s.completed && !s.taskId)
        .map((s) => ({ id: s.id, startedAt: s.startedAt, duration: s.duration, selectValue: '' }))
    )
  }, [])

  function handleAssignOne(sessionId: string, taskId: string) {
    if (!taskId) return
    updateSession(sessionId, { taskId })
    setUnassigned((prev) => prev.filter((s) => s.id !== sessionId))
  }

  function handleSelectChange(sessionId: string, taskId: string) {
    setUnassigned((prev) => prev.map((s) => s.id === sessionId ? { ...s, selectValue: taskId } : s))
  }

  const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)

  function handleCreate() {
    if (!title.trim()) return
    const task = createTask({
      color,
      title: title.trim(),
      plannedPomodoros: Math.max(1, parseInt(plannedPomodoros) || 1),
      status: 'todo',
      dueDate: dueDate || undefined,
    })
    setTasks((prev) => [...prev, task])
    setTitle('')
    setPlannedPomodoros('1')
    setDueDate('')
  }

  function handleStatusChange(id: string, status: Task['status']) {
    updateTask(id, { status })
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)))
  }

  function handleDelete(id: string) {
    deleteTask(id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  function handleSaveColor(id: string, color: string) {
    updateTask(id, { color })
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, color } : t))
    setEditingColorId(null)
  }

  function handleSavePomodoros(id: string) {
    const val = Math.max(1, parseInt(editingPomodorosValue) || 1)
    updateTask(id, { plannedPomodoros: val })
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, plannedPomodoros: val } : t))
    setEditingPomodorosId(null)
  }

  return (
    <div className="w-full max-w-md">
      <h2 className="text-lg font-semibold text-slate-700 mb-4">Görevler</h2>

      <div className="flex flex-col gap-3 p-4 bg-white rounded-xl shadow-sm border border-slate-100 mb-4">
        <input
          type="text"
          placeholder="Görev başlığı"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
          className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
        />
        <div className="flex gap-2 flex-wrap">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className="w-7 h-7 rounded-full border-2 transition-transform hover:scale-110"
              style={{ backgroundColor: c, borderColor: color === c ? '#1e293b' : 'transparent' }}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <label className="flex flex-col gap-1 flex-1">
            <span className="text-xs text-slate-500">Pomodoro</span>
            <input
              type="number"
              min={1}
              value={plannedPomodoros}
              onChange={(e) => setPlannedPomodoros(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </label>
          <label className="flex flex-col gap-1 flex-1">
            <span className="text-xs text-slate-500">Son Tarih (ops.)</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
            />
          </label>
        </div>
        <button
          onClick={handleCreate}
          className="w-full py-2 rounded-lg bg-rose-500 text-white text-sm font-medium hover:bg-rose-600 transition-colors"
        >
          Görev Ekle
        </button>
      </div>

      {/* Durum Filtresi */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
              filter === f.value
                ? 'bg-slate-700 text-white'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {filteredTasks.length === 0 ? (
        <p className="text-sm text-slate-400 text-center py-4">Görev yok.</p>
      ) : (
        <ul className="flex flex-col gap-2">
          {filteredTasks.map((task) => (
            <li key={task.id} className="flex flex-col gap-2 p-4 bg-white rounded-xl shadow-sm border border-slate-100">
              <div className="flex items-center gap-3">
                <div className="relative flex-shrink-0">
                  <button
                    onClick={() => setEditingColorId(editingColorId === task.id ? null : task.id)}
                    className="w-4 h-4 rounded-full ring-2 ring-offset-1 ring-transparent hover:ring-slate-300 transition-all"
                    style={{ backgroundColor: task.color ?? '#94a3b8' }}
                    title="Rengi değiştir"
                  />
                  {editingColorId === task.id && (
                    <div className="absolute left-0 top-6 z-10 bg-white border border-slate-200 rounded-xl shadow-lg p-2 flex gap-1.5 flex-wrap w-36">
                      {COLORS.map((c) => (
                        <button
                          key={c}
                          onClick={() => handleSaveColor(task.id, c)}
                          className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                          style={{ backgroundColor: c, borderColor: task.color === c ? '#1e293b' : 'transparent' }}
                        />
                      ))}
                    </div>
                  )}
                </div>
                <span className="text-sm font-medium text-slate-700 flex-1">{task.title}</span>
                <button
                  onClick={() => handleDelete(task.id)}
                  className="text-slate-400 hover:text-red-500 text-xs transition-colors"
                >
                  Sil
                </button>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                {editingPomodorosId === task.id ? (
                  <div className="flex items-center gap-1">
                    <span>🍅</span>
                    <input
                      autoFocus
                      type="number"
                      min={1}
                      value={editingPomodorosValue}
                      onChange={(e) => setEditingPomodorosValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleSavePomodoros(task.id)
                        if (e.key === 'Escape') setEditingPomodorosId(null)
                      }}
                      onBlur={() => handleSavePomodoros(task.id)}
                      className="w-12 border border-rose-300 rounded px-1 py-0.5 text-xs focus:outline-none focus:ring-1 focus:ring-rose-400"
                    />
                  </div>
                ) : (
                  <button
                    onClick={() => { setEditingPomodorosId(task.id); setEditingPomodorosValue(String(task.plannedPomodoros)) }}
                    className="hover:text-rose-500 transition-colors"
                    title="Pomodoro sayısını düzenle"
                  >
                    🍅 {task.plannedPomodoros}
                  </button>
                )}
                {task.dueDate && <span>📅 {task.dueDate}</span>}
              </div>
              <div className="flex gap-1">
                {(['todo', 'inProgress', 'done'] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => handleStatusChange(task.id, s)}
                    className={`flex-1 px-2 py-1 rounded-md text-xs font-medium transition-colors ${
                      task.status === s ? STATUS_COLORS[s] : 'bg-slate-50 text-slate-400'
                    }`}
                  >
                    {STATUS_LABELS[s]}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}

      {unassigned.length > 0 && (
        <div className="mt-6">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
            Görevsiz Seanslar
          </p>
          <ul className="flex flex-col gap-2">
            {unassigned.map((s, i) => {
              const date = new Date(s.startedAt)
              const label = `${date.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' })} ${date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}`
              const mins = Math.round(s.duration / 60)
              return (
                <li key={s.id} className="flex items-center gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl">
                  <span className="text-xs text-slate-400 font-medium w-5 shrink-0">#{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-slate-600">{label}</p>
                    <p className="text-xs text-slate-400">🍅 {mins} dk</p>
                  </div>
                  <select
                    value={s.selectValue}
                    onChange={(e) => handleSelectChange(s.id, e.target.value)}
                    className="border border-slate-300 rounded-lg px-2 py-1 text-xs focus:outline-none focus:ring-2 focus:ring-rose-400 bg-white max-w-[120px]"
                  >
                    <option value="">Görev seç…</option>
                    {tasks.map((t) => (
                      <option key={t.id} value={t.id}>{t.title}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleAssignOne(s.id, s.selectValue)}
                    disabled={!s.selectValue}
                    className="px-2 py-1 rounded-lg bg-rose-500 text-white text-xs font-medium hover:bg-rose-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
                  >
                    Ata
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
