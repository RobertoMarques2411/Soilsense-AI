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
    {
      dimension: t('soilChemical'),
      score: result.chemicalScore ?? 0,
      hasData: result.chemicalScore !== null,
    },
    {
      dimension: t('soilPhysical'),
      score: result.physicalScore ?? 0,
      hasData: result.physicalScore !== null,
    },
    {
      dimension: t('soilBiological'),
      score: result.biologicalScore ?? 0,
      hasData: result.biologicalScore !== null,
    },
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
      title: `${garden?.name ?? t('garden.unknown')} — Action Plan (${assessment.cropName})`,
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
    </div>
  )
}