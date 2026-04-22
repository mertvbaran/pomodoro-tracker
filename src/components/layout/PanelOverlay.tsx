'use client'

import { useEffect } from 'react'
import { useNavStore } from '@/store/navStore'
import TaskManager from '@/components/tasks/TaskManager'
import DashboardPage from '@/components/dashboard/DashboardPage'

const TITLES: Record<string, string> = {
  tasks: 'Görevler',
  dashboard: 'Dashboard',
}

export default function PanelOverlay() {
  const { activePanel, close } = useNavStore()

  useEffect(() => {
    if (activePanel) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => { document.body.style.overflow = '' }
  }, [activePanel])

  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [close])

  if (!activePanel) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={close}
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-2xl max-h-[85vh] mx-4 bg-white rounded-2xl shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 shrink-0">
          <h2 className="text-lg font-bold text-slate-800">{TITLES[activePanel]}</h2>
          <button
            onClick={close}
            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors text-xl"
          >
            ×
          </button>
        </div>

          <div className="overflow-y-auto p-6">
          {activePanel === 'tasks' && <TaskManager />}
          {activePanel === 'dashboard' && <DashboardPage />}
        </div>
      </div>
    </div>
  )
}
