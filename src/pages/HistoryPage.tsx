import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { AlertTriangle, GitCompare } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { PageHeader } from '@/components/shared/UiPrimitives'
import { formatShortDate } from '@/lib/utils'

export function HistoryPage() {
  const { t, i18n } = useTranslation()
  const { assessments, gardens, events } = useApp()

  const sortedAssessments = useMemo(
    () => [...assessments].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [assessments],
  )
  const [leftId, setLeftId] = useState(sortedAssessments[0]?.id ?? '')
  const [rightId, setRightId] = useState(sortedAssessments[1]?.id ?? sortedAssessments[0]?.id ?? '')

  const gardenName = (id: string) => gardens.find((g) => g.id === id)?.name ?? 'Garden'

  const chartData = sortedAssessments.map((a) => ({
    label: `${formatShortDate(a.createdAt, i18n.language)}`,
    garden: gardenName(a.gardenId),
    score: a.result.overallScore,
    completeness: a.result.dataCompleteness,
    ph: a.measurements.find((m) => m.parameterKey === 'ph')?.value ?? null,
    moisture: a.measurements.find((m) => m.parameterKey === 'moisture')?.value ?? null,
  }))

  const left = assessments.find((a) => a.id === leftId)
  const right = assessments.find((a) => a.id === rightId)

  const leftPh = left?.measurements.find((m) => m.parameterKey === 'ph')
  const rightPh = right?.measurements.find((m) => m.parameterKey === 'ph')
  const methodMismatch = Boolean(leftPh && rightPh && leftPh.dataSource !== rightPh.dataSource)

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.history')}
        description="Review recorded assessments as discrete snapshots — avoiding misleading continuous trend lines across irregular dates or mixed measurement methods."
        badges={<DataSourceBadge source="demo_data" />}
      />

      {/* Bar chart (discrete comparisons, not fake continuous line) */}
      <div className="grid lg:grid-cols-2 gap-5">
        <section className="card-surface p-5 space-y-2">
          <h2 className="font-heading font-bold text-base">Indicator Score vs. Completeness</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Bars show discrete assessment snapshots — always read score alongside completeness %.
          </p>
          <div className="h-64 w-full" role="img" aria-label="Bar chart comparing soil health indicator scores and data completeness across saved assessments">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="score" name="Indicator Score" fill="#173E2C" radius={[6, 6, 0, 0]} />
                <Bar dataKey="completeness" name="Completeness %" fill="#C59A53" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-surface p-5 space-y-2">
          <h2 className="font-heading font-bold text-base">Recorded Moisture (%) Snapshots</h2>
          <p className="text-xs text-[var(--text-muted)]">
            Missing measurements are omitted rather than plotted as zero.
          </p>
          <div className="h-64 w-full" role="img" aria-label="Bar chart of recorded soil moisture percentages">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="moisture" name="Moisture %" fill="#527D82" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Compare Two Assessments */}
      {sortedAssessments.length >= 2 && (
        <section className="card-surface p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-heading font-bold text-lg inline-flex items-center gap-2">
              <GitCompare className="h-5 w-5 text-[var(--sage)]" /> Compare Two Assessments
            </h2>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="First assessment to compare"
                value={leftId}
                onChange={(e) => setLeftId(e.target.value)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
              >
                {sortedAssessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {gardenName(a.gardenId)} ({formatShortDate(a.createdAt, i18n.language)})
                  </option>
                ))}
              </select>
              <select
                aria-label="Second assessment to compare"
                value={rightId}
                onChange={(e) => setRightId(e.target.value)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs"
              >
                {sortedAssessments.map((a) => (
                  <option key={a.id} value={a.id}>
                    {gardenName(a.gardenId)} ({formatShortDate(a.createdAt, i18n.language)})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {methodMismatch && (
            <div className="flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:bg-amber-950/40 dark:text-amber-200 dark:border-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                <strong>Measurement method warning:</strong> These two assessments used different pH measurement sources ({leftPh?.dataSource.replace('_', ' ')} vs. {rightPh?.dataSource.replace('_', ' ')}). Direct numeric comparison should be interpreted cautiously.
              </span>
            </div>
          )}

          {left && right && (
            <div className="overflow-x-auto">
              <table className="w-full text-xs sm:text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                    <th className="py-2 pr-4">Metric</th>
                    <th className="py-2 pr-4">{gardenName(left.gardenId)} ({formatShortDate(left.createdAt, i18n.language)})</th>
                    <th className="py-2">{gardenName(right.gardenId)} ({formatShortDate(right.createdAt, i18n.language)})</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border)]">
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Indicator Score</td>
                    <td className="py-2.5 pr-4">{left.result.overallScore ?? 'Insufficient Data'}</td>
                    <td className="py-2.5">{right.result.overallScore ?? 'Insufficient Data'}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Completeness</td>
                    <td className="py-2.5 pr-4">{left.result.dataCompleteness}%</td>
                    <td className="py-2.5">{right.result.dataCompleteness}%</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">pH (Method)</td>
                    <td className="py-2.5 pr-4">{leftPh ? `${leftPh.value} (${leftPh.dataSource.replace('_', ' ')})` : 'Not Available'}</td>
                    <td className="py-2.5">{rightPh ? `${rightPh.value} (${rightPh.dataSource.replace('_', ' ')})` : 'Not Available'}</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 pr-4 font-semibold">Chemical / Physical / Biological</td>
                    <td className="py-2.5 pr-4">
                      {left.result.chemicalScore ?? 'N/A'} / {left.result.physicalScore ?? 'N/A'} / {left.result.biologicalScore ?? 'N/A'}
                    </td>
                    <td className="py-2.5">
                      {right.result.chemicalScore ?? 'N/A'} / {right.result.physicalScore ?? 'N/A'} / {right.result.biologicalScore ?? 'N/A'}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Full Timeline */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="font-heading font-bold text-lg">Activity Timeline</h2>
        <ul className="space-y-4">
          {[...events].sort((a, b) => b.date.localeCompare(a.date)).map((ev) => (
            <li key={ev.id} className="border-l-2 border-[var(--sage)] pl-4 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm font-bold">{ev.title}</p>
                <DataSourceBadge source={ev.dataSource} />
              </div>
              <p className="text-xs text-[var(--text-muted)]">{ev.description}</p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {gardenName(ev.gardenId)} • {formatShortDate(ev.date, i18n.language)}
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
