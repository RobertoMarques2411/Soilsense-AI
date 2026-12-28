import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, CheckSquare, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { formatShortDate, generateId } from '@/lib/utils'

export function ActionPlansPage() {
  const { t, i18n } = useTranslation()
  const { actionPlans, gardens, upsertActionPlan } = useApp()
  const navigate = useNavigate()
  const [newTitle, setNewTitle] = useState('')
  const [gardenId, setGardenId] = useState(gardens[0]?.id ?? '')

  const handleCreateCustom = async () => {
    const trimmed = newTitle.trim()
    if (!trimmed) {
      toast.error('Please enter a plan title.')
      return
    }
    const now = new Date().toISOString()
    const id = generateId('plan')
    await upsertActionPlan({
      id,
      version: 1,
      gardenId: gardenId || gardens[0]?.id || 'demo-garden-maliana',
      sourceType: 'custom',
      title: trimmed,
      summary: 'Custom grower monitoring and soil care plan.',
      tasks: [
        {
          id: generateId('task'),
          title: 'Check root-zone moisture before watering',
          description: 'Verify dampness 3–5 cm below the soil surface.',
          category: 'water_management',
          priority: 'medium',
          horizon: 'immediate',
          completed: false,
        },
      ],
      createdAt: now,
      updatedAt: now,
      isDemo: false,
    })
    setNewTitle('')
    toast.success('Action plan created.')
    navigate(`/action-plans/${id}`)
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.actionPlans')}
        description="Turn soil assessments and diagnoses into calm, trackable tasks organized into immediate, short-term, and long-term checks."
      />

      <section className="card-surface p-5 flex flex-col sm:flex-row gap-3">
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Create a custom action plan title..."
          className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm"
        />
        <select
          aria-label="Garden for new action plan"
          value={gardenId}
          onChange={(e) => setGardenId(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          {gardens.map((g) => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => void handleCreateCustom()}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-sm font-bold hover:bg-[#102E21] cursor-pointer"
        >
          <Plus className="h-4 w-4" /> Create
        </button>
      </section>

      {actionPlans.length === 0 ? (
        <EmptyState
          icon={<CheckSquare className="h-6 w-6" />}
          title="No action plans yet"
          description="Create a custom plan above or generate one directly from any soil assessment or diagnosis result."
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {actionPlans.map((plan) => {
            const done = plan.tasks.filter((tk) => tk.completed).length
            const pct = plan.tasks.length > 0 ? Math.round((done / plan.tasks.length) * 100) : 0
            const garden = gardens.find((g) => g.id === plan.gardenId)

            return (
              <article key={plan.id} className="card-surface p-5 space-y-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {plan.isDemo && <DataSourceBadge source="demo_data" />}
                    <StatusChip tone="neutral">{plan.sourceType}</StatusChip>
                  </div>
                  <h2 className="font-heading font-bold text-lg">{plan.title}</h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {garden?.name ?? 'Garden'} • Updated {formatShortDate(plan.updatedAt, i18n.language)}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>Progress</span>
                    <span>{done}/{plan.tasks.length} ({pct}%)</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[var(--surface-muted)] overflow-hidden">
                    <div className="h-full bg-[#4D7C4A] rounded-full transition-all" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Link
                    to={`/action-plans/${plan.id}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-[var(--surface-accent)] text-[#173E2C] dark:text-[#DCE6D5] px-3.5 py-2 text-xs font-bold"
                  >
                    Open Plan <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
