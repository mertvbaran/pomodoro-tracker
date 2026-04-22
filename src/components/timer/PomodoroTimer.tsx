'use client'

import { useEffect } from 'react'
import { useTimerStore, PROFILES } from '@/store/timerStore'
import CustomProfileForm from '@/components/timer/CustomProfileForm'
import ProgressBar from '@/components/timer/ProgressBar'
import QuickTaskList from '@/components/timer/QuickTaskList'
import SessionEstimator from '@/components/timer/SessionEstimator'

const MODE_LABELS = {
  focus: 'Odak',
  shortBreak: 'Kısa Mola',
  longBreak: 'Uzun Mola',
}

const MODE_ICONS = {
  focus: '🍅',
  shortBreak: '☕',
  longBreak: '🌿',
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function PomodoroTimer() {
  const {
    secondsLeft, isRunning, mode, profileName, completedPomodoros,
    setMode, setProfile, start, pause, reset, tick,
  } = useTimerStore()

  const dk = isRunning

  useEffect(() => {
    document.title = `${MODE_ICONS[mode]} ${formatTime(secondsLeft)} — ${MODE_LABELS[mode]} | Pomodoro`
    return () => { document.title = 'Pomodoro App' }
  }, [secondsLeft, mode])

  useEffect(() => {
    if (isRunning) {
      document.body.classList.add('timer-running')
    } else {
      document.body.classList.remove('timer-running')
    }
    return () => document.body.classList.remove('timer-running')
  }, [isRunning])

  useEffect(() => {
    if (!isRunning) return
    const interval = setInterval(() => {
      if (useTimerStore.getState().secondsLeft <= 0) {
        clearInterval(interval)
        useTimerStore.getState().complete()
        return
      }
      tick()
    }, 1000)
    return () => clearInterval(interval)
  }, [isRunning])

  const interval = PROFILES[profileName]?.longBreakInterval ?? 4

  return (
    <div className={`flex flex-col items-center gap-4 p-8 rounded-2xl shadow-lg w-full max-w-sm transition-colors duration-400 ${
      dk ? 'bg-slate-800' : 'bg-white'
    }`}>

      <div className="flex gap-2">
        {['classic', 'long', 'custom'].map((p) => (
          <button
            key={p}
            onClick={() => setProfile(p)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              profileName === p
                ? 'bg-rose-500 text-white'
                : dk
                  ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {p === 'classic' ? 'Klasik' : p === 'long' ? 'Uzun' : 'Özel'}
          </button>
        ))}
      </div>

      <div className="flex gap-2">
        {(['focus', 'shortBreak', 'longBreak'] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            className={`px-3 py-1 rounded-full text-sm transition-colors ${
              mode === m
                ? dk ? 'bg-slate-600 text-white' : 'bg-slate-700 text-white'
                : dk
                  ? 'bg-slate-700 text-slate-400 hover:bg-slate-600'
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {MODE_LABELS[m]}
          </button>
        ))}
      </div>

      <ProgressBar />

      <div className={`text-8xl font-bold tabular-nums transition-colors duration-400 ${
        dk ? 'text-slate-100' : 'text-slate-800'
      }`}>
        {formatTime(secondsLeft)}
      </div>

      <div className="flex gap-1">
        {Array.from({ length: interval }).map((_, i) => (
          <span
            key={i}
            className={`text-lg transition-opacity ${i < (completedPomodoros % interval) ? 'opacity-100' : 'opacity-20'}`}
          >
            🍅
          </span>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={reset}
          className={`px-5 py-2 rounded-xl font-medium transition-colors ${
            dk
              ? 'bg-slate-700 text-slate-300 hover:bg-slate-600'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          Sıfırla
        </button>
        <button
          onClick={isRunning ? pause : start}
          className="px-8 py-2 rounded-xl bg-rose-500 text-white hover:bg-rose-600 font-medium text-lg transition-colors"
        >
          {isRunning ? 'Duraklat' : 'Başlat'}
        </button>
      </div>

      <CustomProfileForm />
      <SessionEstimator />
      <QuickTaskList />
    </div>
  )
}
