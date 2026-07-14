'use client'

import { useState, useEffect, useRef } from 'react'
import {
  getTasks, createTask, updateTask, deleteTask,
  getSessions, updateSession, getCompletedPomodorosForTask,
  type Task,
} from '@/lib/storage'
import { useTimerStore, PROFILES } from '@/store/timerStore'

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
]

function Stepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => onChange(Math.max(1, value - 1))}
        className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold text-sm transition-colors"
      >−</button>
      <span className="w-5 text-center text-sm font-medium tabular-nums">{value}</span>
      <button
        onClick={() => onChange(value + 1)}
        className="w-7 h-7 rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 font-bold text-sm transition-colors"
      >+</button>
    </div>
  )
}

function ColorPicker({ value, onChange }: { value: string; onChange: (c: string) => void }) {
  return (
    <div className="flex gap-1.5 flex-wrap">
      {COLORS.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
          style={{ backgroundColor: c, borderColor: value === c ? '#1e293b' : 'transparent' }}
        />
      ))}
    </div>
  )
}

type UnassignedSession = { id: string; startedAt: string; duration: number; selectValue: string }

export default function TaskManager() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [filter, setFilter] = useState<'all' | Task['status']>('all')
  const [showAdd, setShowAdd] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newColor, setNewColor] = useState(COLORS[0])
  const [newPomodoros, setNewPomodoros] = useState(4)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPomodoros, setEditPomodoros] = useState(1)
  const [editColor, setEditColor] = useState(COLORS[0])
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const [unassigned, setUnassigned] = useState<UnassignedSession[]>([])
  const menuRef = useRef<HTMLDivElement>(null)

  const { profileName, customProfile } = useTimerStore()
  const profile = profileName === 'custom' ? customProfile : PROFILES[profileName]

  useEffect(() => {
    setTasks(getTasks())
    setUnassigned(
      getSessions()
        .filter((s) => s.mode === 'focus' && s.completed && !s.taskId)
        .map((s) => ({ id: s.id, startedAt: s.startedAt, duration: s.duration, selectValue: '' }))
    )
  }, [])

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpenId(null)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const filteredTasks = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter)

  const activeTasks = tasks.filter((t) => t.status !== 'done')
  const totalPlanned = activeTasks.reduce((sum, t) => sum + t.plannedPomodoros, 0)
  const totalCompleted = activeTasks.reduce((sum, t) => sum + getCompletedPomodorosForTask(t.id), 0)
  const remaining = Math.max(0, totalPlanned - totalCompleted)
  const estimatedSeconds = remaining > 0
    ? remaining * profile.focus + Math.max(0, remaining - 1) * profile.shortBreak
    : 0
  const finishTime = new Date(Date.now() + estimatedSeconds * 1000)
  const finishLabel = finishTime.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
  const finishHours = (estimatedSeconds / 3600).toFixed(1)

  function handleCreate() {
    if (!newTitle.trim()) return
    const task = createTask({ color: newColor, title: newTitle.trim(), plannedPomodoros: newPomodoros, status: 'todo' })
    setTasks((prev) => [...prev, task])
    setNewTitle('')
    setNewPomodoros(4)
    setShowAdd(false)
  }

  function handleToggleDone(task: Task) {
    const next = task.status === 'done' ? 'todo' : 'done'
    updateTask(task.id, { status: next })
    setTasks((prev) => prev.map((t) => t.id === task.id ? { ...t, status: next } : t))
  }

  function handleDelete(id: string) {
    deleteTask(id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
    setMenuOpenId(null)
  }

  function startEdit(task: Task) {
    setEditingId(task.id)
    setEditTitle(task.title)
    setEditPomodoros(task.plannedPomodoros)
    setEditColor(task.color ?? COLORS[0])
    setMenuOpenId(null)
  }

  function handleSaveEdit(id: string) {
    if (!editTitle.trim()) return
    updateTask(id, { title: editTitle.trim(), plannedPomodoros: editPomodoros, color: editColor })
    setTasks((prev) => prev.map((t) => t.id === id
      ? { ...t, title: editTitle.trim(), plannedPomodoros: editPomodoros, color: editColor }
      : t
    ))
    setEditingId(null)
  }

  function handleAssignOne(sessionId: string, taskId: string) {
    if (!taskId) return
    updateSession(sessionId, { taskId })
    setUnassigned((prev) => prev.filter((s) => s.id !== sessionId))
  }

  function handleSelectChange(sessionId: string, taskId: string) {
    setUnassigned((prev) => prev.map((s) => s.id === sessionId ? { ...s, selectValue: taskId } : s))
  }

  const FILTERS = [
    { value: 'all', label: 'Tümü' },
    { value: 'todo', label: 'Bekliyor' },
    { value: 'inProgress', label: 'Devam' },
    { value: 'done', label: 'Tamamlandı' },
  ] as const

  return (
    <div className="w-full">

      {/* Filtre */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              filter === f.value
                ? 'bg-slate-700 text-white'
                : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* Görev Listesi */}
      <ul className="flex flex-col gap-1.5 mb-3">
        {filteredTasks.length === 0 && (
          <p className="text-sm text-slate-400 text-center py-4">Görev yok.</p>
        )}
        {filteredTasks.map((task) => {
          const completed = getCompletedPomodorosForTask(task.id)
          const isDone = task.status === 'done'

          return (
            <li
              key={task.id}
              className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-visible"
            >
              {editingId === task.id ? (
                <div className="p-3 flex flex-col gap-2.5">
                  <input
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit(task.id)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                  <ColorPicker value={editColor} onChange={setEditColor} />
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-500">Act / Est Pomodoros</span>
                      <span className="text-xs font-medium text-slate-600">{completed} /</span>
                      <Stepper value={editPomodoros} onChange={setEditPomodoros} />
                    </div>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="text-slate-300 hover:text-red-400 transition-colors text-base"
                      title="Sil"
                    >
                      🗑
                    </button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className="px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-slate-100 transition-colors"
                      >
                        İptal
                      </button>
                      <button
                        onClick={() => handleSaveEdit(task.id)}
                        className="px-4 py-1.5 rounded-lg bg-slate-700 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
                      >
                        Kaydet
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <div
                    className="w-1 h-8 rounded-full flex-shrink-0"
                    style={{ backgroundColor: task.color ?? '#94a3b8' }}
                  />
                  <button
                    onClick={() => handleToggleDone(task)}
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-colors ${
                      isDone
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 hover:border-emerald-400'
                    }`}
                  >
                    {isDone && <span className="text-[10px] font-bold">✓</span>}
                  </button>
                  <span className={`flex-1 text-sm truncate ${isDone ? 'line-through text-slate-400' : 'text-slate-700'}`}>
                    {task.title}
                  </span>
                  <span className="text-xs text-slate-400 flex-shrink-0 tabular-nums">
                    {completed}/{task.plannedPomodoros}
                  </span>
                  <div className="relative flex-shrink-0" ref={menuOpenId === task.id ? menuRef : null}>
                    <button
                      onClick={() => setMenuOpenId(menuOpenId === task.id ? null : task.id)}
                      className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors text-base leading-none"
                    >
                      ⋮
                    </button>
                    {menuOpenId === task.id && (
                      <div className="absolute right-0 top-8 z-20 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-28">
                        <button
                          onClick={() => startEdit(task)}
                          className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                        >
                          Düzenle
                        </button>
                        <button
                          onClick={() => handleDelete(task.id)}
                          className="w-full text-left px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                        >
                          Sil
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {/* Görev Ekle */}
      {showAdd ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-3 flex flex-col gap-2.5 mb-3">
          <input
            autoFocus
            placeholder="Görev adı"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
          <ColorPicker value={newColor} onChange={setNewColor} />
          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">Est Pomodoros</span>
            <Stepper value={newPomodoros} onChange={setNewPomodoros} />
          </div>
          <div className="flex justify-between items-center pt-1 border-t border-slate-100">
            <div />
            <div className="flex gap-2">
              <button
                onClick={() => { setShowAdd(false); setNewTitle('') }}
                className="px-3 py-1.5 rounded-lg text-sm text-slate-500 hover:bg-slate-100 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={handleCreate}
                className="px-4 py-1.5 rounded-lg bg-slate-700 text-white text-sm font-medium hover:bg-slate-800 transition-colors"
              >
                Kaydet
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="w-full py-2.5 rounded-xl border border-dashed border-slate-200 text-sm text-slate-400 hover:border-rose-300 hover:text-rose-400 transition-colors flex items-center justify-center gap-1.5 mb-3"
        >
          <span className="text-base leading-none">⊕</span> Görev Ekle
        </button>
      )}

      {/* Özet */}
      {totalPlanned > 0 && (
        <div className="flex items-center justify-between px-1 text-xs text-slate-500 border-t border-slate-100 pt-3">
          <span>
            Pomos: <strong className="text-slate-700">{totalCompleted}/{totalPlanned}</strong>
          </span>
          {remaining > 0 && (
            <span>
              Bitiş: <strong className="text-slate-700">{finishLabel}</strong>
              <span className="text-slate-400 ml-1">({finishHours}s)</span>
            </span>
          )}
          {remaining === 0 && (
            <span className="text-emerald-500 font-medium">Tamamlandı ✓</span>
          )}
        </div>
      )}

      {/* Görevsiz Seanslar */}
      {unassigned.length > 0 && (
        <div className="mt-5">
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
