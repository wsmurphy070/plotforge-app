type Props = {
  value: string
  onChange: (v: string) => void
}

const options = [
  'Three-Act Structure',
  "Hero's Journey",
  'Save the Cat Beat Sheet',
  'Fichtean Curve',
  'Seven-Point Story Structure',
]

export function StructureSelector({ value, onChange }: Props) {
  return (
    <div className="flex items-center gap-2">
      <label className="text-sm text-[#e2e8f0]/70">Structure</label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="bg-[#0b1a33] border border-white/15 rounded-md px-2 py-1 text-sm"
      >
        {options.map((o) => (
          <option key={o} value={o}>{o}</option>
        ))}
      </select>
    </div>
  )
}

