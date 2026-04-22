'use client'

import { useNavStore, type Panel } from '@/store/navStore'

const LINKS: { panel: Panel; label: string }[] = [
  { panel: 'dashboard', label: 'Dashboard' },
  { panel: 'tasks', label: 'Görevler' },
]

export default function Navigation() {
  const { activePanel, open, close } = useNavStore()

  function handleClick(panel: Panel) {
    if (activePanel === panel) {
      close()
    } else {
      open(panel)
    }
  }

  return (
    <nav className="sticky top-0 z-10 bg-white border-b border-slate-200">
      <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
        <button
          onClick={close}
          className="font-bold text-slate-800 hover:text-rose-500 transition-colors"
        >
          🍅 Pomodoro
        </button>
        <div className="flex gap-1">
          {LINKS.map((link) => {
            const active = activePanel === link.panel
            return (
              <button
                key={link.panel}
                onClick={() => handleClick(link.panel)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? 'bg-rose-500 text-white'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                {link.label}
              </button>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
