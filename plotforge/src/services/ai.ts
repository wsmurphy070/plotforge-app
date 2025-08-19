export async function analyzeStoryWithGemini(text: string, structure: string) {
  const res = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, structure }),
  })
  if (!res.ok) throw new Error('Analysis failed')
  return res.json()
}

export function takePulseFromText(text: string): Array<{ x: number; y: number; color: string }> {
  // Simple heuristic: word windows mapped to intensity; server also refines for PDF
  const words = text.split(/\s+/).filter(Boolean)
  const windowSize = Math.max(20, Math.floor(words.length / 40))
  const result: Array<{ x: number; y: number; color: string }> = []
  for (let i = 0; i < words.length; i += windowSize) {
    const slice = words.slice(i, i + windowSize).join(' ')
    const exclamations = (slice.match(/!/g) || []).length
    const questions = (slice.match(/\?/g) || []).length
    const caps = (slice.match(/[A-Z]{3,}/g) || []).length
    let intensity = Math.min(100, Math.round((exclamations * 10 + questions * 6 + caps * 4 + slice.length / 8) % 100))
    if (Number.isNaN(intensity)) intensity = 0
    let color = '#3b82f6'
    if (intensity >= 75) color = '#ef4444'
    else if (intensity >= 55) color = '#f59e0b'
    else if (intensity >= 35) color = '#10b981'
    result.push({ x: result.length, y: intensity, color })
  }
  if (result.length === 0) return Array.from({ length: 20 }, (_, i) => ({ x: i, y: 10, color: '#3b82f6' }))
  return result
}

