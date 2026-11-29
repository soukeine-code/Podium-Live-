import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const tip = { contentStyle: { background: '#101828', border: '1px solid #ffffff22', borderRadius: 12, color: '#fff' } }

export function TotalsChart({ data }: { data: { name: string; total: number; color: string }[] }) {
  return (
    <div className="h-80 w-full"><ResponsiveContainer>
      <BarChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#64748b44" /><XAxis dataKey="name" stroke="#94a3b8" fontSize={11} interval={0} angle={-20} textAnchor="end" height={60} /><YAxis stroke="#94a3b8" fontSize={12} />
        <Tooltip {...tip} cursor={{ fill: '#ffffff10' }} />
        <Bar dataKey="total" name="Total" radius={[8, 8, 0, 0]}>{data.map((d, i) => <Cell key={i} fill={d.color} />)}</Bar>
      </BarChart></ResponsiveContainer></div>
  )
}

export function EventBars({ data, dataKey, name, fill }: { data: Record<string, string | number>[]; dataKey: string; name: string; fill: string }) {
  return (
    <div className="h-72 w-full"><ResponsiveContainer>
      <BarChart data={data} margin={{ top: 5, right: 10, bottom: 5, left: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#64748b44" /><XAxis dataKey="event" stroke="#94a3b8" fontSize={12} /><YAxis domain={[0, 100]} stroke="#94a3b8" fontSize={12} />
        <Tooltip {...tip} cursor={{ fill: '#ffffff10' }} />
        <Bar dataKey={dataKey} name={name} fill={fill} radius={[8, 8, 0, 0]} />
      </BarChart></ResponsiveContainer></div>
  )
}
