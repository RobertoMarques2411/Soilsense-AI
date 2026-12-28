import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { AlertTriangle, ArrowLeft, Ban, CheckSquare, ClipboardList, HelpCircle } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { formatDateTime, generateId } from '@/lib/utils'

export function DiagnosisResultPage() {
  const { t, i18n } = useTranslation()
  const { diagnosisId } = useParams<{ diagnosisId: string }>()
  const { diagnoses, gardens, upsertActionPlan } = useApp()
  const navigate = useNavigate()

  const diag = diagnoses.find((d) => d.id === diagnosisId)

  if (!diag) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-6 w-6" />}
        title="Diagnosis record not found"
        description="This screening record could not be found in local storage."
        action={
          <Link to="/diagnosis" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">
            Back to Diagnoses
          </Link>
        }
      />
    )
  }

  const garden = gardens.find((g) => g.id === diag.gardenId)

  const handleTurnIntoPlan = async () => {
    const now = new Date().toISOString()
    const planId = generateId('plan')
    await upsertActionPlan({
      id: planId,
      version: 1,
      gardenId: diag.gardenId,
      sourceType: 'diagnosis',
      sourceId: diag.id,
      title: `${diag.input.plantName} — Follow-Up Investigation Plan`,
      summary: `Created from rule-based screening on ${formatDateTime(diag.createdAt, i18n.language)}.`,
      tasks: [
        ...diag.immediateChecks.map((chk) => ({
          id: generateId('task'),
          title: chk,
          description: 'Immediate diagnostic verification check.',
          category: 'root_zone_assessment',
          priority: 'high' as const,
          horizon: 'immediate' as const,
          completed: false,
        })),
        ...diag.nextSteps.map((step) => ({
          id: generateId('task'),
          title: step,
          description: 'Follow-up monitoring step.',
          category: 'monitoring',
          priority: 'medium' as const,
          horizon: 'short_term' as const,
          completed: false,
        })),
      ],
      createdAt: now,
      updatedAt: now,
      isDemo: diag.isDemo,
    })
    toast.success('Follow-up action plan created.')
    navigate(`/action-plans/${planId}`)
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <Link
        to="/diagnosis"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('nav.diagnosis')}
      </Link>

      <PageHeader
        title={diag.title}
        description={`${garden?.name ?? 'Garden'} • ${formatDateTime(diag.createdAt, i18n.language)}${
          diag.scenarioLabel ? ` • Scenario: ${diag.scenarioLabel}` : ''
        }`}
        badges={
          <>
            {diag.dataSources.map((src) => (
              <DataSourceBadge key={src} source={src} />
            ))}
            <StatusChip
              tone={diag.priorityLevel === 'high' ? 'error' : diag.priorityLevel === 'medium' ? 'warning' : 'info'}
            >
              {diag.priorityLevel} priority
            </StatusChip>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => void handleTurnIntoPlan()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-xs font-bold hover:bg-[#102E21] cursor-pointer"
          >
            <CheckSquare className="h-4 w-4" />
            Create Action Plan
          </button>
        }
      />

      {/* Summary */}
      <section className="card-surface p-6 space-y-3">
        <p className="text-sm sm:text-base leading-relaxed">{diag.summary}</p>
        <p className="text-xs text-[var(--text-muted)] bg-[var(--surface-muted)] border border-[var(--border)] rounded-xl p-3">
          <strong>Educational note:</strong> {diag.educationalNote}
        </p>
      </section>

      {/* Possible Contributing Factors */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold font-heading">
{t('diagnosis.possibleCauses')}
</h2>
        <div className="space-y-4">
          {diag.possibleCauses.map((cause) => (
            <article key={cause.id} className="card-surface p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-base">{cause.factor}</h3>
                <StatusChip
                  tone={cause.priority === 'high' ? 'error' : cause.priority === 'medium' ? 'warning' : 'info'}
                >
                  {cause.priority} rule priority
                </StatusChip>
              </div>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{cause.explanation}</p>

              <div className="grid md:grid-cols-3 gap-3 text-xs">
                <div className="muted-surface p-3 space-y-1">
                  <p className="font-bold text-[#386035] dark:text-emerald-300">{t('diagnosis.supportingEvidence')}</p>
                  <ul className="space-y-1 text-[var(--text-muted)]">
                    {cause.supportingEvidence.map((e) => <li key={e}>• {e}</li>)}
                  </ul>
                </div>
                <div className="muted-surface p-3 space-y-1">
                  <p className="font-bold text-[#8a5d14] dark:text-amber-300">{t('diagnosis.conflictingEvidence')}</p>
                  {cause.conflictingEvidence.length === 0 ? (
                    <p className="text-[var(--text-muted)]">None noted from current inputs.</p>
                  ) : (
                    <ul className="space-y-1 text-[var(--text-muted)]">
                      {cause.conflictingEvidence.map((e) => <li key={e}>• {e}</li>)}
                    </ul>
                  )}
                </div>
                <div className="muted-surface p-3 space-y-1">
                  <p className="font-bold text-[var(--text)]">{t('diagnosis.missingEvidence')}</p>
                  {cause.missingEvidence.length === 0 ? (
                    <p className="text-[var(--text-muted)]">Core observations recorded.</p>
                  ) : (
                    <ul className="space-y-1 text-[var(--text-muted)]">
                      {cause.missingEvidence.map((e) => <li key={e}>• {e}</li>)}
                    </ul>
                  )}
                </div>
              </div>

              <div className="rounded-xl bg-[var(--surface-accent)]/50 border border-[var(--sage)]/35 px-3.5 py-2.5 text-xs">
                <strong>{t('diagnosis.immediateCheck')}</strong> {cause.immediateCheck}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Checks / Avoid / Missing Info */}
      <div className="grid md:grid-cols-2 gap-5">
        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold font-heading inline-flex items-center gap-2">
            <ClipboardList className="h-4 w-4 text-[var(--sage)]" /> {t('diagnosis.recommendedChecks')}
          </h2>
          <ul className="space-y-2 text-sm">
            {[...diag.immediateChecks, ...diag.nextSteps].map((s) => (
              <li key={s} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#4D7C4A] shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold font-heading inline-flex items-center gap-2">
            <Ban className="h-4 w-4 text-[#B54D43]" /> {t('diagnosis.actionsToAvoid')}
          </h2>
          <ul className="space-y-2 text-sm">
            {diag.actionsToAvoid.map((a) => (
              <li key={a} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#B54D43] shrink-0" />
                <span>{a}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold font-heading inline-flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-[var(--info)]" /> {t('diagnosis.missingInfo')}
          </h2>
          <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
            {diag.missingInformation.map((m) => <li key={m}>• {m}</li>)}
            {diag.followUpQuestions.map((q) => <li key={q} className="text-[var(--text)] font-medium">? {q}</li>)}
          </ul>
        </section>

        <section className="card-surface p-5 space-y-3">
          <h2 className="text-base font-bold font-heading">7-Day Monitoring Plan</h2>
          <ul className="space-y-2 text-xs text-[var(--text-muted)]">
            {diag.monitoringPlan.map((m) => <li key={m}>• {m}</li>)}
          </ul>
        </section>
      </div>

      <footer className="muted-surface p-4 text-xs text-[var(--text-muted)] leading-relaxed">
        <strong>{t('diagnosis.disclaimer')}</strong> {diag.disclaimer}
      </footer>
    </div>
  )
}