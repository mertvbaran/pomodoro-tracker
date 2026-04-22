'use client'

import { useEffect, useState } from 'react'
import { getTasks, createTask, deleteTask, updateTask, getCompletedPomodorosForTask, type Task } from '@/lib/storage'
import { useTimerStore } from '@/store/timerStore'

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
]

export default function QuickTaskList() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPomodoros, setEditPomodoros] = useState(4)
  const [editColor, setEditColor] = useState(COLORS[0])
  const [showAdd, setShowAdd] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newColor, setNewColor] = useState(COLORS[0])
  const [newPomodoros, setNewPomodoros] = useState(4)
  const { currentTaskId, setTaskId } = useTimerStore()

  useEffect(() => {
    setTasks(getTasks().filter((t) => t.status !== 'done'))
  }, [])

  function handleAdd() {
    if (!newTitle.trim()) return
    const task = createTask({ title: newTitle.trim(), color: newColor, plannedPomodoros: newPomodoros, status: 'todo' })
    setTasks((prev) => [...prev, task])
    setNewTitle('')
    setNewPomodoros(4)
    setShowAdd(false)
  }

  function handleDelete(id: string) {
    deleteTask(id)
    setTasks((prev) => prev.filter((t) => t.id !== id))
    if (currentTaskId === id) setTaskId(null)
  }

  function handleSaveEdit(id: string) {
    if (!editTitle.trim()) return
    updateTask(id, { title: editTitle.trim(), plannedPomodoros: editPomodoros, color: editColor })
    setTasks((prev) => prev.map((t) => t.id === id ? { ...t, title: editTitle.trim(), plannedPomodoros: editPomodoros, color: editColor } : t))
    setEditingId(null)
  }

  return (
    <div className="w-full mt-4">
      <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">Görevler</p>

      <ul className="flex flex-col gap-2 mb-2">
        {tasks.map((task) => {
          const completed = getCompletedPomodorosForTask(task.id)
          const isSelected = currentTaskId === task.id

          return (
            <li
              key={task.id}
              className={`rounded-xl border bg-white transition-all ${
                isSelected ? 'border-rose-300 shadow-sm' : 'border-slate-100'
              }`}
            >
              {editingId === task.id ? (
                <div className="flex flex-col gap-2 p-3">
                  <input
                    autoFocus
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveEdit(task.id)
                      if (e.key === 'Escape') setEditingId(null)
                    }}
                    className="border border-slate-300 rounded-lg px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
                  />
                  <div className="flex gap-1.5 flex-wrap">
                    {COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={() => setEditColor(c)}
                        className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                        style={{ backgroundColor: c, borderColor: editColor === c ? '#1e293b' : 'transparent' }}
                      />
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500">Pomodoro:</span>
                    {[1, 2, 3, 4, 5, 6].map((n) => (
                      <button
                        key={n}
                        onClick={() => setEditPomodoros(n)}
                        className={`w-6 h-6 rounded-full text-xs font-medium transition-colors ${
                          editPomodoros === n ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >{n}</button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleSaveEdit(task.id)} className="text-xs text-rose-500 font-medium">Kaydet</button>
                    <button onClick={() => setEditingId(null)} className="text-xs text-slate-400">İptal</button>
                  </div>
                </div>
              ) : (
                <div
                  className="flex items-center gap-3 px-3 py-2.5 cursor-pointer"
                  onClick={() => setTaskId(isSelected ? null : task.id)}
                >
                  <span
                    className="w-1 h-8 rounded-full flex-shrink-0"
                    style={{ backgroundColor: task.color ?? '#94a3b8' }}
                  />
                  <span className="flex-1 text-sm text-slate-700 truncate">{task.title}</span>
                  <span className="text-xs text-slate-400 flex-shrink-0">{completed}/{task.plannedPomodoros}</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); setEditingId(task.id); setEditTitle(task.title); setEditPomodoros(task.plannedPomodoros); setEditColor(task.color ?? COLORS[0]) }}
                    className="text-slate-300 hover:text-blue-400 text-xs transition-colors flex-shrink-0"
                  >✎</button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(task.id) }}
                    className="text-slate-300 hover:text-red-400 text-xs transition-colors flex-shrink-0"
                  >✕</button>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {showAdd ? (
        <div className="border border-dashed border-slate-300 rounded-xl p-3 flex flex-col gap-2">
          <input
            autoFocus
            placeholder="Görev adı"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            className="border border-slate-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
          <div className="flex gap-1.5 flex-wrap">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setNewColor(c)}
                className="w-6 h-6 rounded-full border-2 transition-transform hover:scale-110"
                style={{ backgroundColor: c, borderColor: newColor === c ? '#1e293b' : 'transparent' }}
              />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Pomodoro:</span>
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <button
                key={n}
                onClick={() => setNewPomodoros(n)}
                className={`w-6 h-6 rounded-full text-xs font-medium transition-colors ${
                  newPomodoros === n ? 'bg-rose-500 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >{n}</button>
            ))}
          </div>
          <div className="flex gap-2">
            <button onClick={handleAdd} className="flex-1 py-1.5 rounded-lg bg-rose-500 text-white text-sm font-medium hover:bg-rose-600 transition-colors">Ekle</button>
            <button onClick={() => { setShowAdd(false); setNewTitle('') }} className="flex-1 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-sm hover:bg-slate-200 transition-colors">İptal</button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className="w-full py-2 rounded-xl border border-dashed border-slate-300 text-sm text-slate-400 hover:border-rose-300 hover:text-rose-400 transition-colors"
        >
          + Görev Ekle
        </button>
      )}
    </div>
  )
}
