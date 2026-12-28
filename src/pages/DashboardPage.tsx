import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  AlertCircle,
  ArrowRight,
  BookOpen,
  CheckSquare,
  FlaskConical,
  MessageSquareText,
  Plus,
  Sprout,
  Stethoscope,
  Trees,
} from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { CROP_PROFILES } from '@/data/crops'
import { LEARNING_ARTICLES } from '@/data/articles'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { MetricCard, PageHeader, ScoreRing, StatusChip } from '@/components/shared/UiPrimitives'
import { formatShortDate } from '@/lib/utils'

export function DashboardPage() {
  const { t, i18n } = useTranslation()
  const { session, gardens, assessments, diagnoses, actionPlans, events } = useApp()

  const activeGardens = gardens.filter((g) => !g.archived)
  const latestAssessment = [...assessments].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const latestDiagnosis = [...diagnoses].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0]
  const primaryPlan = actionPlans[0]

  const openTasks = actionPlans.reduce(
    (sum, p) => sum + p.tasks.filter((task) => !task.completed).length,
    0,
  )
  const avgCompleteness =
    assessments.length > 0
      ? Math.round(
          assessments.reduce((sum, a) => sum + a.result.dataCompleteness, 0) / assessments.length,
        )
      : 0

  const sortedEvents = [...events].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5)
  const gardenName = (id: string) => gardens.find((g) => g.id === id)?.name ?? 'Garden'
  const dailyInsight = LEARNING_ARTICLES[new Date().getDate() % LEARNING_ARTICLES.length]
  const isId = i18n.language === 'id'

  const quickActions = [
    { to: '/soil-analysis/new', label: t('dashboard.newSoilAnalysis'), icon: FlaskConical, primary: true },
    { to: '/diagnosis/new', label: t('dashboard.diagnosePlant'), icon: Stethoscope },
    { to: '/gardens/new', label: t('dashboard.addGarden'), icon: Plus },
    { to: '/crops', label: t('dashboard.exploreCrops'), icon: Sprout },
    { to: '/assistant', label: t('dashboard.askAssistant'), icon: MessageSquareText },
    { to: '/learn', label: t('dashboard.learnSoil'), icon: BookOpen },
  ]

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('dashboard.greeting', { name: session?.user.displayName ?? 'Soil Explorer' })}
        description={t('dashboard.subtitle')}
        badges={
          <>
            <DataSourceBadge source="demo_data" />
            <StatusChip tone="info">Local-First Prototype</StatusChip>
          </>
        }
      />

      {/* Metrics derived strictly from stored records */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label={t('dashboard.totalGardens')}
          value={activeGardens.length}
          subtext={`${gardens.filter((g) => g.isDemo).length} demo sample(s)`}
          icon={<Trees className="h-5 w-5" aria-hidden="true" />}
        />
        <MetricCard
          label={t('dashboard.totalAssessments')}
          value={assessments.length}
          subtext={latestAssessment ? `Last: ${formatShortDate(latestAssessment.createdAt, i18n.language)}` : 'None yet'}
          icon={<FlaskConical className="h-5 w-5" aria-hidden="true" />}
        />
        <MetricCard
          label={t('dashboard.activeTasks')}
          value={openTasks}
          subtext={`Across ${actionPlans.length} action plan(s)`}
          icon={<CheckSquare className="h-5 w-5" aria-hidden="true" />}
        />
        <MetricCard
          label={t('dashboard.avgCompleteness')}
          value={assessments.length > 0 ? `${avgCompleteness}%` : '—'}
          subtext="Core indicators recorded"
          icon={<AlertCircle className="h-5 w-5" aria-hidden="true" />}
        />
      </div>

      {/* Quick Actions */}
      <section aria-label={t('dashboard.quickActions')} className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[var(--text-muted)]">
          {t('dashboard.quickActions')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((qa) => {
            const Icon = qa.icon
            return (
              <Link
                key={qa.to}
                to={qa.to}
                className={
                  qa.primary
                    ? 'rounded-2xl bg-[#173E2C] text-[#FBFAF5] p-4 flex flex-col gap-2.5 hover:bg-[#102E21] transition-colors'
                    : 'card-surface p-4 flex flex-col gap-2.5 hover:border-[var(--sage)] transition-colors'
                }
              >
                <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span className="text-xs sm:text-sm font-semibold leading-snug">{qa.label}</span>
              </Link>
            )
          })}
        </div>
      </section>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-12 gap-5">
        {/* Latest Assessment */}
        <section className="lg:col-span-7 card-surface p-5 sm:p-6 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold font-heading">{t('dashboard.latestAssessment')}</h2>
              {latestAssessment && (
                <p className="text-xs text-[var(--text-muted)] mt-0.5">
                  {gardenName(latestAssessment.gardenId)} • {latestAssessment.cropName} •{' '}
                  {formatShortDate(latestAssessment.createdAt, i18n.language)}
                </p>
              )}
            </div>
            {latestAssessment && (
              <DataSourceBadge source={latestAssessment.isDemo ? 'demo_data' : 'calculated'} />
            )}
          </div>

          {latestAssessment ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <ScoreRing
                  score={latestAssessment.result.overallScore}
                  label="Latest soil indicator score"
                />
                <div className="space-y-2 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <StatusChip
                      tone={
                        latestAssessment.result.category === 'excellent' ||
                        latestAssessment.result.category === 'good'
                          ? 'success'
                          : latestAssessment.result.category === 'moderate'
                            ? 'warning'
                            : 'neutral'
                      }
                    >
                      {t(`categories.${latestAssessment.result.category}`)}
                    </StatusChip>
                    <span className="text-xs font-semibold text-[var(--text-muted)]">
                      Completeness: {latestAssessment.result.dataCompleteness}%
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                    {latestAssessment.result.explanation}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 text-center">
                {[
                  { label: 'Chemical', score: latestAssessment.result.chemicalScore, pct: latestAssessment.result.dimensionCompleteness.chemical },
                  { label: 'Physical', score: latestAssessment.result.physicalScore, pct: latestAssessment.result.dimensionCompleteness.physical },
                  { label: 'Biological', score: latestAssessment.result.biologicalScore, pct: latestAssessment.result.dimensionCompleteness.biological },
                ].map((dim) => (
                  <div key={dim.label} className="muted-surface p-3 space-y-1">
                    <p className="text-[11px] font-semibold text-[var(--text-muted)]">{dim.label}</p>
                    <p className="font-heading text-lg font-extrabold">
                      {dim.score === null ? 'N/A' : `${dim.score}`}
                    </p>
                    <p className="text-[10px] text-[var(--text-muted)]">{dim.pct}% complete</p>
                  </div>
                ))}
              </div>

              {latestAssessment.result.primaryConcerns.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-[var(--border)]">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {t('dashboard.priorityConcerns')}
                  </p>
                  <ul className="space-y-1 text-sm text-[var(--text)]">
                    {latestAssessment.result.primaryConcerns.slice(0, 3).map((concern) => (
                      <li key={concern} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#C58C32] shrink-0" aria-hidden="true" />
                        <span>{concern}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex justify-end">
                <Link
                  to={`/soil-analysis/${latestAssessment.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
                >
                  {t('common.viewDetails')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </>
          ) : (
            <p className="text-sm text-[var(--text-muted)]">
              No soil assessments recorded yet. Start one with whatever data you have available.
            </p>
          )}
        </section>

        {/* Right Stack: Recent Diagnosis + Daily Insight */}
        <div className="lg:col-span-5 space-y-5">
          <section className="card-surface p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold font-heading">{t('dashboard.recentDiagnosis')}</h2>
              <DataSourceBadge source="rule_based" />
            </div>
            {latestDiagnosis ? (
              <>
                <p className="text-sm font-semibold">{latestDiagnosis.title}</p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {latestDiagnosis.summary}
                </p>
                <Link
                  to={`/diagnosis/${latestDiagnosis.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline pt-1"
                >
                  Open screening result <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </>
            ) : (
              <p className="text-xs text-[var(--text-muted)]">No plant diagnoses recorded yet.</p>
            )}
          </section>

          <section className="rounded-2xl bg-[#173E2C] text-[#FBFAF5] p-5 sm:p-6 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#C59A53]">
                {t('dashboard.educationalInsight')}
              </p>
              <BookOpen className="h-4 w-4 text-[#DCE6D5]" aria-hidden="true" />
            </div>
            <h3 className="text-base font-bold font-heading">
              {isId ? dailyInsight.title.id : dailyInsight.title.en}
            </h3>
            <p className="text-xs text-[#DCE6D5]/85 leading-relaxed">
              {isId ? dailyInsight.summary.id : dailyInsight.summary.en}
            </p>
            <Link
              to={`/learn/${dailyInsight.slug}`}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#C59A53] hover:underline"
            >
              Read article ({dailyInsight.readingMinutes} min) <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </div>

      {/* Bottom Row: Action Plan + Activity + Crop Highlights */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Action Plan */}
        <section className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-heading">{t('dashboard.activeActionPlan')}</h2>
            <Link to="/action-plans" className="text-xs font-semibold text-[var(--primary)] hover:underline">
              View all
            </Link>
          </div>
          {primaryPlan ? (
            <>
              <p className="text-sm font-semibold">{primaryPlan.title}</p>
              <div className="w-full h-2 rounded-full bg-[var(--surface-muted)] overflow-hidden">
                <div
                  className="h-full bg-[#4D7C4A] rounded-full transition-all"
                  style={{
                    width: `${
                      primaryPlan.tasks.length > 0
                        ? Math.round(
                            (primaryPlan.tasks.filter((task) => task.completed).length /
                              primaryPlan.tasks.length) *
                              100,
                          )
                        : 0
                    }%`,
                  }}
                />
              </div>
              <ul className="space-y-2 text-xs">
                {primaryPlan.tasks.slice(0, 4).map((task) => (
                  <li key={task.id} className="flex items-start gap-2">
                    <span
                      className={`mt-0.5 h-3.5 w-3.5 rounded border shrink-0 ${
                        task.completed
                          ? 'bg-[#4D7C4A] border-[#4D7C4A]'
                          : 'border-[var(--border)]'
                      }`}
                      aria-hidden="true"
                    />
                    <span className={task.completed ? 'line-through text-[var(--text-muted)]' : ''}>
                      {task.title}
                    </span>
                  </li>
                ))}
              </ul>
              <Link
                to={`/action-plans/${primaryPlan.id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline pt-1"
              >
                Open action plan <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">No active plan yet.</p>
          )}
        </section>

        {/* Recent Activity */}
        <section className="card-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold font-heading">{t('dashboard.recentActivity')}</h2>
            <Link to="/history" className="text-xs font-semibold text-[var(--primary)] hover:underline">
              Timeline
            </Link>
          </div>
          {sortedEvents.length > 0 ? (
            <ul className="space-y-3">
              {sortedEvents.map((ev) => (
                <li key={ev.id} className="border-l-2 border-[var(--sage)] pl-3 space-y-0.5">
                  <p className="text-xs font-semibold leading-snug">{ev.title}</p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {gardenName(ev.gardenId)} • {formatShortDate(ev.date, i18n.language)}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[var(--text-muted)]">No recent events recorded.</p>
          )}
        </section>

        {/* Crop Highlights & Missing Data Reminder */}
        <section className="card-surface p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold font-heading">{t('dashboard.cropSuggestions')}</h2>
              <Link to="/crops" className="text-xs font-semibold text-[var(--primary)] hover:underline">
                15 crops
              </Link>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CROP_PROFILES.slice(0, 6).map((c) => (
                <Link
                  key={c.id}
                  to={`/crops/${c.id}`}
                  className="rounded-full border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs font-medium hover:border-[var(--sage)] transition-colors"
                >
                  {isId ? c.localizedNames.id : c.localizedNames.en}
                </Link>
              ))}
            </div>
          </div>

          {latestAssessment && latestAssessment.result.missingParameters.length > 0 && (
            <div className="pt-3 border-t border-[var(--border)] space-y-1.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                {t('dashboard.missingDataReminders')}
              </p>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {latestAssessment.cropName} assessment is missing:{' '}
                <strong className="text-[var(--text)]">
                  {latestAssessment.result.missingParameters.slice(0, 4).join(', ')}
                </strong>
                {latestAssessment.result.missingParameters.length > 4
                  ? ` +${latestAssessment.result.missingParameters.length - 4} more`
                  : ''}
                .
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
