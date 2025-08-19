import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

type Datum = { x: number; y: number; color: string }

export function HeartbeatChart({ data }: { data: Datum[] }) {
  return (
    <div className="h-64 bg-[#081327] rounded-lg border border-white/10">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 10, right: 10, top: 10, bottom: 10 }}>
          <XAxis dataKey="x" tick={{ fill: '#9fb3c8', fontSize: 12 }} stroke="#314766" />
          <YAxis domain={[0, 100]} tick={{ fill: '#9fb3c8', fontSize: 12 }} stroke="#314766" />
          <Tooltip contentStyle={{ background: '#0b1a33', border: '1px solid rgba(255,255,255,0.1)', color: '#e2e8f0' }} />
          <Line type="monotone" dataKey="y" stroke="#3b82f6" strokeWidth={2} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

