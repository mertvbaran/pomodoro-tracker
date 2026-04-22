'use client'

import { useState } from 'react'
import { useTimerStore } from '@/store/timerStore'

export default function CustomProfileForm() {
  const { customProfile, setCustomProfile, profileName } = useTimerStore()

  const [focus, setFocus] = useState(Math.floor(customProfile.focus / 60).toString())
  const [shortBreak, setShortBreak] = useState(Math.floor(customProfile.shortBreak / 60).toString())
  const [longBreak, setLongBreak] = useState(Math.floor(customProfile.longBreak / 60).toString())
  const [saved, setSaved] = useState(false)

  if (profileName !== 'custom') return null

  function handleSave() {
    const f = Math.max(1, parseInt(focus) || 1)
    const s = Math.max(1, parseInt(shortBreak) || 1)
    const l = Math.max(1, parseInt(longBreak) || 1)
    setCustomProfile({ focus: f * 60, shortBreak: s * 60, longBreak: l * 60, longBreakInterval: customProfile.longBreakInterval })
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="flex flex-col gap-3 w-full mt-2 p-4 bg-slate-50 rounded-xl border border-slate-200">
      <p className="text-sm font-medium text-slate-600">Özel süreler (dakika)</p>
      <div className="flex gap-3">
        <label className="flex flex-col gap-1 flex-1">
          <span className="text-xs text-slate-500">Odak</span>
          <input
            type="number"
            min={1}
            max={120}
            value={focus}
            onChange={(e) => setFocus(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-center text-sm w-full focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
        </label>
        <label className="flex flex-col gap-1 flex-1">
          <span className="text-xs text-slate-500">Kısa Mola</span>
          <input
            type="number"
            min={1}
            max={60}
            value={shortBreak}
            onChange={(e) => setShortBreak(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-center text-sm w-full focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
        </label>
        <label className="flex flex-col gap-1 flex-1">
          <span className="text-xs text-slate-500">Uzun Mola</span>
          <input
            type="number"
            min={1}
            max={60}
            value={longBreak}
            onChange={(e) => setLongBreak(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 text-center text-sm w-full focus:outline-none focus:ring-2 focus:ring-rose-400"
          />
        </label>
      </div>
      <button
        onClick={handleSave}
        className="w-full py-2 rounded-lg bg-rose-500 text-white text-sm font-medium hover:bg-rose-600 transition-colors"
      >
        {saved ? 'Kaydedildi ✓' : 'Kaydet'}
      </button>
    </div>
  )
}
