import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Edit, FlaskConical, Plus, Stethoscope, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { EmptyState, PageHeader, ScoreRing, StatusChip } from '@/components/shared/UiPrimitives'
import { formatShortDate, generateId } from '@/lib/utils'

export function GardenDetailPage() {
  const { t, i18n } = useTranslation()
  const { gardenId } = useParams<{ gardenId: string }>()
  const { gardens, assessments, diagnoses, actionPlans, events, upsertGarden, removeGarden } = useApp()
  const navigate = useNavigate()

  const garden = gardens.find((g) => g.id === gardenId)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [newPlantName, setNewPlantName] = useState('')

  if (!garden) {
    return (
      <EmptyState
        icon={<FlaskConical className="h-6 w-6" />}
        title="Garden not found"
        description="This garden may have been removed or the link is invalid."
        action={
          <Link to="/gardens" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">
            Back to My Gardens
          </Link>
        }
      />
    )
  }

  const gardenAssessments = assessments
    .filter((a) => a.gardenId === garden.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const gardenDiagnoses = diagnoses
    .filter((d) => d.gardenId === garden.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const gardenPlans = actionPlans.filter((p) => p.gardenId === garden.id)
  const gardenEvents = events
    .filter((e) => e.gardenId === garden.id)
    .sort((a, b) => b.date.localeCompare(a.date))

  const latestAssessment = gardenAssessments[0]

  const handleAddPlant = async () => {
    const trimmed = newPlantName.trim()
    if (!trimmed) return
    await upsertGarden({
      ...garden,
      plants: [
        ...garden.plants,
        { id: generateId('plant'), name: trimmed, status: 'thriving', growthStage: 'seedling' },
      ],
      updatedAt: new Date().toISOString(),
    })
    setNewPlantName('')
    toast.success(`Added ${trimmed} to ${garden.name}.`)
  }

  const handleDelete = async () => {
    await removeGarden(garden.id)
    toast.success('Garden deleted.')
    navigate('/gardens', { replace: true })
  }

  return (
    <div className="space-y-6">
      <Link
        to="/gardens"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('nav.gardens')}
      </Link>

      <PageHeader
        title={garden.name}
        description={`${garden.locationLabel} • ${garden.growingMedium}${
          garden.plantingArea ? ` • ${garden.plantingArea} ${garden.areaUnit}` : ''
        }`}
        badges={
          <>
            {garden.isDemo && <DataSourceBadge source="demo_data" />}
            <StatusChip tone="neutral">{garden.gardenType.replace('_', ' ')}</StatusChip>
            {garden.archived && <StatusChip tone="warning">Archived</StatusChip>}
          </>
        }
        actions={
          <>
            <Link
              to={`/gardens/${garden.id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-[var(--surface-muted)]"
            >
              <Edit className="h-4 w-4" />
              {t('common.edit')}
            </Link>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 text-[#B54D43] bg-[var(--surface)] px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950/40 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
              {t('common.delete')}
            </button>
          </>
        }
      />

      <div className="grid lg:grid-cols-12 gap-5">
        {/* Latest Assessment Card */}
        <section className="lg:col-span-7 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-bold font-heading">Latest Soil Assessment</h2>
            <Link
              to={`/soil-analysis/new?gardenId=${garden.id}`}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-3 py-1.5 text-xs font-bold hover:bg-[#102E21]"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              New Analysis
            </Link>
          </div>
          {latestAssessment ? (
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <ScoreRing score={latestAssessment.result.overallScore} label="Garden soil score" size={112} />
              <div className="space-y-2 flex-1">
                <p className="text-sm font-semibold">
                  {t(`categories.${latestAssessment.result.category}`)} — Completeness{' '}
                  {latestAssessment.result.dataCompleteness}%
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {latestAssessment.result.explanation}
                </p>
                <Link
                  to={`/soil-analysis/${latestAssessment.id}`}
                  className="inline-block text-xs font-bold text-[var(--primary)] hover:underline"
                >
                  Open full report →
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">No soil assessment recorded yet for this garden.</p>
          )}
        </section>

        {/* Active Plants */}
        <section className="lg:col-span-5 card-surface p-6 space-y-4">
          <h2 className="text-lg font-bold font-heading">Active Plants ({garden.plants.length})</h2>
          <ul className="space-y-2">
            {garden.plants.map((p) => (
              <li
                key={p.id}
                className="flex items-center justify-between gap-2 rounded-xl bg-[var(--surface-muted)] px-3 py-2 text-sm"
              >
                <div className="min-w-0">
                  <p className="font-semibold truncate">{p.name}</p>
                  {p.notes && <p className="text-xs text-[var(--text-muted)] truncate">{p.notes}</p>}
                </div>
                <StatusChip
                  tone={
                    p.status === 'thriving'
                      ? 'success'
                      : p.status === 'struggling'
                        ? 'error'
                        : 'warning'
                  }
                >
                  {p.status.replace('_', ' ')}
                </StatusChip>
              </li>
            ))}
          </ul>
          <div className="flex gap-2">
            <input
              value={newPlantName}
              onChange={(e) => setNewPlantName(e.target.value)}
              placeholder="Add plant (e.g., Basil)"
              className="flex-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => void handleAddPlant()}
              className="inline-flex items-center gap-1 rounded-xl bg-[var(--primary)] text-[var(--primary-fg)] px-3.5 py-2 text-xs font-bold cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Add
            </button>
          </div>
        </section>
      </div>

      {/* Diagnoses + Action Plans + Timeline */}
      <div className="grid lg:grid-cols-3 gap-5">
        <section className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-heading">Diagnoses ({gardenDiagnoses.length})</h2>
            <Link to={`/diagnosis/new?gardenId=${garden.id}`} className="text-xs font-semibold text-[var(--primary)] hover:underline inline-flex items-center gap-1">
              <Stethoscope className="h-3.5 w-3.5" /> New
            </Link>
          </div>
          {gardenDiagnoses.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No plant diagnoses logged.</p>
          ) : (
            <ul className="space-y-2.5">
              {gardenDiagnoses.map((d) => (
                <li key={d.id} className="muted-surface p-3 space-y-1">
                  <Link to={`/diagnosis/${d.id}`} className="text-xs font-bold hover:underline block">
                    {d.title}
                  </Link>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {formatShortDate(d.createdAt, i18n.language)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold font-heading">Action Plans ({gardenPlans.length})</h2>
          {gardenPlans.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">
              Create a plan from any soil assessment or diagnosis result.
            </p>
          ) : (
            <ul className="space-y-2.5">
              {gardenPlans.map((pl) => (
                <li key={pl.id} className="muted-surface p-3 space-y-1">
                  <Link to={`/action-plans/${pl.id}`} className="text-xs font-bold hover:underline block">
                    {pl.title}
                  </Link>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {pl.tasks.filter((tk) => tk.completed).length}/{pl.tasks.length} tasks completed
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold font-heading">Timeline</h2>
          {gardenEvents.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)]">No events yet.</p>
          ) : (
            <ul className="space-y-3">
              {gardenEvents.slice(0, 6).map((ev) => (
                <li key={ev.id} className="border-l-2 border-[var(--sage)] pl-3">
                  <p className="text-xs font-semibold">{ev.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {formatShortDate(ev.date, i18n.language)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmDelete}
        title="Delete garden?"
        description={`This will permanently remove "${garden.name}" from your local browser storage. This action cannot be undone.`}
        confirmLabel="Delete garden"
        cancelLabel={t('common.cancel')}
        destructive
        onConfirm={() => void handleDelete()}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
