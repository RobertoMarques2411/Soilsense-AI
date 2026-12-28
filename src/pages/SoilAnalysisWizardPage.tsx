import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, ArrowRight, CheckCircle2, FlaskConical, Info } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { CROP_PROFILES } from '@/data/crops'
import { SOIL_PARAMETERS } from '@/data/references'
import {
  calculateSoilHealthScore,
  generateRecommendationsFromAssessment,
} from '@/domain/scoring/soilScoringEngine'
import type {
  DataSourceType,
  EnvironmentalContext,
  SoilAssessment,
  SoilMeasurement,
  SoilObservation,
} from '@/domain/models'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { PageHeader } from '@/components/shared/UiPrimitives'
import { cn, generateId, safeNumber } from '@/lib/utils'

const STEPS = [
  'Garden & Crop',
  'Chemical Soil',
  'Physical Soil',
  'Biological Soil',
  'Environment & Notes',
  'Review & Run',
]

export function SoilAnalysisWizardPage() {
  const { t, i18n } = useTranslation()
  const { gardens, addAssessment, preferences } = useApp()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const isId = i18n.language === 'id'

  const [step, setStep] = useState(0)
  const [gardenId, setGardenId] = useState(params.get('gardenId') ?? gardens[0]?.id ?? '')
  const [cropId, setCropId] = useState('tomato')
  const [purpose, setPurpose] = useState('General soil health check')

  // Numeric parameter inputs (blank string = unknown — NEVER defaulted to normal!)
  const [values, setValues] = useState<Record<string, string>>({})
  const [sources, setSources] = useState<Record<string, DataSourceType>>({})
  const [methods, setMethods] = useState<Record<string, string>>({})

  // Qualitative observations
  const [obs, setObs] = useState<Record<string, string>>({
    drainage: 'unknown',
    compaction: 'unknown',
    moisture_feel: 'unknown',
    root_condition: 'unknown',
    soil_structure: 'unknown',
    earthworms: 'unknown',
    compost_presence: 'unknown',
    decomposition: 'unknown',
  })

  const [env, setEnv] = useState<EnvironmentalContext>({
    sunlightExposure: 'unknown',
    wateringFrequency: 'unknown',
    recentWeather: 'unknown',
    compostUsed: 'unknown',
    fertilizerHistory: 'unknown',
    mulchPresent: 'unknown',
    containerDrainageHoles: 'not_applicable',
  })

  const [userNotes, setUserNotes] = useState('')

  const chemParams = SOIL_PARAMETERS.filter((p) => p.dimension === 'chemical')
  const physParams = SOIL_PARAMETERS.filter((p) => p.dimension === 'physical')
  const bioParams = SOIL_PARAMETERS.filter((p) => p.dimension === 'biological')

  const buildEntities = () => {
    const now = new Date().toISOString()
    const measurements: SoilMeasurement[] = []
    for (const def of SOIL_PARAMETERS) {
      const num = safeNumber(values[def.key] ?? '')
      if (num === null) continue
      const src = sources[def.key] ?? def.suggestedMethods[0] ?? 'manual_test'
      measurements.push({
        id: generateId('meas'),
        parameterKey: def.key,
        dimension: def.dimension,
        value: num,
        unit: def.unit,
        measurementMethod: methods[def.key]?.trim() || src.replace('_', ' '),
        dataSource: src,
        recordedDate: now,
        status: 'recorded',
        reliabilityNote: `Entered manually via ${src.replace('_', ' ')}.`,
        isDemo: false,
      })
    }

    const obsLabels: Record<string, string> = {
      drainage: 'Drainage speed',
      compaction: 'Soil firmness / compaction',
      moisture_feel: 'Soil moisture feel',
      root_condition: 'Root appearance',
      soil_structure: 'Soil structure',
      earthworms: 'Earthworm presence',
      compost_presence: 'Compost usage',
      decomposition: 'Organic decomposition',
    }

    const observations: SoilObservation[] = []
    for (const [key, selectedValue] of Object.entries(obs)) {
      if (!selectedValue || selectedValue === 'unknown') continue
      const dimension =
        key === 'earthworms' || key === 'compost_presence' || key === 'decomposition'
          ? 'biological'
          : 'physical'
      observations.push({
        id: generateId('obs'),
        observationKey: key,
        dimension,
        selectedValue,
        label: obsLabels[key] ?? key,
        description: `User reported: ${selectedValue.replace(/_/g, ' ')}.`,
        source: 'user_reported',
        date: now,
        reliabilityNote: 'Subjective qualitative observation — not a laboratory test.',
      })
    }

    return { measurements, observations, now }
  }

  const handleRun = async () => {
    if (!gardenId) {
      toast.error('Please select or create a garden first.')
      setStep(0)
      return
    }
    const { measurements, observations, now } = buildEntities()
    const crop = CROP_PROFILES.find((c) => c.id === cropId)
    const result = calculateSoilHealthScore(
      measurements,
      observations,
      crop?.id,
      preferences.scoringWeights,
    )
    const assessment: SoilAssessment = {
      id: generateId('assess'),
      version: 1,
      gardenId,
      cropId: crop?.id,
      cropName: crop ? (isId ? crop.localizedNames.id : crop.localizedNames.en) : 'General',
      purpose: purpose.trim() || 'General soil check',
      dataSourcesSelected: Array.from(
        new Set([...measurements.map((m) => m.dataSource), ...observations.map((o) => o.source)]),
      ),
      measurements,
      observations,
      environment: env,
      userNotes: userNotes.trim(),
      result,
      recommendations: generateRecommendationsFromAssessment({
        measurements,
        observations,
        environment: env,
        result,
        cropName: crop?.commonName ?? 'General',
      }),
      createdAt: now,
      updatedAt: now,
      isDemo: false,
    }
    await addAssessment(assessment)
    toast.success('Soil assessment saved locally.')
    navigate(`/soil-analysis/${assessment.id}`)
  }

  const preview = buildEntities()
  const previewCrop = CROP_PROFILES.find((c) => c.id === cropId)

  const renderParamFields = (defs: typeof SOIL_PARAMETERS) => (
    <div className="grid sm:grid-cols-2 gap-4">
      {defs.map((def) => (
        <div key={def.key} className="muted-surface p-4 space-y-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <label htmlFor={`param-${def.key}`} className="text-sm font-bold block">
                {isId ? def.labelId : def.labelEn} ({def.unit})
              </label>
              <p className="text-[11px] text-[var(--text-muted)] leading-snug mt-0.5">
                {isId ? def.descriptionId : def.descriptionEn}
              </p>
            </div>
            <DataSourceBadge
              source={(values[def.key] ?? '').trim() ? (sources[def.key] ?? def.suggestedMethods[0]) : 'not_available'}
              showTitle={false}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input
              id={`param-${def.key}`}
              type="number"
              step={def.step}
              min={def.validInputRange.min}
              max={def.validInputRange.max}
              value={values[def.key] ?? ''}
              onChange={(e) => setValues((prev) => ({ ...prev, [def.key]: e.target.value }))}
              placeholder="Skip if unknown"
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
            />
            <select
              aria-label={`Data source for ${def.labelEn}`}
              value={sources[def.key] ?? def.suggestedMethods[0]}
              onChange={(e) =>
                setSources((prev) => ({ ...prev, [def.key]: e.target.value as DataSourceType }))
              }
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs"
            >
              {def.suggestedMethods.map((m) => (
                <option key={m} value={m}>
                  {m.replace('_', ' ')}
                </option>
              ))}
              <option value="user_reported">user reported</option>
            </select>
          </div>
          <input
            type="text"
            value={methods[def.key] ?? ''}
            onChange={(e) => setMethods((prev) => ({ ...prev, [def.key]: e.target.value }))}
            placeholder="Optional method note (e.g., Mehlich-3, color strip)"
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs"
          />
        </div>
      ))}
    </div>
  )

  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader
        title="Integrated Soil Assessment Wizard"
        description="Enter only what you actually know. Unknown fields stay blank and are never replaced with assumed normal values."
        badges={<DataSourceBadge source="calculated" />}
      />

      {/* Stepper */}
      <ol className="flex flex-wrap gap-2" aria-label="Assessment steps">
        {STEPS.map((label, idx) => (
          <li key={label}>
            <button
              type="button"
              onClick={() => setStep(idx)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                step === idx
                  ? 'bg-[#173E2C] text-[#FBFAF5] border-[#173E2C]'
                  : idx < step
                    ? 'bg-[var(--surface-accent)] text-[#173E2C] dark:text-[#DCE6D5] border-[var(--sage)]'
                    : 'bg-[var(--surface)] text-[var(--text-muted)] border-[var(--border)]',
              )}
            >
              <span>{idx + 1}.</span>
              <span>{label}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="card-surface p-5 sm:p-7 space-y-6">
        {step === 0 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold font-heading">1. Select garden, target crop &amp; purpose</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="wiz-garden" className="block text-sm font-semibold mb-1.5">Garden *</label>
                <select
                  id="wiz-garden"
                  value={gardenId}
                  onChange={(e) => setGardenId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
                >
                  <option value="">Select a garden...</option>
                  {gardens.filter((g) => !g.archived).map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="wiz-crop" className="block text-sm font-semibold mb-1.5">Target Plant / Crop</label>
                <select
                  id="wiz-crop"
                  value={cropId}
                  onChange={(e) => setCropId(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
                >
                  {CROP_PROFILES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {isId ? c.localizedNames.id : c.localizedNames.en} (pH band {c.phRange.min}–{c.phRange.max})
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="wiz-purpose" className="block text-sm font-semibold mb-1.5">Purpose of Assessment</label>
                <input
                  id="wiz-purpose"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-[var(--surface-muted)] border border-[var(--border)] p-3.5 text-xs text-[var(--text-muted)]">
              <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--info)]" aria-hidden="true" />
              <span>
                You do not need lab data to continue. You can skip chemical numbers and rely on manual physical & biological observations — the result will clearly mark lower data completeness.
              </span>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold font-heading">2. Chemical Soil Intelligence (Optional)</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Enter lab, sensor, or home kit values if available. Leave fields blank if not tested.
            </p>
            {renderParamFields(chemParams)}
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold font-heading">3. Physical Soil Intelligence</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { key: 'moisture_feel', label: 'How does soil feel (5 cm deep)?', options: ['unknown', 'dry', 'moist', 'saturated'] },
                { key: 'drainage', label: 'How does water drain?', options: ['unknown', 'fast', 'normal', 'slow', 'standing_water'] },
                { key: 'compaction', label: 'Soil firmness', options: ['unknown', 'loose', 'moderately_firm', 'hard'] },
                { key: 'root_condition', label: 'Root appearance (if checked)', options: ['unknown', 'healthy', 'restricted', 'damaged'] },
                { key: 'soil_structure', label: 'Soil structure', options: ['unknown', 'crumbly', 'moderate', 'cloddy_crusty'] },
              ].map((field) => (
                <div key={field.key} className="muted-surface p-3.5 space-y-1.5">
                  <label htmlFor={`obs-${field.key}`} className="text-xs font-bold block">{field.label}</label>
                  <select
                    id={`obs-${field.key}`}
                    value={obs[field.key]}
                    onChange={(e) => setObs((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs"
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            {renderParamFields(physParams)}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-lg font-bold font-heading">4. Biological Soil Intelligence</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Note: Earthworm presence and compost history are helpful observations, not a complete microbial soil test.
            </p>
            <div className="grid sm:grid-cols-3 gap-3">
              {[
                { key: 'compost_presence', label: 'Compost usage', options: ['unknown', 'regular', 'occasional', 'none'] },
                { key: 'earthworms', label: 'Earthworm presence', options: ['unknown', 'several', 'few', 'none_seen'] },
                { key: 'decomposition', label: 'Organic decomposition', options: ['unknown', 'active', 'slow', 'not_observed'] },
              ].map((field) => (
                <div key={field.key} className="muted-surface p-3.5 space-y-1.5">
                  <label htmlFor={`obs-${field.key}`} className="text-xs font-bold block">{field.label}</label>
                  <select
                    id={`obs-${field.key}`}
                    value={obs[field.key]}
                    onChange={(e) => setObs((prev) => ({ ...prev, [field.key]: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs"
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            {renderParamFields(bioParams)}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold font-heading">5. Environment &amp; Management Context</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                { key: 'sunlightExposure', label: 'Sunlight exposure', options: ['unknown', 'full_sun', 'partial_shade', 'low_light'] },
                { key: 'wateringFrequency', label: 'Watering frequency', options: ['unknown', 'daily', 'every_2_3_days', 'weekly', 'irregular'] },
                { key: 'recentWeather', label: 'Recent weather', options: ['unknown', 'dry_hot', 'moderate', 'heavy_rain', 'humid'] },
                { key: 'compostUsed', label: 'Compost history', options: ['unknown', 'regular', 'occasional', 'none'] },
                { key: 'fertilizerHistory', label: 'Fertilizer history', options: ['unknown', 'organic_only', 'chemical_recent', 'mixed', 'none'] },
                { key: 'mulchPresent', label: 'Surface mulch present?', options: ['unknown', 'yes', 'no'] },
              ].map((item) => (
                <div key={item.key} className="muted-surface p-3.5 space-y-1.5">
                  <label htmlFor={`env-${item.key}`} className="text-xs font-bold block">{item.label}</label>
                  <select
                    id={`env-${item.key}`}
                    value={String(env[item.key as keyof EnvironmentalContext] ?? 'unknown')}
                    onChange={(e) => setEnv((prev) => ({ ...prev, [item.key]: e.target.value }))}
                    className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs"
                  >
                    {item.options.map((opt) => (
                      <option key={opt} value={opt}>{opt.replace(/_/g, ' ')}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            <div>
              <label htmlFor="wiz-notes" className="block text-sm font-semibold mb-1.5">Additional Observations / Notes</label>
              <textarea
                id="wiz-notes"
                rows={3}
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
                placeholder="Any noticeable plant differences across the yard, recent rain, or soil smell/color..."
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold font-heading">6. Review Data Completeness &amp; Run</h2>
            <div className="grid sm:grid-cols-3 gap-3">
              <div className="muted-surface p-4">
                <p className="text-xs text-[var(--text-muted)]">Target Crop</p>
                <p className="font-heading font-bold text-base mt-0.5">{previewCrop?.commonName ?? 'General'}</p>
              </div>
              <div className="muted-surface p-4">
                <p className="text-xs text-[var(--text-muted)]">Numeric Measurements Entered</p>
                <p className="font-heading font-bold text-base mt-0.5">{preview.measurements.length}</p>
              </div>
              <div className="muted-surface p-4">
                <p className="text-xs text-[var(--text-muted)]">Observations Selected</p>
                <p className="font-heading font-bold text-base mt-0.5">{preview.observations.length}</p>
              </div>
            </div>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Blank fields remain recorded as unknown/not available and will be excluded from the Soil Health Score calculation. You can review the full methodology on the result page and in the Data Transparency Center.
            </p>
            <button
              type="button"
              onClick={() => void handleRun()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-6 py-3 text-sm font-bold hover:bg-[#102E21] cursor-pointer"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              Run Assessment &amp; Save Result
            </button>
          </div>
        )}

        {/* Step Navigation */}
        <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
          <button
            type="button"
            disabled={step === 0}
            onClick={() => setStep((s) => Math.max(0, s - 1))}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold disabled:opacity-40 hover:bg-[var(--surface-muted)] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Previous
          </button>
          {step < STEPS.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-sm font-bold hover:bg-[#102E21] cursor-pointer"
            >
              Next
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => void handleRun()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#4D7C4A] text-white px-4 py-2 text-sm font-bold hover:opacity-95 cursor-pointer"
            >
              <CheckCircle2 className="h-4 w-4" />
              Finish &amp; Save
            </button>
          )}
        </div>
      </div>
    </div>
  )
}