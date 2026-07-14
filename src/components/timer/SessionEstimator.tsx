'use client'

import { useEffect, useState } from 'react'
import { useTimerStore, PROFILES } from '@/store/timerStore'
import { getTasks, getCompletedPomodorosForTask } from '@/lib/storage'

function formatClock(date: Date): string {
  return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })
}


export default function SessionEstimator() {
  const { currentTaskId, secondsLeft, mode, profileName, customProfile, completedPomodoros } = useTimerStore()
  const [taskLabel, setTaskLabel] = useState<string | null>(null)
  const [completedForTask, setCompletedForTask] = useState(0)
  const [plannedPomodoros, setPlannedPomodoros] = useState(0)

  useEffect(() => {
    if (!currentTaskId) {
      setTaskLabel(null)
      return
    }
    const task = getTasks().find((t) => t.id === currentTaskId)
    if (!task) return
    setTaskLabel(task.title)
    setPlannedPomodoros(task.plannedPomodoros)
    setCompletedForTask(getCompletedPomodorosForTask(currentTaskId))
  }, [currentTaskId, completedPomodoros])

  const profile = profileName === 'custom' ? customProfile : PROFILES[profileName]
  const interval = profile.longBreakInterval

  const remaining = currentTaskId
    ? Math.max(0, plannedPomodoros - completedForTask)
    : 0

  let totalSeconds = 0
  if (remaining > 0) {
    for (let i = 0; i < remaining; i++) {
      totalSeconds += i === 0 && mode === 'focus' ? secondsLeft : profile.focus
      if (i < remaining - 1) {
        const afterCount = completedPomodoros + i + 1
        totalSeconds += afterCount % interval === 0 ? profile.longBreak : profile.shortBreak
      }
    }
    if (mode !== 'focus') totalSeconds += secondsLeft
  }

  const finishTime = new Date(Date.now() + totalSeconds * 1000)

  if (!currentTaskId) return null

  return (
    <div className="w-full mt-3 pt-3 border-t border-slate-100">
      <div className="flex items-center justify-between text-xs text-slate-500">
        <span className="truncate max-w-[160px]" title={taskLabel ?? ''}>
          🍅 {completedForTask}/{plannedPomodoros}
          {taskLabel && <span className="ml-1 text-slate-400">— {taskLabel}</span>}
        </span>
        {remaining > 0 && (
          <span>
            Bitiş: <strong className="text-slate-700">{formatClock(finishTime)}</strong>
          </span>
        )}
        {remaining === 0 && (
          <span className="text-emerald-500 font-medium">Tamamlandı ✓</span>
        )}
      </div>
    </div>
  )
}
