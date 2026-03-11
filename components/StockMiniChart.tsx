'use client'

import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

interface StockMiniChartProps {
  records: Array<{ date: string; price: number }>
  costBasis: number
}

export function StockMiniChart({ records, costBasis }: StockMiniChartProps) {
  const data = records.map(r => ({
    date: r.date.slice(5), // MM-DD
    price: r.price
  }))

  return (
    <div className="h-44">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 12, right: 8, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="miniChartFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#7ca7ee" stopOpacity={0.24} />
              <stop offset="100%" stopColor="#7ca7ee" stopOpacity={0.03} />
            </linearGradient>
          </defs>

          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: 'rgba(20,32,51,0.4)' }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={['auto', 'auto']}
            tick={{ fontSize: 10, fill: 'rgba(20,32,51,0.4)' }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(value) => `¥${value.toFixed(2)}`}
          />
          <Tooltip
            cursor={{ stroke: 'rgba(20,32,51,0.08)', strokeWidth: 1 }}
            contentStyle={{
              background: 'rgba(255,255,255,0.98)',
              border: '1px solid rgba(20,32,51,0.08)',
              borderRadius: '16px',
              color: '#142033'
            }}
            formatter={(value: number) => `¥${value.toFixed(2)}`}
          />
          <ReferenceLine
            y={costBasis}
            stroke="rgba(177,138,74,0.78)"
            strokeDasharray="3 3"
            label={{
              value: `成本 ¥${costBasis.toFixed(2)}`,
              position: 'right',
              fontSize: 9,
              fill: 'rgba(177,138,74,0.9)'
            }}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke="#7ca7ee"
            strokeWidth={2}
            fill="url(#miniChartFill)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
