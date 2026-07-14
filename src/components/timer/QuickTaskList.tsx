'use client'

import { useEffect, useRef, useState } from 'react'
import { getTasks, createTask, deleteTask, updateTask, getCompletedPomodorosForTask, type Task } from '@/lib/storage'
import { useTimerStore } from '@/store/timerStore'

const COLORS = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899',
]

function Stepper({ value, onChange, dark }: { value: number; onChange: (v: number) => void; dark: boolean }) {
  const btn = `w-7 h-7 rounded-full text-sm font-bold transition-colors ${
    dark ? 'bg-slate-700 text-slate-300 hover:bg-slate-600' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
  }`
  return (
    <div className="flex items-center gap-2">
      <button onClick={() => onChange(Math.max(1, value - 1))} className={btn}>−</button>
      <span className={`w-5 text-center text-sm font-medium tabular-nums ${dark ? 'text-slate-200' : 'text-slate-700'}`}>{value}</span>
      <button onClick={() => onChange(value + 1)} className={btn}>+</button>
    </div>
  )
}

export default function QuickTaskList() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [showAdd, setShowAdd] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newColor, setNewColor] = useState(COLORS[0])
  const [newPomodoros, setNewPomodoros] = useState(4)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitle, setEditTitle] = useState('')
  const [editPomodoros, setEditPomodoros] = useState(4)
  const [editColor, setEditColor] = useState(COLORS[0])
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const { currentTaskId, setTaskId, isRunning } = useTimerStore()
  const dk = isRunning

  useEffect(() => {
    setTasks(getTasks().filter((t) => t.status !== 'done'))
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
    setTasks((prev) => prev.map((t) =>
      t.id === id ? { ...t, title: editTitle.trim(), plannedPomodoros: editPomodoros, color: editColor } : t
    ))
    setEditingId(null)
  }

  const inputCls = `w-full border rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-rose-400 ${
    dk ? 'bg-slate-700 border-slate-600 text-slate-100 placeholder:text-slate-400' : 'bg-white border-slate-300 text-slate-800'
  }`

  return (
    <div className="w-full mt-2">
      <p className={`text-xs font-semibold uppercase tracking-wide mb-2 ${dk ? 'text-slate-500' : 'text-slate-400'}`}>
        Görevler
      </p>

      <ul className="flex flex-col gap-1.5 mb-2">
        {tasks.map((task) => {
          const completed = getCompletedPomodorosForTask(task.id)
          const isSelected = currentTaskId === task.id

          return (
            <li
              key={task.id}
              className={`rounded-xl border transition-all ${
                isSelected
                  ? dk ? 'border-rose-400 bg-slate-700' : 'border-rose-300 bg-rose-50'
                  : dk ? 'border-slate-700 bg-slate-700/50' : 'border-slate-100 bg-white'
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
                    className={inputCls}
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
                    <span className={`text-xs ${dk ? 'text-slate-400' : 'text-slate-500'}`}>Pomodoro</span>
                    <Stepper value={editPomodoros} onChange={setEditPomodoros} dark={dk} />
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-100/10">
                    <button
                      onClick={() => handleDelete(task.id)}
                      className="text-slate-400 hover:text-red-400 transition-colors"
                      title="Sil"
                    >🗑</button>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setEditingId(null)}
                        className={`px-3 py-1 rounded-lg text-xs transition-colors ${dk ? 'text-slate-400 hover:bg-slate-600' : 'text-slate-500 hover:bg-slate-100'}`}
                      >İptal</button>
                      <button
                        onClick={() => handleSaveEdit(task.id)}
                        className="px-3 py-1 rounded-lg bg-slate-700 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
                      >Kaydet</button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className="flex items-center gap-2.5 px-3 py-2.5 cursor-pointer"
                  onClick={() => setTaskId(isSelected ? null : task.id)}
                >
                  <span
                    className="w-1 h-7 rounded-full flex-shrink-0"
                    style={{ backgroundColor: task.color ?? '#94a3b8' }}
                  />
                  <span className={`flex-1 text-sm truncate ${dk ? 'text-slate-200' : 'text-slate-700'}`}>
                    {task.title}
                  </span>
                  <span className={`text-xs flex-shrink-0 tabular-nums ${dk ? 'text-slate-400' : 'text-slate-400'}`}>
                    {completed}/{task.plannedPomodoros}
                  </span>
                  <div className="relative flex-shrink-0" ref={menuOpenId === task.id ? menuRef : null}>
                    <button
                      onClick={(e) => { e.stopPropagation(); setMenuOpenId(menuOpenId === task.id ? null : task.id) }}
                      className={`w-7 h-7 flex items-center justify-center rounded-lg transition-colors text-base leading-none ${
                        dk ? 'text-slate-500 hover:bg-slate-600 hover:text-slate-300' : 'text-slate-300 hover:bg-slate-100 hover:text-slate-500'
                      }`}
                    >⋮</button>
                    {menuOpenId === task.id && (
                      <div className="absolute right-0 top-8 z-20 bg-white border border-slate-200 rounded-xl shadow-lg py-1 w-28">
                        <button
                          onClick={(e) => { e.stopPropagation(); startEdit(task) }}
                          className="w-full text-left px-3 py-1.5 text-sm text-slate-600 hover:bg-slate-50 transition-colors"
                        >Düzenle</button>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleDelete(task.id) }}
                          className="w-full text-left px-3 py-1.5 text-sm text-red-500 hover:bg-red-50 transition-colors"
                        >Sil</button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </li>
          )
        })}
      </ul>

      {showAdd ? (
        <div className={`border border-dashed rounded-xl p-3 flex flex-col gap-2.5 ${
          dk ? 'border-slate-600' : 'border-slate-300'
        }`}>
          <input
            autoFocus
            placeholder="Görev adı"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            className={inputCls}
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
            <span className={`text-xs ${dk ? 'text-slate-400' : 'text-slate-500'}`}>Est Pomodoros</span>
            <Stepper value={newPomodoros} onChange={setNewPomodoros} dark={dk} />
          </div>
          <div className="flex justify-end gap-2 pt-1 border-t border-slate-100/10">
            <button
              onClick={() => { setShowAdd(false); setNewTitle('') }}
              className={`px-3 py-1 rounded-lg text-xs transition-colors ${dk ? 'text-slate-400 hover:bg-slate-600' : 'text-slate-500 hover:bg-slate-100'}`}
            >İptal</button>
            <button
              onClick={handleAdd}
              className="px-3 py-1 rounded-lg bg-slate-700 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
            >Kaydet</button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setShowAdd(true)}
          className={`w-full py-2 rounded-xl border border-dashed text-sm transition-colors flex items-center justify-center gap-1.5 ${
            dk
              ? 'border-slate-600 text-slate-500 hover:border-rose-400 hover:text-rose-400'
              : 'border-slate-200 text-slate-400 hover:border-rose-300 hover:text-rose-400'
          }`}
        >
          <span className="text-base leading-none">⊕</span> Görev Ekle
        </button>
      )}
    </div>
  )
}
