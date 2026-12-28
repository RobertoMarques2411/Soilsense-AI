import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Bot, Send, ShieldAlert, Sparkles } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { demoAssistant, remoteAssistant } from '@/services/assistant/assistantService'
import type { AssistantMessage } from '@/domain/models'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { cn, generateId } from '@/lib/utils'

const SUGGESTIONS_EN = [
  'Why are my tomato leaves turning yellow?',
  'Can a photo measure soil NPK and pH?',
  'My plant is wilting — should I water more?',
  'How do I start a backyard vegetable garden?',
  'Can you prescribe exact NPK fertilizer doses?',
]

const SUGGESTIONS_ID = [
  'Mengapa daun tomat saya menguning?',
  'Bisakah foto mengukur NPK dan pH tanah?',
  'Tanaman saya layu — haruskah saya menyiram lebih banyak?',
  'Bagaimana cara memulai kebun sayur pekarangan?',
  'Bisakah Anda menentukan dosis pupuk kimia pasti?',
]

export function AssistantPage() {
  const { i18n } = useTranslation()
  const { gardens, assessments, preferences } = useApp()
  const isId = i18n.language === 'id'
  const liveAvailable = remoteAssistant.isAvailable()

  const [selectedGardenId, setSelectedGardenId] = useState(gardens[0]?.id ?? '')
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState<AssistantMessage[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      mode: 'demo_local',
      timestamp: new Date().toISOString(),
      dataSourceBadge: 'rule_based',
      content: isId
        ? 'Halo! Saya adalah **Asisten Demo SoilSense AI** menggunakan respons edukasi terstruktur lokal (bukan model AI langsung).\n\nTanyakan tentang daun menguning, penyiraman, pH, drainase, pemadatan tanah, atau keterbatasan foto/uji tanah.'
        : 'Hello! I am the **SoilSense AI Demo Assistant**, running locally with predefined educational responses (not a live AI model).\n\nAsk me about yellowing leaves, watering, pH, drainage, compaction, or what photos and soil tests can tell you.',
      followUps: isId ? SUGGESTIONS_ID.slice(0, 3) : SUGGESTIONS_EN.slice(0, 3),
    },
  ])

  const sendQuestion = async (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || busy) return
    const userMsg: AssistantMessage = {
      id: generateId('u'),
      role: 'user',
      mode: 'demo_local',
      content: trimmed,
      timestamp: new Date().toISOString(),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setBusy(true)

    const activeGarden = gardens.find((g) => g.id === selectedGardenId)
    const latestAssessment = assessments
      .filter((a) => a.gardenId === selectedGardenId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]

    try {
      const reply = await demoAssistant.reply(trimmed, {
        language: preferences.language,
        activeGarden,
        latestAssessment,
      })
      setMessages((prev) => [...prev, reply])
    } finally {
      setBusy(false)
    }
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void sendQuestion(input)
  }

  return (
    <div className="space-y-5 max-w-4xl">
      <PageHeader
        title="SoilSense AI Assistant"
        description="Ask beginner-friendly soil and gardening questions in English or Bahasa Indonesia."
        badges={
          <>
            <StatusChip tone="info">Demo Assistant Active (Local)</StatusChip>
            <StatusChip tone={liveAvailable ? 'success' : 'neutral'}>
              {liveAvailable ? 'Live AI Available' : 'Live AI Unavailable (No Backend)'}
            </StatusChip>
          </>
        }
      />

      {/* Transparent Mode Notice */}
      <div className="muted-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-start gap-2.5 text-[var(--text-muted)]">
          <ShieldAlert className="h-4 w-4 text-[var(--info)] shrink-0 mt-0.5" aria-hidden="true" />
          <div>
            <p className="font-bold text-[var(--text)]">
              Demo Assistant — Predefined educational responses
            </p>
            <p>
              No external AI API key is exposed or required in this prototype. Live LLM integration is prepared behind the <code>AssistantProvider</code> interface for a future secure backend.
            </p>
          </div>
        </div>
        <select
          aria-label="Garden context for assistant"
          value={selectedGardenId}
          onChange={(e) => setSelectedGardenId(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs shrink-0"
        >
          <option value="">No garden context</option>
          {gardens.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
      </div>

      {/* Chat Window */}
      <div className="card-surface flex flex-col min-h-[420px]">
        <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[520px]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                'flex flex-col max-w-[88%] gap-1.5',
                msg.role === 'user' ? 'ml-auto items-end' : 'mr-auto items-start',
              )}
            >
              <div
                className={cn(
                  'rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line',
                  msg.role === 'user'
                    ? 'bg-[#173E2C] text-[#FBFAF5]'
                    : 'bg-[var(--surface-muted)] border border-[var(--border)] text-[var(--text)]',
                )}
              >
                {msg.role === 'assistant' && (
                  <div className="flex items-center gap-2 mb-1.5">
                    <Bot className="h-3.5 w-3.5 text-[var(--sage)]" aria-hidden="true" />
                    <span className="text-[11px] font-bold text-[var(--text-muted)]">
                      Demo Assistant
                    </span>
                    {msg.dataSourceBadge && <DataSourceBadge source={msg.dataSourceBadge} />}
                  </div>
                )}
                {msg.content.replace(/\*\*/g, '')}
              </div>
              {msg.limitations && (
                <p className="text-[10px] text-[var(--text-muted)] px-1">{msg.limitations}</p>
              )}
              {msg.followUps && msg.followUps.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {msg.followUps.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => void sendQuestion(f)}
                      className="rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-medium hover:border-[var(--sage)] cursor-pointer"
                    >
                      {f}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Suggested prompts */}
        <div className="px-4 py-2.5 border-t border-[var(--border)] bg-[var(--surface-muted)]/60 flex items-center gap-2 overflow-x-auto">
          <Sparkles className="h-3.5 w-3.5 text-[#C59A53] shrink-0" aria-hidden="true" />
          {(isId ? SUGGESTIONS_ID : SUGGESTIONS_EN).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => void sendQuestion(s)}
              className="shrink-0 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-[11px] font-medium hover:border-[var(--sage)] cursor-pointer"
            >
              {s}
            </button>
          ))}
        </div>

        {/* Composer */}
        <form onSubmit={handleSubmit} className="p-3.5 border-t border-[var(--border)] flex gap-2">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isId
                ? 'Tanyakan tentang kondisi tanah atau tanaman Anda...'
                : 'Ask a question about soil health or plant symptoms...'
            }
            aria-label="Assistant message"
            className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2.5 text-sm font-bold disabled:opacity-50 hover:bg-[#102E21] cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Send</span>
          </button>
        </form>
      </div>
    </div>
  )
}
