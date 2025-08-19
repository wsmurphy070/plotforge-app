import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { HeartbeatChart } from '../ui/HeartbeatChart'
import { StructureSelector } from '../ui/StructureSelector'
import { WritingCoach } from '../ui/WritingCoach'
import { analyzeStoryWithGemini, takePulseFromText } from '../services/ai'
import { z } from 'zod'

const AnalysisSchema = z.object({
  characters: z.array(z.object({ name: z.string(), role: z.string().optional() })).default([]),
  conflicts: z.array(z.string()).default([]),
  genre: z.string().default(''),
  themes: z.array(z.string()).default([]),
  strengths: z.array(z.string()).default([]),
  weaknesses: z.array(z.string()).default([]),
  beats: z.array(z.object({ label: z.string(), intensity: z.number().min(0).max(100) })).default([]),
})

export default function Home() {
  const [storyText, setStoryText] = useState('')
  const [charCount, setCharCount] = useState(0)
  const [structure, setStructure] = useState('Three-Act Structure')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysis, setAnalysis] = useState<z.infer<typeof AnalysisSchema> | null>(null)
  const [pulse, setPulse] = useState<Array<{ x: number; y: number; color: string }>>([])
  const [hasAccess, setHasAccess] = useState(false)

  useEffect(() => {
    setCharCount(storyText.length)
  }, [storyText])

  const priceLabel = useMemo(() => ({ regular: '$30', launch: '$19 Launch Special — 37% Off' }), [])

  useEffect(() => {
    setHasAccess(localStorage.getItem('plotforge_paid') === '1')
  }, [])

  async function handleAnalyze() {
    setError(null)
    setIsLoading(true)
    try {
      const raw = await analyzeStoryWithGemini(storyText, structure)
      const parsed = AnalysisSchema.parse(raw)
      setAnalysis(parsed)
      const pulseData = takePulseFromText(storyText)
      setPulse(pulseData)
    } catch (err: any) {
      setError(err?.message ?? 'Failed to analyze story.')
    } finally {
      setIsLoading(false)
    }
  }

  async function handleCheckout() {
    setError(null)
    try {
      const res = await fetch('/api/create-checkout-session', { method: 'POST' })
      if (!res.ok) throw new Error('Checkout failed')
      const data = await res.json()
      // Redirect handled server-side via url
      window.location.href = data.url
    } catch (e: any) {
      setError(e.message)
    }
  }

  const isLocked = !analysis

  return (
    <div className="min-h-screen">
      <header className="max-w-6xl mx-auto px-4 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-md bg-silver/90 flex items-center justify-center">
            <div className="w-6 h-6 bg-midnight" style={{ clipPath: 'polygon(0 0, 100% 0, 70% 100%, 0 70%)' }} />
          </div>
          <div>
            <div className="text-2xl font-bold tracking-wide">PlotForge</div>
            <div className="text-xs text-[#e2e8f0]/70">Diagnose your story's health</div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="pf-badge">{priceLabel.regular}</span>
          <span className="pf-badge bg-green-500/20 border-green-500/30 text-green-200">{priceLabel.launch}</span>
          <button onClick={handleCheckout} className="pf-btn-primary">Unlock PlotForge Premium</button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pb-24 grid md:grid-cols-2 gap-6">
        <section className="pf-card p-5 md:p-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold">Story Input</h2>
            <span className="text-xs text-[#e2e8f0]/60">{charCount} characters</span>
          </div>
          <textarea
            value={storyText}
            onChange={(e) => setStoryText(e.target.value)}
            className="w-full h-48 md:h-72 bg-transparent border border-white/15 rounded-lg p-3 text-[#e2e8f0] placeholder:text-[#e2e8f0]/50 focus:outline-none focus:ring-2 focus:ring-sky-500"
            placeholder="Enter your messy story ideas here..."
          />
          <div className="mt-3 flex items-center justify-between">
            <StructureSelector value={structure} onChange={setStructure} />
            <button disabled={!hasAccess || isLoading || storyText.trim().length === 0} onClick={handleAnalyze} className="pf-btn-primary disabled:opacity-50">
              {isLoading ? 'Analyzing…' : 'Take the Pulse'}
            </button>
          </div>
          {!hasAccess && <div className="mt-3 text-sm text-[#e2e8f0]/70">Please purchase to unlock analysis.</div>}
          {error && <div className="mt-3 text-sm text-red-300">{error}</div>}
        </section>

        <section className="pf-card p-5 md:p-6">
          <h2 className="text-lg font-semibold mb-3">Story Pulse</h2>
          <HeartbeatChart data={pulse} />
          <div className="text-xs text-[#e2e8f0]/70 mt-2 grid grid-cols-4 gap-2">
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#3b82f6]" />Blue = Slow</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#10b981]" />Green = Good</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#f59e0b]" />Yellow = Intense</div>
            <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-[#ef4444]" />Red = Climax</div>
          </div>
        </section>

        <section className="pf-card p-5 md:p-6 md:col-span-2">
          <h2 className="text-lg font-semibold mb-4">Analysis</h2>
          {!analysis && <div className="text-[#e2e8f0]/70">Pay to unlock AI analysis.</div>}
          {analysis && (
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div>
                <h3 className="font-semibold mb-2">Characters</h3>
                <ul className="space-y-1">
                  {analysis.characters.map((c, i) => (
                    <li key={i} className="text-[#e2e8f0]/80">{c.name}{c.role ? ` — ${c.role}` : ''}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Conflicts & Genre</h3>
                <div className="text-[#e2e8f0]/80">Genre: {analysis.genre || '—'}</div>
                <ul className="mt-2 space-y-1">
                  {analysis.conflicts.map((c, i) => (
                    <li key={i} className="text-[#e2e8f0]/80">{c}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Themes</h3>
                <ul className="space-y-1">
                  {analysis.themes.map((t, i) => (
                    <li key={i} className="text-[#e2e8f0]/80">{t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Strengths</h3>
                <ul className="space-y-1">
                  {analysis.strengths.map((t, i) => (
                    <li key={i} className="text-green-200">{t}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Weaknesses</h3>
                <ul className="space-y-1">
                  {analysis.weaknesses.map((t, i) => (
                    <li key={i} className="text-yellow-200">{t}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}
          <div className="mt-4 flex items-center gap-3">
            <button disabled={!analysis} className="pf-btn bg-white/10 hover:bg-white/20" onClick={async () => {
              if (!analysis) return
              const res = await fetch('/api/export/pdf', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ analysis, structure }) })
              if (res.ok) {
                const blob = await res.blob()
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = 'plotforge-analysis.pdf'
                a.click()
                URL.revokeObjectURL(url)
              }
            }}>Download PDF</button>
            <button disabled={!analysis} className="pf-btn bg-white/10 hover:bg-white/20" onClick={async () => {
              if (!analysis) return
              const res = await fetch('/api/export/text', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ analysis, structure }) })
              if (res.ok) {
                const blob = await res.blob()
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = 'plotforge-analysis.txt'
                a.click()
                URL.revokeObjectURL(url)
              }
            }}>Download Text</button>
          </div>
        </section>

        <section className="pf-card p-5 md:p-6 md:col-span-2">
          <WritingCoach locked={isLocked} context={{ storyText, structure, analysis }} />
        </section>
      </main>

      <footer className="max-w-6xl mx-auto px-4 pb-8 text-xs text-[#e2e8f0]/60">
        <div className="flex items-center justify-between">
          <div>© {new Date().getFullYear()} PlotForge</div>
          <div className="flex items-center gap-4">
            <Link to="/success" className="underline">Demo Success</Link>
            <Link to="/cancel" className="underline">Demo Cancel</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

