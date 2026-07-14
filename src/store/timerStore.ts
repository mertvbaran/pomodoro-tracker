import { create } from 'zustand'
import { saveSession, updateSession } from '@/lib/storage'
import type { Session } from '@/lib/storage'

type TimerMode = 'focus' | 'shortBreak' | 'longBreak'

type Profile = {
  focus: number
  shortBreak: number
  longBreak: number
  longBreakInterval: number
}

const PROFILES: Record<string, Profile> = {
  classic: { focus: 25 * 60, shortBreak: 5 * 60, longBreak: 15 * 60, longBreakInterval: 4 },
  long:    { focus: 50 * 60, shortBreak: 10 * 60, longBreak: 20 * 60, longBreakInterval: 2 },
  custom:  { focus: 25 * 60, shortBreak: 5 * 60, longBreak: 15 * 60, longBreakInterval: 4 },
}

type TimerState = {
  secondsLeft: number
  isRunning: boolean
  mode: TimerMode
  profileName: string
  customProfile: Profile
  currentSessionId: string | null
  currentTaskId: string | null
  completedPomodoros: number
  timerKey: number
  startedAt: number | null
  secondsAtStart: number
  setProfile: (name: string) => void
  setCustomProfile: (p: Profile) => void
  setMode: (mode: TimerMode) => void
  setTaskId: (id: string | null) => void
  tick: () => void
  start: () => void
  pause: () => void
  reset: () => void
  complete: () => void
}

export const useTimerStore = create<TimerState>((set, get) => ({
  secondsLeft: PROFILES.classic.focus,
  isRunning: false,
  mode: 'focus',
  profileName: 'classic',
  customProfile: PROFILES.custom,
  currentSessionId: null,
  currentTaskId: null,
  completedPomodoros: 0,
  timerKey: 0,
  startedAt: null,
  secondsAtStart: PROFILES.classic.focus,

  setProfile: (name) => {
    const { currentSessionId } = get()
    if (currentSessionId) {
      updateSession(currentSessionId, { completed: false })
      set({ currentSessionId: null })
    }
    const profile = name === 'custom' ? get().customProfile : PROFILES[name]
    set({ profileName: name, mode: 'focus', secondsLeft: profile.focus, isRunning: false, startedAt: null })
  },

  setCustomProfile: (p) => {
    set({ customProfile: p })
    if (get().profileName === 'custom') {
      set({ secondsLeft: p.focus, mode: 'focus', isRunning: false, startedAt: null })
    }
  },

  setMode: (mode) => {
    const { currentSessionId } = get()
    if (currentSessionId) {
      updateSession(currentSessionId, { completed: false })
      set({ currentSessionId: null })
    }
    const profile = get().profileName === 'custom'
      ? get().customProfile
      : PROFILES[get().profileName]
    set({ mode, secondsLeft: profile[mode], isRunning: false, startedAt: null })
  },

  setTaskId: (id) => set({ currentTaskId: id }),

  // Calculates actual elapsed time from wall-clock timestamp instead of counting ticks,
  // so background tab throttling doesn't cause drift.
  tick: () => {
    const { startedAt, secondsAtStart, secondsLeft } = get()
    if (!startedAt) return
    const elapsed = Math.floor((Date.now() - startedAt) / 1000)
    const next = Math.max(0, secondsAtStart - elapsed)
    if (next !== secondsLeft) set({ secondsLeft: next })
  },

  start: () => {
    const { currentSessionId, mode, currentTaskId, secondsLeft } = get()
    if (!currentSessionId) {
      const session: Session = {
        id: crypto.randomUUID(),
        startedAt: new Date().toISOString(),
        duration: 0,
        mode,
        completed: false,
        taskId: currentTaskId ?? undefined,
      }
      saveSession(session)
      set({ currentSessionId: session.id })
    }
    set({ isRunning: true, startedAt: Date.now(), secondsAtStart: secondsLeft })
  },

  pause: () => {
    const { currentSessionId, secondsLeft, mode, profileName, customProfile } = get()
    if (currentSessionId) {
      const profile = profileName === 'custom' ? customProfile : PROFILES[profileName]
      const elapsed = profile[mode] - secondsLeft
      updateSession(currentSessionId, { duration: elapsed })
    }
    set({ isRunning: false, startedAt: null })
  },

  reset: () => {
    const { currentSessionId, profileName, customProfile, mode } = get()
    if (currentSessionId) {
      updateSession(currentSessionId, { completed: false })
      set({ currentSessionId: null })
    }
    const profile = profileName === 'custom' ? customProfile : PROFILES[profileName]
    set({ secondsLeft: profile[mode], isRunning: false, startedAt: null })
  },

  complete: () => {
    const { currentSessionId, mode, profileName, customProfile, completedPomodoros, currentTaskId } = get()
    const profile = profileName === 'custom' ? customProfile : PROFILES[profileName]
    if (currentSessionId) {
      updateSession(currentSessionId, { duration: profile[mode], completed: true })
      set({ currentSessionId: null })
    }

    if (mode === 'focus') {
      const newCount = completedPomodoros + 1
      const nextMode: TimerMode = newCount % profile.longBreakInterval === 0 ? 'longBreak' : 'shortBreak'
      set({ completedPomodoros: newCount, mode: nextMode, secondsLeft: profile[nextMode] })

      const breakSession: Session = {
        id: crypto.randomUUID(),
        startedAt: new Date().toISOString(),
        duration: 0,
        mode: nextMode,
        completed: false,
        taskId: currentTaskId ?? undefined,
      }
      saveSession(breakSession)
      set({
        currentSessionId: breakSession.id,
        isRunning: true,
        timerKey: get().timerKey + 1,
        startedAt: Date.now(),
        secondsAtStart: profile[nextMode],
      })
    } else {
      const focusSession: Session = {
        id: crypto.randomUUID(),
        startedAt: new Date().toISOString(),
        duration: 0,
        mode: 'focus',
        completed: false,
        taskId: currentTaskId ?? undefined,
      }
      saveSession(focusSession)
      set({
        mode: 'focus',
        secondsLeft: profile.focus,
        currentSessionId: focusSession.id,
        isRunning: true,
        timerKey: get().timerKey + 1,
        startedAt: Date.now(),
        secondsAtStart: profile.focus,
      })
    }
  },
}))

export { PROFILES }
