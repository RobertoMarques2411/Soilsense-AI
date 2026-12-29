import { useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Camera, Info, Sparkles, Stethoscope } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { DEMO_SCENARIOS } from '@/data/demo'
import { runDiagnosisEngine, SYMPTOMS_LIBRARY } from '@/domain/diagnosis/diagnosisEngine'
import type { DiagnosisInput } from '@/domain/models'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { PageHeader } from '@/components/shared/UiPrimitives'
import { cn, safeNumber } from '@/lib/utils'

const EMPTY_INPUT = (gardenId: string): DiagnosisInput => ({
  gardenId,
  plantName: 'Tomato',
  growthStage: 'vegetative',
  plantAgeWeeks: null,
  plantingMethod: 'in_ground',
  growingMedium: '',
  symptoms: [],
  leafColor: 'unknown',
  leafShape: 'unknown',
  wilting: 'unknown',
  stuntedGrowth: 'unknown',
  rootCondition: 'not_checked',
  floweringFruitingIssue: 'unknown',
  soilMoisture: 'unknown',
  drainage: 'unknown',
  compaction: 'unknown',
  wateringFrequency: 'unknown',
  sunlightExposure: 'unknown',
  fertilizerHistory: 'unknown',
  pestObservations: '',
  diseaseObservations: '',
  weatherConditions: 'unknown',
  existingPh: null,
  existingEc: null,
  photoNote: '',
  photoAttachedName: undefined,
  notes: '',
})

export function DiagnosisNewPage() {
  const { t, i18n } = useTranslation()
  const { gardens, addDiagnosis } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const isId = i18n.language === 'id'

  const [input, setInput] = useState<DiagnosisInput>(() =>
    EMPTY_INPUT(params.get('gardenId') ?? gardens[0]?.id ?? ''),
  )
  const [phRaw, setPhRaw] = useState('')
  const [ecRaw, setEcRaw] = useState('')
  const [ageRaw, setAgeRaw] = useState('')
  const [loadedScenarioLabel, setLoadedScenarioLabel] = useState<string | undefined>()

  const toggleSymptom = (key: string) => {
    setInput((prev) => ({
      ...prev,
      symptoms: prev.symptoms.includes(key)
        ? prev.symptoms.filter((s) => s !== key)
        : [...prev.symptoms, key],
    }))
  }

  const handleLoadScenario = (scenarioId: string) => {
    const scen = DEMO_SCENARIOS.find((s) => s.id === scenarioId)
    if (!scen) return
    setInput({ ...scen.input })
    setPhRaw(scen.input.existingPh?.toString() ?? '')
    setEcRaw(scen.input.existingEc?.toString() ?? '')
    setAgeRaw(scen.input.plantAgeWeeks?.toString() ?? '')
    setLoadedScenarioLabel(isId ? scen.title.id : scen.title.en)
    toast.info(`${isId ? scen.title.id : scen.title.en}`)
  }

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setInput((prev) => ({ ...prev, photoAttachedName: file.name }))
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!input.plantName.trim()) {
      toast.error(t('common.validate.plantNameRequired'))
      return
    }
    const finalInput: DiagnosisInput = {
      ...input,
      existingPh: safeNumber(phRaw),
      existingEc: safeNumber(ecRaw),
      plantAgeWeeks: safeNumber(ageRaw),
    }
    const result = runDiagnosisEngine(finalInput, {
      isDemo: Boolean(loadedScenarioLabel),
      scenarioLabel: loadedScenarioLabel,
    })
    await addDiagnosis(result)
    toast.success(t('diagnosis.screeningComplete'))
    navigate(`/diagnosis/${result.id}`)
  }

  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title={t('diagnosis.wizardTitle')}
        description={t('diagnosis.wizardDescription')}
        badges={
          <>
            <DataSourceBadge source="rule_based" />
            <DataSourceBadge source="demo_data" />
          </>
        }
      />

      {/* 10 Demo Scenarios */}
      <section className="card-surface p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-sm font-bold">
            <Sparkles className="h-4 w-4 text-[#C59A53]" aria-hidden="true" />
            {t('diagnosis.tryDemoScenario')}
          </div>
          <DataSourceBadge source="demo_data" />
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-2">
          {DEMO_SCENARIOS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => handleLoadScenario(s.id)}
              className="text-left rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-medium hover:border-[var(--sage)] transition-colors cursor-pointer"
            >
              {isId ? s.title.id : s.title.en}
            </button>
          ))}
        </div>
      </section>

      <form onSubmit={handleSubmit} className="card-surface p-5 sm:p-7 space-y-6">
        {/* Plant Basics */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label htmlFor="diag-garden" className="block text-xs font-bold mb-1">{t('diagnosis.garden')}</label>
            <select
              id="diag-garden"
              value={input.gardenId}
              onChange={(e) => setInput((p) => ({ ...p, gardenId: e.target.value }))}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            >
              {gardens.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="diag-plant" className="block text-xs font-bold mb-1">{t('diagnosis.plantName')} *</label>
            <input
              id="diag-plant"
              value={input.plantName}
              onChange={(e) => setInput((p) => ({ ...p, plantName: e.target.value }))}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="diag-stage" className="block text-xs font-bold mb-1">{t('diagnosis.growthStage')}</label>
            <select
              id="diag-stage"
              value={input.growthStage}
              onChange={(e) => setInput((p) => ({ ...p, growthStage: e.target.value as DiagnosisInput['growthStage'] }))}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            >
              {['unknown', 'seedling', 'vegetative', 'flowering', 'fruiting', 'mature'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="diag-age" className="block text-xs font-bold mb-1">{t('diagnosis.plantAge')} (weeks)</label>
            <input
              id="diag-age"
              type="number"
              min={0}
              value={ageRaw}
              onChange={(e) => setAgeRaw(e.target.value)}
              placeholder="Optional"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Symptoms Library (19 items) */}
        <div className="space-y-2.5">
          <h2 className="text-sm font-bold">{t('diagnosis.visibleSymptoms')}</h2>
          <div className="flex flex-wrap gap-2">
            {SYMPTOMS_LIBRARY.map((sym) => {
              const active = input.symptoms.includes(sym.key)
              return (
                <button
                  key={sym.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSymptom(sym.key)}
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    active
                      ? 'bg-[#173E2C] text-[#FBFAF5] border-[#173E2C]'
                      : 'bg-[var(--surface-muted)] text-[var(--text)] border-[var(--border)] hover:border-[var(--sage)]',
                  )}
                >
                  {isId ? sym.labelId : sym.labelEn}
                </button>
              )
            })}
          </div>
        </div>

        {/* Root Zone & Observations */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {[
            { key: 'leafColor', label: t('diagnosis.leafColorPattern'), options: ['unknown', 'normal_green', 'yellow_lower', 'yellow_overall', 'pale', 'purple_tinge', 'brown_edges'] },
            { key: 'leafShape', label: t('diagnosis.leafShape'), options: ['unknown', 'normal', 'curled', 'small', 'deformed', 'spots_lesions'] },
            { key: 'wilting', label: t('diagnosis.wiltingPattern'), options: ['none', 'midday_recovery', 'persistent_dry', 'persistent_wet'] },
            { key: 'stuntedGrowth', label: t('diagnosis.stuntedGrowth'), options: ['unknown', 'no', 'yes'] },
            { key: 'rootCondition', label: t('diagnosis.rootCondition'), options: ['not_checked', 'healthy_white', 'restricted_shallow', 'dark_mushy'] },
            { key: 'floweringFruitingIssue', label: t('diagnosis.floweringFruiting'), options: ['none', 'poor_flowering', 'poor_fruiting', 'flower_drop'] },
            { key: 'soilMoisture', label: t('diagnosis.soilMoisture'), options: ['unknown', 'dry', 'moist', 'saturated'] },
            { key: 'drainage', label: t('diagnosis.drainageSpeed'), options: ['unknown', 'fast', 'normal', 'slow', 'standing_water'] },
            { key: 'compaction', label: t('diagnosis.soilFirmness'), options: ['unknown', 'loose', 'moderately_firm', 'hard_compacted'] },
            { key: 'wateringFrequency', label: t('diagnosis.wateringFrequency'), options: ['unknown', 'multiple_daily', 'daily', 'every_2_3_days', 'weekly', 'rare'] },
            { key: 'sunlightExposure', label: t('diagnosis.sunlightExposure'), options: ['unknown', 'full_sun', 'partial_shade', 'low_light'] },
            { key: 'fertilizerHistory', label: t('diagnosis.fertilizerHistory'), options: ['unknown', 'none', 'organic', 'chemical_recent', 'heavy_chemical'] },
            { key: 'weatherConditions', label: t('diagnosis.recentWeather'), options: ['unknown', 'normal', 'heavy_rain', 'dry_hot', 'cool_cloudy'] },
          ].map((f) => (
            <div key={f.key} className="muted-surface p-3 space-y-1">
              <label htmlFor={`df-${f.key}`} className="text-xs font-bold block">{f.label}</label>
              <select
                id={`df-${f.key}`}
                value={String(input[f.key as keyof DiagnosisInput] ?? 'unknown')}
                onChange={(e) => setInput((p) => ({ ...p, [f.key]: e.target.value }))}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs"
              >
                {f.options.map((opt) => (
                  <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>
                ))}
              </select>
            </div>
          ))}
        </div>

        {/* Optional Test Values */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="diag-ph" className="block text-xs font-bold mb-1">{t('diagnosis.soilPh')} (Optional)</label>
            <input
              id="diag-ph"
              type="number"
              step="0.1"
              min="3"
              max="10"
              value={phRaw}
              onChange={(e) => setPhRaw(e.target.value)}
              placeholder="Leave blank if untested"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="diag-ec" className="block text-xs font-bold mb-1">{t('diagnosis.ec')} (Optional)</label>
            <input
              id="diag-ec"
              type="number"
              step="0.1"
              min="0"
              max="20"
              value={ecRaw}
              onChange={(e) => setEcRaw(e.target.value)}
              placeholder="Leave blank if untested"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Pests / Disease / Notes */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="diag-pests" className="block text-xs font-bold mb-1">{t('diagnosis.pestObservations')} (Optional)</label>
            <input
              id="diag-pests"
              value={input.pestObservations}
              onChange={(e) => setInput((p) => ({ ...p, pestObservations: e.target.value }))}
              placeholder="e.g., tiny green insects under leaves"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label htmlFor="diag-disease" className="block text-xs font-bold mb-1">{t('diagnosis.diseaseObservations')} (Optional)</label>
            <input
              id="diag-disease"
              value={input.diseaseObservations}
              onChange={(e) => setInput((p) => ({ ...p, diseaseObservations: e.target.value }))}
              placeholder="e.g., brown rings on older leaves"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
          </div>
        </div>

        {/* Honest Visual Photo Documentation */}
        <div className="muted-surface p-4 space-y-2">
          <div className="flex items-center gap-2 text-xs font-bold">
            <Camera className="h-4 w-4 text-[var(--sage)]" aria-hidden="true" />
            {t('diagnosis.photoNote')}
          </div>
          <input type="file" accept="image/*" onChange={handlePhotoChange} className="text-xs block" />
          {input.photoAttachedName && (
            <p className="text-xs font-medium text-[var(--primary)]">{t('diagnosis.attachedFile')}: {input.photoAttachedName}</p>
          )}
          <div className="flex items-start gap-2 text-[11px] text-[var(--text-muted)]">
            <Info className="h-3.5 w-3.5 shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              {t('diagnosis.photoDisclaimer')}
            </span>
          </div>
        </div>

        <div>
          <label htmlFor="diag-notes" className="block text-xs font-bold mb-1">{t('diagnosis.additionalNotes')}</label>
          <textarea
            id="diag-notes"
            rows={2}
            value={input.notes}
            onChange={(e) => setInput((p) => ({ ...p, notes: e.target.value }))}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
          />
        </div>

        <button
          type="submit"
          className="inline-flex items-center gap-2 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-6 py-3 text-sm font-bold hover:bg-[#102E21] cursor-pointer"
        >
          <Stethoscope className="h-4 w-4" aria-hidden="true" />
          {t('diagnosis.runScreening')}
        </button>
      </form>
    </div>
  )
}