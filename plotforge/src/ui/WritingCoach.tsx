import { useEffect, useRef, useState } from 'react'

type Message = { role: 'user' | 'assistant'; content: string }

export function WritingCoach({ locked, context }: { locked: boolean; context: any }) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: 'Welcome to PlotForge. Share a scene or character and I will help you strengthen it.' },
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const endRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send() {
    if (!input.trim()) return
    const userMsg: Message = { role: 'user', content: input }
    const next: Message[] = [...messages, userMsg]
    setMessages(next as Message[])
    setInput('')
    setIsLoading(true)
    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next, context }),
      })
      if (!res.ok) throw new Error('Coach request failed')
      const data = await res.json()
      const assistantMsg: Message = { role: 'assistant', content: data.reply }
      setMessages([...(next as Message[]), assistantMsg])
    } catch (e: any) {
      const assistantMsg: Message = { role: 'assistant', content: 'Sorry, I had trouble responding.' }
      setMessages([...(next as Message[]), assistantMsg])
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-lg font-semibold">Writing Coach</h2>
        {locked && <span className="pf-badge">Locked until analysis</span>}
      </div>
      <div className="h-64 overflow-y-auto bg-[#081327] border border-white/10 rounded-lg p-3 space-y-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === 'assistant' ? 'text-[#e2e8f0]' : 'text-[#e2e8f0]/80 text-right'}>
            <div className="inline-block max-w-[85%] px-3 py-2 rounded-lg" style={{ background: m.role === 'assistant' ? 'rgba(255,255,255,0.05)' : 'rgba(59,130,246,0.2)' }}>
              {m.content}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="mt-3 flex items-center gap-2">
        <input
          disabled={locked}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send() }}
          placeholder={locked ? 'Complete analysis to unlock coaching…' : 'Ask for feedback on your scene…'}
          className="flex-1 bg-[#0b1a33] border border-white/15 rounded-md px-3 py-2 text-sm"
        />
        <button className="pf-btn-primary disabled:opacity-50" disabled={locked || isLoading} onClick={send}>{isLoading ? 'Thinking…' : 'Send'}</button>
      </div>
    </div>
  )
}

