'use client'

import { useTimerStore, PROFILES } from '@/store/timerStore'

export default function ProgressBar() {
  const { secondsLeft, mode, profileName, customProfile } = useTimerStore()
  const profile = profileName === 'custom' ? customProfile : PROFILES[profileName]
  const total = profile[mode]
  const progress = total > 0 ? ((total - secondsLeft) / total) * 100 : 0

  return (
    <div className="w-full h-1 bg-slate-100 rounded-full overflow-hidden">
      <div
        className="h-full bg-rose-400 rounded-full transition-all duration-1000 ease-linear"
        style={{ width: `${progress}%` }}
      />
    </div>
  )
}
