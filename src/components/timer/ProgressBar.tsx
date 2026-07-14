'use client'

import { useTimerStore, PROFILES } from '@/store/timerStore'

const SIZE = 260
const STROKE = 8
const RADIUS = (SIZE - STROKE) / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, '0')
  const s = (seconds % 60).toString().padStart(2, '0')
  return `${m}:${s}`
}

export default function ProgressBar() {
  const { secondsLeft, mode, profileName, customProfile, isRunning } = useTimerStore()
  const profile = profileName === 'custom' ? customProfile : PROFILES[profileName]
  const total = profile[mode]
  const progress = total > 0 ? (total - secondsLeft) / total : 0
  const offset = CIRCUMFERENCE * (1 - progress)

  const dk = isRunning
  const trackColor = dk ? '#334155' : '#f1f5f9'
  const progressColor = mode === 'focus' ? '#f43f5e' : '#64748b'

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      <svg
        width={SIZE}
        height={SIZE}
        style={{ transform: 'rotate(-90deg)' }}
      >
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={trackColor}
          strokeWidth={STROKE}
        />
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={RADIUS}
          fill="none"
          stroke={progressColor}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s linear' }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className={`text-6xl font-bold tabular-nums transition-colors duration-400 ${
          dk ? 'text-slate-100' : 'text-slate-800'
        }`}>
          {formatTime(secondsLeft)}
        </span>
      </div>
    </div>
  )
}
