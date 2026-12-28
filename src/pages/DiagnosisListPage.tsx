import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Plus, Stethoscope } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { formatShortDate } from '@/lib/utils'

export function DiagnosisListPage() {
  const { t, i18n } = useTranslation()
  const { diagnoses, gardens } = useApp()

  const sorted = [...diagnoses].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const gardenName = (id: string) => gardens.find((g) => g.id === id)?.name ?? 'Garden'

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.diagnosis')}
        description="Investigate why a plant may be struggling using transparent, deterministic screening rules — never fake certainty percentages."
        actions={
          <Link
            to="/diagnosis/new"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-xs sm:text-sm font-bold hover:bg-[#102E21]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t('dashboard.diagnosePlant')}
          </Link>
        }
      />

      {sorted.length === 0 ? (
        <EmptyState
          icon={<Stethoscope className="h-6 w-6" />}
          title="No diagnosis screenings yet"
          description="Select symptoms or try one of the 10 simulated demo scenarios to see how the rule-based engine explains plausible factors."
          action={
            <Link to="/diagnosis/new" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">
              Start Diagnosis
            </Link>
          }
        />
      ) : (
        <div className="space-y-3">
          {sorted.map((d) => (
            <article key={d.id} className="card-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <DataSourceBadge source="rule_based" />
                  {d.isDemo && <DataSourceBadge source="demo_data" />}
                  <StatusChip
                    tone={d.priorityLevel === 'high' ? 'error' : d.priorityLevel === 'medium' ? 'warning' : 'info'}
                  >
                    {d.priorityLevel} priority
                  </StatusChip>
                </div>
                <h2 className="font-heading font-bold text-base sm:text-lg truncate">{d.title}</h2>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">{d.summary}</p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {gardenName(d.gardenId)} • {formatShortDate(d.createdAt, i18n.language)} • {d.possibleCauses.length} plausible factor(s)
                </p>
              </div>
              <Link
                to={`/diagnosis/${d.id}`}
                className="inline-flex items-center gap-1 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-bold hover:bg-[var(--surface-muted)] shrink-0"
              >
                View <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
