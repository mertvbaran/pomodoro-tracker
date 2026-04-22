'use client'

import { useEffect, useState } from 'react'
import { getTodayStats } from '@/lib/analytics'
import { getTasks } from '@/lib/storage'
import CategoryPieChart from './CategoryPieChart'
import DailyTrendChart from './DailyTrendChart'
import Heatmap from './Heatmap'

type Stats = { pomodoroCount: number; totalMinutes: number }

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ pomodoroCount: 0, totalMinutes: 0 })
  const [activeTaskCount, setActiveTaskCount] = useState(0)

  useEffect(() => {
    setStats(getTodayStats())
    setActiveTaskCount(getTasks().filter((t) => t.status !== 'done').length)
  }, [])

  return (
    <div className="w-full max-w-2xl">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard</h1>

      <section className="mb-6">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3">
          Bugün
        </h2>
        <div className="grid grid-cols-3 gap-4">
          <StatCard
            label="Pomodoro"
            value={stats.pomodoroCount}
            unit="seans"
            color="bg-red-50 border-red-200"
            valueColor="text-red-600"
          />
          <StatCard
            label="Çalışma Süresi"
            value={stats.totalMinutes}
            unit="dakika"
            color="bg-blue-50 border-blue-200"
            valueColor="text-blue-600"
          />
          <StatCard
            label="Aktif Görev"
            value={activeTaskCount}
            unit="görev"
            color="bg-amber-50 border-amber-200"
            valueColor="text-amber-600"
          />
        </div>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
          Günlük Trend
        </h2>
        <DailyTrendChart />
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
          Kategori Bazında Süre
        </h2>
        <CategoryPieChart />
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-5 mb-4">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-4">
          Aktivite Haritası
        </h2>
        <Heatmap />
      </section>
    </div>
  )
}

type StatCardProps = {
  label: string
  value: number
  unit: string
  color: string
  valueColor: string
}

function StatCard({ label, value, unit, color, valueColor }: StatCardProps) {
  return (
    <div className={`rounded-xl border p-4 ${color}`}>
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className={`text-3xl font-bold ${valueColor}`}>{value}</p>
      <p className="text-xs text-slate-400 mt-1">{unit}</p>
    </div>
  )
}
