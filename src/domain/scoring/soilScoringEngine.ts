import type { SoilAssessment, SoilHealthResult, SoilMeasurement, SoilObservation, Recommendation, SoilHealthCategory } from '@/domain/models'
import { SOIL_PARAMETERS } from '@/data/references'
import { CROP_PROFILES } from '@/data/crops'
import { clamp, generateId } from '@/lib/utils'

export interface ScoringWeights {
  chemical: number
  physical: number
  biological: number
}

export const DEFAULT_SCORING_WEIGHTS: ScoringWeights = {
  chemical: 0.4,
  physical: 0.35,
  biological: 0.25,
}

export const SCORE_CATEGORIES: Array<{
  min: number
  max: number
  category: SoilHealthCategory
  labelEn: string
  labelId: string
}> = [
  { min: 90, max: 100, category: 'excellent', labelEn: 'Excellent (Illustrative)', labelId: 'Sangat Baik (Ilustratif)' },
  { min: 75, max: 89, category: 'good', labelEn: 'Good (Illustrative)', labelId: 'Baik (Ilustratif)' },
  { min: 60, max: 74, category: 'moderate', labelEn: 'Moderate (Illustrative)', labelId: 'Sedang (Ilustratif)' },
  { min: 40, max: 59, category: 'poor', labelEn: 'Poor (Illustrative)', labelId: 'Kurang (Ilustratif)' },
  { min: 0, max: 39, category: 'critical', labelEn: 'Critical (Illustrative)', labelId: 'Kritis (Ilustratif)' },
]

/**
 * Normalizes a numeric measurement against a target [min, max] band.
 * Values inside [min, max] score 90–100 (centered slightly higher);
 * values outside taper smoothly down to 0 so extreme outliers are visible.
 * Note: This is an illustrative prototype scoring formula, not a universal agronomic standard.
 */
export function normalizeToBand(value: number, min: number, max: number): number {
  if (value >= min && value <= max) {
    const center = (min + max) / 2
    const halfSpan = Math.max((max - min) / 2, 0.0001)
    const dist = Math.abs(value - center) / halfSpan
    return Math.round(100 - dist * 10)
  }
  const span = Math.max(max - min, 1)
  if (value < min) {
    const deficit = min - value
    return Math.round(clamp(90 - (deficit / span) * 75, 0, 89))
  }
  const excess = value - max
  return Math.round(clamp(90 - (excess / span) * 75, 0, 89))
}

function scoreObservation(obs: SoilObservation): number | null {
  switch (obs.observationKey) {
    case 'drainage':
      if (obs.selectedValue === 'normal') return 90
      if (obs.selectedValue === 'fast') return 70
      if (obs.selectedValue === 'slow') return 42
      if (obs.selectedValue === 'standing_water') return 20
      return null
    case 'compaction':
      if (obs.selectedValue === 'loose') return 92
      if (obs.selectedValue === 'moderately_firm') return 70
      if (obs.selectedValue === 'hard') return 30
      return null
    case 'moisture_feel':
      if (obs.selectedValue === 'moist') return 90
      if (obs.selectedValue === 'dry') return 45
      if (obs.selectedValue === 'saturated') return 30
      return null
    case 'root_condition':
      if (obs.selectedValue === 'healthy') return 92
      if (obs.selectedValue === 'restricted') return 42
      if (obs.selectedValue === 'damaged') return 25
      return null
    case 'soil_structure':
      if (obs.selectedValue === 'crumbly') return 92
      if (obs.selectedValue === 'moderate') return 72
      if (obs.selectedValue === 'cloddy_crusty') return 40
      return null
    case 'earthworms':
      if (obs.selectedValue === 'several') return 85
      if (obs.selectedValue === 'few') return 65
      if (obs.selectedValue === 'none_seen') return 45
      return null
    case 'compost_presence':
      if (obs.selectedValue === 'regular') return 86
      if (obs.selectedValue === 'occasional') return 66
      if (obs.selectedValue === 'none') return 38
      return null
    case 'decomposition':
      if (obs.selectedValue === 'active') return 84
      if (obs.selectedValue === 'slow') return 50
      if (obs.selectedValue === 'not_observed') return null
      return null
    default:
      return null
  }
}

export function calculateDataCompleteness(
  measurements: SoilMeasurement[],
  observations: SoilObservation[],
): {
  overall: number
  chemical: number
  physical: number
  biological: number
  missingParameters: string[]
  missingObservations: string[]
} {
  const chemDefs = SOIL_PARAMETERS.filter((p) => p.dimension === 'chemical')
  const physDefs = SOIL_PARAMETERS.filter((p) => p.dimension === 'physical')
  const bioDefs = SOIL_PARAMETERS.filter((p) => p.dimension === 'biological')

  const coreChemKeys = ['ph', 'nitrogen', 'phosphorus', 'potassium', 'ec']
  const corePhysKeys = ['moisture', 'temperature', 'soil_depth']
  const coreBioKeys = ['organic_matter']

  const recordedKeys = new Set(
    measurements
      .filter((m) => m.value !== null && m.status === 'recorded')
      .map((m) => m.parameterKey),
  )

  const physObsKeys = ['drainage', 'compaction', 'moisture_feel', 'root_condition']
  const bioObsKeys = ['earthworms', 'compost_presence']

  const recordedObsKeys = new Set(
    observations
      .filter((o) => o.selectedValue && o.selectedValue !== 'unknown' && o.selectedValue !== 'not_checked')
      .map((o) => o.observationKey),
  )

  const chemHits = coreChemKeys.filter((k) => recordedKeys.has(k)).length
  const physHits =
    corePhysKeys.filter((k) => recordedKeys.has(k)).length +
    physObsKeys.filter((k) => recordedObsKeys.has(k)).length
  const bioHits =
    coreBioKeys.filter((k) => recordedKeys.has(k)).length +
    bioObsKeys.filter((k) => recordedObsKeys.has(k)).length

  const chemical = Math.round((chemHits / coreChemKeys.length) * 100)
  const physical = Math.round((physHits / (corePhysKeys.length + physObsKeys.length)) * 100)
  const biological = Math.round((bioHits / (coreBioKeys.length + bioObsKeys.length)) * 100)

  const totalCore = coreChemKeys.length + corePhysKeys.length + physObsKeys.length + coreBioKeys.length + bioObsKeys.length
  const totalHits = chemHits + physHits + bioHits
  const overall = Math.round((totalHits / totalCore) * 100)

  const missingParameters = [...chemDefs, ...physDefs, ...bioDefs]
    .filter((p) => !recordedKeys.has(p.key))
    .map((p) => p.key)

  const missingObservations = [...physObsKeys, ...bioObsKeys].filter(
    (k) => !recordedObsKeys.has(k),
  )

  return { overall, chemical, physical, biological, missingParameters, missingObservations }
}

export function calculateSoilHealthScore(
  measurements: SoilMeasurement[],
  observations: SoilObservation[],
  cropId?: string,
  weightsInput?: Partial<ScoringWeights>,
): SoilHealthResult {
  const weights: ScoringWeights = {
    chemical: weightsInput?.chemical ?? DEFAULT_SCORING_WEIGHTS.chemical,
    physical: weightsInput?.physical ?? DEFAULT_SCORING_WEIGHTS.physical,
    biological: weightsInput?.biological ?? DEFAULT_SCORING_WEIGHTS.biological,
  }

  const crop = cropId ? CROP_PROFILES.find((c) => c.id === cropId) : undefined
  const completeness = calculateDataCompleteness(measurements, observations)

  const contributions: SoilHealthResult['contributions'] = []
  const chemScores: number[] = []
  const physScores: number[] = []
  const bioScores: number[] = []
  const primaryConcerns: string[] = []

  for (const def of SOIL_PARAMETERS) {
    const measurement = measurements.find(
      (m) => m.parameterKey === def.key && m.status === 'recorded' && m.value !== null,
    )
    if (!measurement || measurement.value === null) {
      continue
    }

    let min = def.defaultIllustrativeRange.min
    let max = def.defaultIllustrativeRange.max
    let cropSpecific = false
    if (def.key === 'ph' && crop) {
      min = crop.phRange.min
      max = crop.phRange.max
      cropSpecific = true
    }

    const score = normalizeToBand(measurement.value, min, max)
    const status =
      measurement.value < min ? 'low' : measurement.value > max ? 'high' : 'in_range'

    if (status === 'low') {
      primaryConcerns.push(`${def.labelEn} (${measurement.value} ${def.unit}) is below the illustrative range (${min}–${max} ${def.unit}).`)
    } else if (status === 'high') {
      primaryConcerns.push(`${def.labelEn} (${measurement.value} ${def.unit}) is above the illustrative range (${min}–${max} ${def.unit}).`)
    }

    contributions.push({
      parameterKey: def.key,
      dimension: def.dimension,
      label: def.labelEn,
      value: measurement.value,
      unit: def.unit,
      normalizedScore: score,
      targetRangeLabel: `${min}–${max} ${def.unit}${cropSpecific ? ` (${crop?.commonName})` : ' (illustrative)'}`,
      status,
      dataSource: measurement.dataSource,
      cropSpecific,
      note: def.isIllustrative
        ? 'Illustrative reference band — confirm with local extension or soil lab.'
        : '',
    })

    if (def.dimension === 'chemical') chemScores.push(score)
    if (def.dimension === 'physical') physScores.push(score)
    if (def.dimension === 'biological') bioScores.push(score)
  }

  for (const obs of observations) {
    if (!obs.selectedValue || obs.selectedValue === 'unknown' || obs.selectedValue === 'not_checked') {
      continue
    }
    const obsScore = scoreObservation(obs)
    if (obsScore === null) continue

    const status = obsScore >= 75 ? 'in_range' : obsScore >= 50 ? 'low' : 'high'
    if (obsScore <= 45) {
      primaryConcerns.push(`Reported ${obs.label}: ${obs.description || obs.selectedValue}.`)
    }

    contributions.push({
      parameterKey: `obs_${obs.observationKey}`,
      dimension: obs.dimension,
      label: obs.label,
      value: null,
      unit: 'observation',
      normalizedScore: obsScore,
      targetRangeLabel: 'Subjective qualitative observation',
      status,
      dataSource: obs.source,
      cropSpecific: false,
      note: obs.reliabilityNote || 'User-reported observation; not a laboratory measurement.',
    })

    if (obs.dimension === 'chemical') chemScores.push(obsScore)
    if (obs.dimension === 'physical') physScores.push(obsScore)
    if (obs.dimension === 'biological') bioScores.push(obsScore)
  }

  const avg = (arr: number[]): number | null =>
    arr.length > 0 ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null

  const chemicalScore = avg(chemScores)
  const physicalScore = avg(physScores)
  const biologicalScore = avg(bioScores)

  const activeDimensions: Array<{ score: number; weight: number }> = []
  if (chemicalScore !== null) activeDimensions.push({ score: chemicalScore, weight: weights.chemical })
  if (physicalScore !== null) activeDimensions.push({ score: physicalScore, weight: weights.physical })
  if (biologicalScore !== null) activeDimensions.push({ score: biologicalScore, weight: weights.biological })

  const totalInputs = contributions.length
  let overallScore: number | null = null
  let category: SoilHealthCategory = 'insufficient_data'

  // Prevent generating a score from only 1 parameter or very low completeness
  if (totalInputs >= 2 && activeDimensions.length >= 1 && completeness.overall >= 20) {
    const totalWeight = activeDimensions.reduce((sum, d) => sum + d.weight, 0)
    overallScore = Math.round(
      activeDimensions.reduce((sum, d) => sum + d.score * (d.weight / totalWeight), 0),
    )

    if (overallScore >= 90) category = 'excellent'
    else if (overallScore >= 75) category = 'good'
    else if (overallScore >= 60) category = 'moderate'
    else if (overallScore >= 40) category = 'poor'
    else category = 'critical'
  }

  let reliabilityLevel: SoilHealthResult['reliabilityLevel'] = 'limited'
  if (completeness.overall >= 75 && measurements.some((m) => m.dataSource === 'lab_measured')) {
    reliabilityLevel = 'higher'
  } else if (completeness.overall >= 55) {
    reliabilityLevel = 'moderate'
  } else if (completeness.overall >= 30) {
    reliabilityLevel = 'preliminary'
  }

  const explanation =
    overallScore === null
      ? `Not enough information to produce a reliable indicator score yet (${completeness.overall}% core completeness, ${totalInputs} recorded item(s)). Unknown values are never replaced with defaults.`
      : `Preliminary indicator score is ${overallScore}/100 based on ${totalInputs} available input(s) across ${activeDimensions.length}/3 soil dimension(s), with ${completeness.overall}% core data completeness. Missing parameters are excluded from scoring.`

  return {
    overallScore,
    category,
    chemicalScore,
    physicalScore,
    biologicalScore,
    dimensionCompleteness: {
      chemical: completeness.chemical,
      physical: completeness.physical,
      biological: completeness.biological,
    },
    dataCompleteness: completeness.overall,
    reliabilityLevel,
    missingParameters: completeness.missingParameters,
    missingObservations: completeness.missingObservations,
    primaryConcerns: primaryConcerns.slice(0, 6),
    contributions,
    weightsUsed: weights,
    explanation,
    methodologyNote:
      'Weights apply only across dimensions with available data (default: Chemical 40%, Physical 35%, Biological 25%). Category bands are application-specific illustrative labels, not universal scientific standards.',
    calculatedAt: new Date().toISOString(),
  }
}

export function generateRecommendationsFromAssessment(
  assessment: Pick<SoilAssessment, 'measurements' | 'observations' | 'environment' | 'result' | 'cropName'>,
): Recommendation[] {
  const recs: Recommendation[] = []
  const getVal = (key: string) =>
    assessment.measurements.find((m) => m.parameterKey === key && m.status === 'recorded')?.value ?? null
  const getObs = (key: string) =>
    assessment.observations.find((o) => o.observationKey === key)?.selectedValue ?? null

  const ph = getVal('ph')
  const ec = getVal('ec')
  const om = getVal('organic_matter')
  const drainage = getObs('drainage')
  const compaction = getObs('compaction')
  const rootCond = getObs('root_condition')

  if (drainage === 'slow' || drainage === 'standing_water') {
    recs.push({
      id: generateId('rec'),
      category: 'drainage_improvement',
      title: 'Investigate and improve root-zone drainage',
      whyRecommended: `Reported drainage is "${drainage.replace('_', ' ')}", which can limit oxygen reaching roots.`,
      supportingInfo: 'User-reported drainage observation.',
      priority: 'high',
      difficulty: 'moderate',
      suggestedTiming: 'Within the next 1–2 weeks',
      requiredInformation: 'Check how long water stands after a heavy watering or rain (e.g., 10 cm hole test).',
      safetyNote: 'Avoid adding more water when roots may already be saturated.',
      expectedObservation: 'Surface puddles clear faster and topsoil drains evenly.',
      completed: false,
      dataSource: 'rule_based',
    })
  }

  if (compaction === 'hard' || rootCond === 'restricted') {
    recs.push({
      id: generateId('rec'),
      category: 'compaction_assessment',
      title: 'Assess soil compaction depth before tilling',
      whyRecommended: 'Hard soil or restricted root growth was reported.',
      supportingInfo: 'User-reported compaction or root condition.',
      priority: 'high',
      difficulty: 'easy',
      suggestedTiming: 'Immediate check before next planting',
      requiredInformation: 'Push a stick or screwdriver into moist soil to note where resistance starts.',
      safetyNote: 'Do not till very wet clay soil, as this can worsen compaction.',
      expectedObservation: 'Clearer understanding of whether a shallow crust or deeper hardpan is present.',
      completed: false,
      dataSource: 'rule_based',
    })
  }

  if (ph !== null && (ph < 5.8 || ph > 7.5)) {
    recs.push({
      id: generateId('rec'),
      category: 'ph_investigation',
      title: ph < 5.8 ? 'Verify low soil pH before liming' : 'Verify high soil pH before amending',
      whyRecommended: `Recorded pH (${ph}) is outside typical vegetable bands for ${assessment.cropName || 'many garden crops'}.`,
      supportingInfo: 'Recorded pH measurement (check test method and calibration).',
      priority: 'medium',
      difficulty: 'easy',
      suggestedTiming: 'Before next fertilizer or amendment purchase',
      requiredInformation: 'Retest using a calibrated meter or accredited lab report.',
      safetyNote: 'Do not apply lime or sulfur blindly without verified pH and buffering information.',
      expectedObservation: 'Confirmed pH reading from a reliable method.',
      completed: false,
      dataSource: 'rule_based',
    })
  } else if (ph === null) {
    recs.push({
      id: generateId('rec'),
      category: 'ph_investigation',
      title: 'Consider measuring soil pH when feasible',
      whyRecommended: 'Soil pH is currently unknown; nutrient availability depends partly on pH.',
      supportingInfo: 'Missing parameter: Soil pH.',
      priority: 'medium',
      difficulty: 'easy',
      suggestedTiming: 'Short-term (next 2–4 weeks)',
      requiredInformation: 'Home test kit, calibrated meter, or local lab sample.',
      safetyNote: 'Low-cost strips give rough estimates only.',
      expectedObservation: 'Baseline pH value recorded with its measurement method.',
      completed: false,
      dataSource: 'rule_based',
    })
  }

  if (ec !== null && ec > 2.0) {
    recs.push({
      id: generateId('rec'),
      category: 'water_management',
      title: 'Investigate elevated electrical conductivity (salts)',
      whyRecommended: `Recorded EC (${ec} mS/cm) may stress salt-sensitive vegetables.`,
      supportingInfo: 'Recorded EC measurement.',
      priority: 'high',
      difficulty: 'moderate',
      suggestedTiming: 'Within 1 week',
      requiredInformation: 'Review irrigation water source and recent fertilizer history.',
      safetyNote: 'Do not apply concentrated chemical fertilizer until salinity is reviewed.',
      expectedObservation: 'Identification of salt source and safer irrigation plan.',
      completed: false,
      dataSource: 'rule_based',
    })
  }

  if (om === null || om < 3.0 || assessment.environment.compostUsed === 'none') {
    recs.push({
      id: generateId('rec'),
      category: 'organic_matter',
      title: 'Gradually build soil organic matter with finished compost',
      whyRecommended:
        om !== null && om < 3.0
          ? `Recorded organic matter (${om}%) is below the illustrative 3–6% range.`
          : 'Organic matter is not yet recorded or compost use is low.',
      supportingInfo: om !== null ? 'Recorded OM%' : 'Missing OM% and/or compost history.',
      priority: 'medium',
      difficulty: 'easy',
      suggestedTiming: 'Ongoing over the season',
      requiredInformation: 'Ensure compost is fully decomposed (earthy smell, crumbly texture).',
      safetyNote: 'Avoid mixing fresh, uncomposted manure directly around tender vegetable roots.',
      expectedObservation: 'Improved soil feel, aggregation, and surface moisture stability over time.',
      completed: false,
      dataSource: 'rule_based',
    })
  }

  if (assessment.result.dataCompleteness < 60) {
    recs.push({
      id: generateId('rec'),
      category: 'professional_testing',
      title: 'Collect missing soil data before applying chemical inputs',
      whyRecommended: `Current data completeness is ${assessment.result.dataCompleteness}%. Major gaps prevent precise nutrient recommendations.`,
      supportingInfo: `Missing core inputs include: ${assessment.result.missingParameters.slice(0, 4).join(', ') || 'several soil indicators'}.`,
      priority: 'medium',
      difficulty: 'moderate',
      suggestedTiming: 'Before major seasonal planting',
      requiredInformation: 'Basic lab test or local agricultural extension consultation where accessible.',
      safetyNote: 'SoilSense AI never prescribes exact chemical fertilizer doses without verified soil evidence.',
      expectedObservation: 'Higher confidence in identifying real soil constraints.',
      completed: false,
      dataSource: 'rule_based',
    })
  }

  recs.push({
    id: generateId('rec'),
    category: 'monitoring',
    title: 'Record follow-up observations every 1–2 weeks',
    whyRecommended: 'Tracking trends across dates helps show whether simple adjustments are helping.',
    supportingInfo: 'General sustainable gardening practice.',
    priority: 'low',
    difficulty: 'easy',
    suggestedTiming: 'Every 7–14 days',
    requiredInformation: 'Check leaf color, moisture at root depth, drainage after watering, and new growth.',
    safetyNote: 'Keep measurement methods consistent when comparing records over time.',
    expectedObservation: 'Comparable history entries in the Monitoring view.',
    completed: false,
    dataSource: 'rule_based',
  })

  return recs
}
