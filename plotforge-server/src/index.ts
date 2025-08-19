import express from 'express'
import cors from 'cors'
import bodyParser from 'body-parser'
import Stripe from 'stripe'
import PDFDocument from 'pdfkit'
import { GoogleGenerativeAI } from '@google/generative-ai'

const app = express()
app.use(cors())
app.use(bodyParser.json({ limit: '1mb' }))

const PORT = process.env.PORT ? Number(process.env.PORT) : 8787
const stripeSecret = process.env.STRIPE_SECRET_KEY || ''
const stripe = new Stripe(stripeSecret || 'sk_test_123', { apiVersion: '2024-06-20' as any })

const siteBase = process.env.SITE_BASE_URL || 'http://localhost:5173'
const geminiApiKey = process.env.GEMINI_API_KEY || ''
const genAI = new GoogleGenerativeAI(geminiApiKey || '');

app.get('/api/health', (_req, res) => {
  res.json({ ok: true })
})

app.post('/api/create-checkout-session', async (_req, res) => {
  try {
    if (!stripeSecret) {
      return res.status(200).json({ url: `${siteBase}/success` })
    }
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: 'PlotForge Premium' },
            unit_amount: 1900,
          },
          quantity: 1,
        },
      ],
      success_url: `${siteBase}/success`,
      cancel_url: `${siteBase}/cancel`,
    })
    res.json({ url: session.url })
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/analyze', async (req, res) => {
  try {
    const { text, structure } = req.body as { text: string; structure: string }
    if (!text || text.trim().length === 0) return res.status(400).json({ error: 'Empty text' })
    if (!geminiApiKey) {
      return res.status(200).json({
        characters: [], conflicts: [], genre: '', themes: [], strengths: [], weaknesses: [], beats: [],
      })
    }
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' })
    const prompt = `You are an expert story analyst. Analyze the following story notes. Return STRICT JSON with keys: characters (array of {name, role}), conflicts (array of strings), genre (string), themes (array of strings), strengths (array of strings), weaknesses (array of strings), beats (array of {label, intensity number 0-100}). Consider structure: ${structure}. Text: ${text}`
    const result = await model.generateContent(prompt)
    const textResp = result.response.text()
    const jsonStart = textResp.indexOf('{')
    const jsonEnd = textResp.lastIndexOf('}')
    const jsonStr = jsonStart >= 0 ? textResp.slice(jsonStart, jsonEnd + 1) : '{}'
    let parsed: any = {}
    try { parsed = JSON.parse(jsonStr) } catch {}
    res.json(parsed)
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/coach', async (req, res) => {
  try {
    const { messages, context } = req.body as { messages: Array<{ role: string; content: string }>; context: any }
    const lastUser = messages.filter(m => m.role === 'user').slice(-1)[0]
    if (!geminiApiKey) return res.json({ reply: 'Coach is unavailable without GEMINI_API_KEY configured.' })
    const model = new GoogleGenerativeAI(geminiApiKey).getGenerativeModel({ model: 'gemini-1.5-flash' })
    const sys = `You are a professional, encouraging writing coach using medical metaphors (pulse, diagnosis). Be concise and actionable.`
    const prompt = `${sys}\nContext: ${JSON.stringify(context)}\nUser: ${lastUser?.content || ''}`
    const result = await model.generateContent(prompt)
    const reply = result.response.text()
    res.json({ reply })
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/export/pdf', async (req, res) => {
  try {
    const { analysis, structure } = req.body as any
    const doc = new PDFDocument()
    res.setHeader('Content-Type', 'application/pdf')
    res.setHeader('Content-Disposition', 'attachment; filename="plotforge-analysis.pdf"')
    doc.pipe(res)
    doc.fontSize(20).fillColor('#1a365d').text('PlotForge — Story Diagnosis', { align: 'center' })
    doc.moveDown()
    doc.fontSize(12).fillColor('#000').text(`Structure: ${structure}`)
    doc.moveDown()
    const sections: Array<[string, string[]]> = [
      ['Characters', (analysis?.characters || []).map((c: any) => `${c.name}${c.role ? ' — ' + c.role : ''}`)],
      ['Conflicts', analysis?.conflicts || []],
      ['Genre', [analysis?.genre || '']],
      ['Themes', analysis?.themes || []],
      ['Strengths', analysis?.strengths || []],
      ['Weaknesses', analysis?.weaknesses || []],
    ]
    for (const [title, lines] of sections) {
      doc.moveDown().fontSize(14).fillColor('#1a365d').text(title)
      doc.fontSize(11).fillColor('#000')
      lines.forEach(l => doc.text('• ' + l))
    }
    doc.end()
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

app.post('/api/export/text', async (req, res) => {
  try {
    const { analysis, structure } = req.body as any
    const lines: string[] = []
    lines.push('PlotForge — Story Diagnosis')
    lines.push(`Structure: ${structure}`)
    lines.push('')
    const pushSection = (title: string, arr: string[]) => {
      lines.push(title)
      for (const a of arr) lines.push('- ' + a)
      lines.push('')
    }
    pushSection('Characters', (analysis?.characters || []).map((c: any) => `${c.name}${c.role ? ' — ' + c.role : ''}`))
    pushSection('Conflicts', analysis?.conflicts || [])
    pushSection('Genre', [analysis?.genre || ''])
    pushSection('Themes', analysis?.themes || [])
    pushSection('Strengths', analysis?.strengths || [])
    pushSection('Weaknesses', analysis?.weaknesses || [])
    const text = lines.join('\n')
    res.setHeader('Content-Type', 'text/plain')
    res.setHeader('Content-Disposition', 'attachment; filename="plotforge-analysis.txt"')
    res.send(text)
  } catch (e: any) {
    res.status(500).json({ error: e.message })
  }
})

app.listen(PORT, () => {
  console.log(`PlotForge server listening on http://localhost:${PORT}`)
})

