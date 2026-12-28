import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Archive, Copy, Plus, RotateCcw, Sprout, Trees } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { formatShortDate, generateId } from '@/lib/utils'

export function GardensPage() {
  const { t, i18n } = useTranslation()
  const { gardens, assessments, upsertGarden } = useApp()
  const [showArchived, setShowArchived] = useState(false)

  const filtered = gardens.filter((g) => (showArchived ? g.archived : !g.archived))

  const handleDuplicate = async (gardenId: string) => {
    const src = gardens.find((g) => g.id === gardenId)
    if (!src) return
    const now = new Date().toISOString()
    await upsertGarden({
      ...src,
      id: generateId('garden'),
      name: `${src.name} (Copy)`,
      createdAt: now,
      updatedAt: now,
      archived: false,
      isDemo: src.isDemo,
    })
    toast.success('Garden duplicated locally.')
  }

  const handleToggleArchive = async (gardenId: string) => {
    const src = gardens.find((g) => g.id === gardenId)
    if (!src) return
    await upsertGarden({ ...src, archived: !src.archived, updatedAt: new Date().toISOString() })
    toast.success(src.archived ? 'Garden restored.' : 'Garden archived.')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.gardens')}
        description="Manage household beds, raised beds, containers, or community plots. Demo samples are clearly labeled and can be duplicated or edited locally."
        actions={
          <>
            <button
              type="button"
              onClick={() => setShowArchived((v) => !v)}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              {showArchived ? 'Show Active' : `Archived (${gardens.filter((g) => g.archived).length})`}
            </button>
            <Link
              to="/gardens/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-xs sm:text-sm font-bold hover:bg-[#102E21]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              {t('dashboard.addGarden')}
            </Link>
          </>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Trees className="h-6 w-6" aria-hidden="true" />}
          title={showArchived ? 'No archived gardens' : 'No gardens yet'}
          description={
            showArchived
              ? 'Archived gardens will appear here so you can restore them anytime.'
              : 'Create your first backyard bed, raised bed, or container garden to start tracking soil observations.'
          }
          action={
            !showArchived ? (
              <Link
                to="/gardens/new"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-sm font-bold"
              >
                <Plus className="h-4 w-4" />
                {t('dashboard.addGarden')}
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((g) => {
            const gAssessments = assessments
              .filter((a) => a.gardenId === g.id)
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
            const latest = gAssessments[0]

            return (
              <article key={g.id} className="card-surface p-5 sm:p-6 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {g.isDemo && <DataSourceBadge source="demo_data" />}
                      <StatusChip tone="neutral">{g.gardenType.replace('_', ' ')}</StatusChip>
                    </div>
                    <h2 className="text-lg font-bold font-heading truncate pt-1">
                      <Link to={`/gardens/${g.id}`} className="hover:underline">
                        {g.name}
                      </Link>
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">{g.locationLabel}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-[11px] font-semibold uppercase text-[var(--text-muted)]">
                      Latest Score
                    </p>
                    <p className="font-heading text-2xl font-extrabold">
                      {latest?.result.overallScore ?? '—'}
                    </p>
                  </div>
                </div>

                <p className="text-sm text-[var(--text-muted)] leading-relaxed line-clamp-2">
                  {g.description || g.growingMedium}
                </p>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="inline-flex items-center gap-1 text-[var(--text-muted)]">
                    <Sprout className="h-3.5 w-3.5 text-[var(--sage)]" aria-hidden="true" />
                    {g.plants.length} plant(s)
                  </span>
                  <span className="text-[var(--border)]">•</span>
                  <span className="text-[var(--text-muted)]">
                    {gAssessments.length} assessment(s)
                  </span>
                  <span className="text-[var(--border)]">•</span>
                  <span className="text-[var(--text-muted)]">
                    Updated {formatShortDate(g.updatedAt, i18n.language)}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--border)] mt-auto">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void handleDuplicate(g.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-semibold hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      {t('common.duplicate')}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleArchive(g.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-semibold hover:bg-[var(--surface-muted)] cursor-pointer"
                    >
                      {g.archived ? (
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <Archive className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {g.archived ? t('common.restore') : t('common.archive')}
                    </button>
                  </div>
                  <Link
                    to={`/gardens/${g.id}`}
                    className="rounded-xl bg-[var(--surface-accent)] text-[#173E2C] dark:text-[#DCE6D5] px-3.5 py-1.5 text-xs font-bold hover:opacity-90"
                  >
                    Open Garden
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
