'use client'

import { useEffect, useState } from 'react'
import { PieChart, Pie, Tooltip, ResponsiveContainer, Legend, Cell } from 'recharts'
import { getDurationByTask, type TaskDuration } from '@/lib/analytics'

export default function CategoryPieChart() {
  const [data, setData] = useState<TaskDuration[]>([])

  useEffect(() => {
    setData(getDurationByTask())
  }, [])

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 text-sm">
        Henüz görev bazlı veri yok.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <PieChart margin={{ top: 20, right: 30, bottom: 10, left: 30 }}>
        <Pie
          data={data}
          dataKey="totalMinutes"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={80}
          label={(props: any) => `${props.name}: ${props.totalMinutes}dk`}
          labelLine={false}
        >
          {data.map((entry) => (
            <Cell key={entry.taskId} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => [`${value} dakika`, 'Süre']} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
