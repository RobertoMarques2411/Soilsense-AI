import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, FlaskConical, Plus } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { formatShortDate } from '@/lib/utils'

export function SoilAnalysisListPage() {
  const { t, i18n } = useTranslation()
  const { assessments, gardens } = useApp()

  const sorted = [...assessments].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const getGardenName = (id: string) => gardens.find((g) => g.id === id)?.name ?? 'Unknown Garden'

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.soilAnalysis')}
        description="Integrated assessments combining chemical, physical, and biological soil indicators — keeping unknown parameters clearly separated from recorded values."
        actions={
          <Link
            to="/soil-analysis/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-xs sm:text-sm font-bold hover:bg-[#102E21]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('dashboard.newSoilAnalysis')}
          </Link>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<FlaskConical className="h-6 w-6" />}
          title="No soil assessments yet"
          description="Run your first assessment with whatever measurements or observations you have. You can skip unknown fields."
          action={
            <Link
              to="/soil-analysis/new"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold"
            >
              Start Assessment Wizard
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((a) => (
            <article key={a.id} className="card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <DataSourceBadge source={a.isDemo ? 'demo_data' : 'calculated'} />
                  <StatusChip
                    tone={
                      a.result.category === 'excellent' || a.result.category === 'good'
                        ? 'success'
                        : a.result.category === 'moderate'
                          ? 'warning'
                          : a.result.category === 'insufficient_data'
                            ? 'neutral'
                            : 'error'
                    }
                  >
                    {t(`categories.${a.result.category}`)}
                  </StatusChip>
                </div>
                <h2 className="font-heading font-bold text-base sm:text-lg truncate">
                  {getGardenName(a.gardenId)} — {a.cropName}
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  {a.purpose} • {formatShortDate(a.createdAt, i18n.language)} • {a.measurements.length} measurement(s), {a.observations.length} observation(s)
                </p>
              </div>
              <div className="flex items-center gap-5 shrink-0">
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Score</p>
                  <p className="font-heading text-2xl font-extrabold leading-none">
                    {a.result.overallScore ?? '—'}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold uppercase text-[var(--text-muted)]">Complete</p>
                  <p className="font-heading text-lg font-bold leading-none text-[var(--sage)]">
                    {a.result.dataCompleteness}%
                  </p>
                </div>
                <Link
                  to={`/soil-analysis/${a.id}`}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-bold hover:bg-[var(--surface-muted)]"
                >
                  Open <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
