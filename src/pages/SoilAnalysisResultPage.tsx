import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { ArrowLeft, CheckSquare, Download, FileJson, Printer, AlertTriangle } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, ScoreRing, StatusChip } from '@/components/shared/UiPrimitives'
import { exportAssessmentCsv, exportAssessmentJson } from '@/services/export/exportService'
import { formatDateTime, generateId } from '@/lib/utils'

export function SoilAnalysisResultPage() {
  const { t, i18n } = useTranslation()
  const { analysisId } = useParams<{ analysisId: string }>()
  const { assessments, gardens, upsertActionPlan } = useApp()
  const navigate = useNavigate()

  const assessment = assessments.find((a) => a.id === analysisId)

  if (!assessment) {
    return (
      <EmptyState
        icon={<AlertTriangle className="h-6 w-6" />}
        title={t('assessment.notFound')}
        description={t('assessment.notFoundDesc')}
        action={
          <Link to="/soil-analysis" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">
            {t('nav.soilAnalysis')}
          </Link>
        }
      />
    )
  }

  const garden = gardens.find((g) => g.id === assessment.gardenId)
  const { result } = assessment

  const radarData = [
    { dimension: 'Chemical', score: result.chemicalScore ?? 0 },
    { dimension: 'Physical', score: result.physicalScore ?? 0 },
    { dimension: 'Biological', score: result.biologicalScore ?? 0 },
  ]

  const handleCreateActionPlan = async () => {
    const now = new Date().toISOString()
    const planId = generateId('plan')
    await upsertActionPlan({
      id: planId,
      version: 1,
      gardenId: assessment.gardenId,
      sourceType: 'assessment',
      sourceId: assessment.id,
      title: `${garden?.name ?? 'Garden'} — Action Plan (${assessment.cropName})`,
      summary: `${t('assessment.generatedFrom')} ${formatDateTime(assessment.createdAt, i18n.language)}.`,
      tasks: assessment.recommendations.map((r) => ({
        id: generateId('task'),
        title: r.title,
        description: r.whyRecommended,
        category: r.category,
        priority: r.priority,
        horizon: r.priority === 'high' ? 'immediate' : r.priority === 'medium' ? 'short_term' : 'long_term',
        completed: false,
      })),
      createdAt: now,
      updatedAt: now,
      isDemo: assessment.isDemo,
    })
    toast.success(t('assessment.planCreated'))
    navigate(`/action-plans/${planId}`)
  }

  return (
    <div className="space-y-6">
      <Link
        to="/soil-analysis"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)] no-print"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> {t('nav.soilAnalysis')}
      </Link>

      <PageHeader
        title={`${garden?.name ?? 'Garden'} — ${assessment.cropName}`}
        description={`${assessment.purpose} • ${formatDateTime(assessment.createdAt, i18n.language)}`}
        badges={
          <>
            {assessment.isDemo && <DataSourceBadge source="demo_data" />}
            {assessment.dataSourcesSelected.map((src) => (
              <DataSourceBadge key={src} source={src} />
            ))}
            <StatusChip tone={result.overallScore !== null && result.overallScore >= 75 ? 'success' : result.overallScore !== null && result.overallScore >= 60 ? 'warning' : 'neutral'}>
              {t(`categories.${result.category}`)}
            </StatusChip>
          </>
        }
        actions={
          <>
            <button
              type="button"
              onClick={() => void handleCreateActionPlan()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-white px-4 py-2 text-xs font-bold cursor-pointer hover:opacity-90"
            >
              <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
              {t('assessment.createActionPlan')}
            </button>
            <button
              type="button"
              onClick={() => exportAssessmentJson(assessment)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              <FileJson className="h-3.5 w-3.5" aria-hidden="true" /> {t('common.exportJson')}
            </button>
            <button
              type="button"
              onClick={() => exportAssessmentCsv(assessment)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" /> {t('common.exportCsv')}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold cursor-pointer"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" /> {t('common.print')}
            </button>
          </>
        }
      />

      {/* Score & Radar */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section className="card-surface p-6 flex flex-col sm:flex-row items-center gap-6">
          <ScoreRing score={result.overallScore} label={t('assessment.overallScore')} />
          <div className="space-y-2 text-center sm:text-left">
            <h2 className="font-heading font-bold text-lg">{t('assessment.overallScore')}</h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">{result.explanation}</p>
            <p className="text-xs font-semibold text-[var(--text-muted)]">
              {t('assessment.completeness')}: {result.dataCompleteness}% • {t('assessment.reliability')}: {result.reliabilityLevel}
            </p>
          </div>
        </section>

        <section className="card-surface p-6 space-y-2">
          <h2 className="font-heading font-bold text-base">{t('assessment.dimensionScores')}</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="dimension" />
                <PolarRadiusAxis domain={[0, 100]} />
                <Radar dataKey="score" stroke="#173E2C" fill="#4D7C4A" fillOpacity={0.35} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Recommendations */}
      <section className="space-y-3">
        <h2 className="font-heading font-bold text-lg">{t('assessment.recommendations')}</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {assessment.recommendations.map((rec) => (
            <article key={rec.id} className="card-surface p-5 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-heading font-bold text-sm">{rec.title}</h3>
                <StatusChip tone={rec.priority === 'high' ? 'error' : rec.priority === 'medium' ? 'warning' : 'info'}>
                  {rec.priority}
                </StatusChip>
              </div>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">{rec.whyRecommended}</p>
              <p className="text-[11px] text-[var(--text-muted)]">{rec.safetyNote}</p>
            </article>
          ))}
        </div>
      </section>

      <div className="rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] px-4 py-3 text-xs text-[var(--text-muted)]">
        {t('assessment.disclaimer')}
      </div>
    </div>
  )
}
