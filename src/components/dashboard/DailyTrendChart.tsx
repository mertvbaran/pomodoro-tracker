'use client'

import { useEffect, useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts'
import { getWeekDataByTask, type StackedWeekData } from '@/lib/analytics'

const MONTH_NAMES = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara']

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T12:00:00')
  return `${d.getDate()} ${MONTH_NAMES[d.getMonth()]}`
}

export default function DailyTrendChart() {
  const [weekOffset, setWeekOffset] = useState(0)
  const [weekData, setWeekData] = useState<StackedWeekData>({ rows: [], tasks: [] })

  useEffect(() => {
    setWeekData(getWeekDataByTask(weekOffset))
  }, [weekOffset])

  const weeklyTotal = weekData.rows.reduce((sum, row) => {
    return sum + weekData.tasks.reduce((s, t) => s + ((row[t.taskId] as number) ?? 0), 0)
  }, 0)

  const hasData = weeklyTotal > 0

  const rangeLabel = weekData.rows.length === 7
    ? `${formatDate(weekData.rows[0].date as string)} – ${formatDate(weekData.rows[6].date as string)}`
    : ''

  return (
    <div>
      {/* Navigasyon */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={() => setWeekOffset((w) => w + 1)}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-xl font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors"
        >
          ‹
        </button>
        <div className="text-center">
          <p className="text-sm font-medium text-slate-700">{rangeLabel}</p>
          <p className="text-xs text-slate-400">
            Toplam: <span className="font-semibold text-rose-500">{weeklyTotal} dk</span>
            {weekOffset === 0 && <span className="ml-2">(bu hafta)</span>}
          </p>
        </div>
        <button
          onClick={() => setWeekOffset((w) => Math.max(0, w - 1))}
          disabled={weekOffset === 0}
          className="w-9 h-9 flex items-center justify-center rounded-lg text-xl font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          ›
        </button>
      </div>

      {hasData ? (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={weekData.rows} margin={{ top: 5, right: 10, left: -10, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(val: string) => val.slice(5)}
              tick={{ fontSize: 12, fill: '#94a3b8' }}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#94a3b8' }}
              tickFormatter={(val: number) => `${val}dk`}
            />
            <Tooltip
              formatter={(value, name) => [`${value} dk`, name]}
              labelFormatter={(label) => formatDate(String(label))}
              cursor={{ fill: '#f1f5f9' }}
            />
            <Legend
              formatter={(value) => {
                const task = weekData.tasks.find((t) => t.taskId === value)
                return task?.name ?? value
              }}
            />
            {weekData.tasks.map((task) => (
              <Bar
                key={task.taskId}
                dataKey={task.taskId}
                name={task.name}
                stackId="stack"
                fill={task.color}
                radius={weekData.tasks[weekData.tasks.length - 1].taskId === task.taskId ? [4, 4, 0, 0] : [0, 0, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      ) : (
        <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
          Bu hafta veri yok.
        </div>
      )}
    </div>
  )
}
