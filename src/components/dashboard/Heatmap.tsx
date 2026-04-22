'use client'

import { useEffect, useRef, useState } from 'react'
import { getHeatmapData, daysFromStartOfYear, type HeatmapDay } from '@/lib/analytics'

function getLevel(minutes: number): number {
  if (minutes === 0) return 0
  if (minutes < 30) return 1
  if (minutes < 60) return 2
  if (minutes < 120) return 3
  return 4
}

const LEVEL_COLORS = [
  'bg-slate-100',
  'bg-rose-200',
  'bg-rose-300',
  'bg-rose-500',
  'bg-rose-700',
]

const DAY_LABELS = ['Pzt', '', 'Çar', '', 'Cum', '', 'Paz']
const MONTH_NAMES = ['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara']

function mondayBasedDow(dateStr: string): number {
  const d = new Date(dateStr + 'T12:00:00')
  return (d.getDay() + 6) % 7
}

export default function Heatmap() {
  const [data, setData] = useState<HeatmapDay[]>([])
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    setData(getHeatmapData(daysFromStartOfYear()))
  }, [])

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollLeft = scrollRef.current.scrollWidth
    }
  }, [data])

  if (data.length === 0) return null

  const offset = mondayBasedDow(data[0].date)
  const padded: (HeatmapDay | null)[] = [
    ...Array(offset).fill(null),
    ...data,
  ]

  const weeks: (HeatmapDay | null)[][] = []
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7))
  }

  const monthLabels: { label: string; colIndex: number }[] = []
  let lastMonth = ''
  weeks.forEach((week, i) => {
    const firstReal = week.find((d) => d !== null)
    const month = firstReal?.date.slice(5, 7)
    if (month && month !== lastMonth) {
      monthLabels.push({ label: MONTH_NAMES[parseInt(month) - 1], colIndex: i })
      lastMonth = month
    }
  })

  return (
    <div ref={scrollRef} className="overflow-x-auto">
      <div className="inline-flex gap-1">
        <div className="flex flex-col gap-1 mr-1 pt-5">
          {DAY_LABELS.map((label, i) => (
            <div key={i} className="h-3 text-[10px] text-slate-400 leading-3 w-6">
              {label}
            </div>
          ))}
        </div>

        <div>
          <div className="flex gap-1 mb-1 h-4">
            {weeks.map((_, i) => {
              const found = monthLabels.find((m) => m.colIndex === i)
              return (
                <div key={i} className="w-3 text-[10px] text-slate-400 shrink-0">
                  {found ? found.label : ''}
                </div>
              )
            })}
          </div>

          <div className="flex gap-1">
            {weeks.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {Array.from({ length: 7 }).map((_, di) => {
                  const day = week[di] ?? null
                  return day ? (
                    <div
                      key={day.date}
                      title={`${day.date}: ${day.totalMinutes} dakika`}
                      className={`w-3 h-3 rounded-sm ${LEVEL_COLORS[getLevel(day.totalMinutes)]}`}
                    />
                  ) : (
                    <div key={di} className="w-3 h-3" />
                  )
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 mt-3 justify-end">
        <span className="text-[10px] text-slate-400 mr-1">Az</span>
        {LEVEL_COLORS.map((color, i) => (
          <div key={i} className={`w-3 h-3 rounded-sm ${color}`} />
        ))}
        <span className="text-[10px] text-slate-400 ml-1">Çok</span>
      </div>
    </div>
  )
}
