import type { DiagnosisInput, DiagnosisResult, PossibleCause, PriorityLevel } from '@/domain/models'
import { generateId } from '@/lib/utils'

export const SYMPTOMS_LIBRARY: Array<{
  key: string
  labelEn: string
  labelId: string
  labelTet?: string
}> = [
  { key: 'yellow_leaves', labelEn: 'Yellow leaves', labelId: 'Daun menguning', labelTet: 'Deun mungning' },
  { key: 'brown_leaves', labelEn: 'Brown leaves / burnt edges', labelId: 'Daun cokelat / tepi terbakar', labelTet: 'Deun coklat / tepi bakek' },
  { key: 'leaf_curling', labelEn: 'Leaf curling', labelId: 'Daun menggulung', labelTet: 'Deun menggulung' },
  { key: 'wilting', labelEn: 'Wilting', labelId: 'Layu', labelTet: 'Layu' },
  { key: 'leaf_spots', labelEn: 'Leaf spots', labelId: 'Bercak daun', labelTet: 'Bercak deun' },
  { key: 'slow_growth', labelEn: 'Slow growth', labelId: 'Pertumbuhan lambat', labelTet: 'Pertumbuhan lambat' },
  { key: 'weak_roots', labelEn: 'Weak roots', labelId: 'Akar lemah', labelTet: 'Akar lemah' },
  { key: 'root_rot_symptoms', labelEn: 'Root rot symptoms', labelId: 'Gejala busuk akar', labelTet: 'Gejala busak akar' },
  { key: 'poor_germination', labelEn: 'Poor germination', labelId: 'Perkecambahan buruk', labelTet: 'Perkecambahan buruk' },
  { key: 'poor_flowering', labelEn: 'Poor flowering', labelId: 'Pembungaan sedikit', labelTet: 'Pembungaan sedikit' },
  { key: 'poor_fruiting', labelEn: 'Poor fruiting', labelId: 'Pembuahan sedikit', labelTet: 'Pembuahan sedikit' },
  { key: 'leaf_drop', labelEn: 'Leaf drop', labelId: 'Daun rontok', labelTet: 'Daun rontok' },
  { key: 'dry_soil', labelEn: 'Dry soil', labelId: 'Tanah kering', labelTet: 'Tanah kering' },
  { key: 'waterlogged_soil', labelEn: 'Waterlogged soil', labelId: 'Tanah tergenang', labelTet: 'Tanah tergenang' },
  { key: 'compacted_soil', labelEn: 'Compacted soil', labelId: 'Tanah padat', labelTet: 'Tanah padat' },
  { key: 'uneven_growth', labelEn: 'Uneven growth', labelId: 'Pertumbuhan tidak merata', labelTet: 'Pertumbuhan ora reis' },
  { key: 'discoloration', labelEn: 'Discoloration', labelId: 'Perubahan warna', labelTet: 'Perubahan warna' },
  { key: 'suspected_nutrient_imbalance', labelEn: 'Suspected nutrient imbalance', labelId: 'Dugaan ketidakseimbangan hara', labelTet: 'Duganna ketidaklibur tan' },
  { key: 'suspected_pest_damage', labelEn: 'Suspected pest damage', labelId: 'Dugaan serangan hama', labelTet: 'Duganna serve hama' },
]

function priorityRank(p: PriorityLevel): number {
  if (p === 'high') return 0
  if (p === 'medium') return 1
  return 2
}

/**
 * Deterministic rule-based plant diagnosis engine.
 * Deliberately does NOT compute fake scientific probability percentages.
 */
export function runDiagnosisEngine(
  input: DiagnosisInput,
  options?: { isDemo?: boolean; scenarioLabel?: string },
): DiagnosisResult {
  const causes: PossibleCause[] = []
  const missingInformation: string[] = []
  const followUpQuestions: string[] = []
  const immediateChecks: string[] = []
  const nextSteps: string[] = []
  const actionsToAvoid: string[] = []

  const hasSymptom = (k: string) => input.symptoms.includes(k)

  // Missing-data audit
  if (input.existingPh === null) {
    missingInformation.push('Soil pH measurement is not available.')
    followUpQuestions.push('Have you been able to test the soil pH with a kit, meter, or lab?')
  }
  if (input.existingEc === null) {
    missingInformation.push('Soil salinity / EC measurement is not available.')
  }
  if (input.rootCondition === 'not_checked') {
    missingInformation.push('Root-zone condition has not been visually inspected.')
    followUpQuestions.push('When gently checking the root zone, are roots firm and pale or dark and mushy?')
  }
  if (input.drainage === 'unknown') {
    missingInformation.push('Drainage speed after watering or rain is unknown.')
    followUpQuestions.push('How quickly does water soak into the soil after heavy watering?')
  }
  if (input.soilMoisture === 'unknown') {
    missingInformation.push('Current soil moisture at root depth (3–5 cm) is unknown.')
  }
  if (input.sunlightExposure === 'unknown') {
    missingInformation.push('Daily direct sunlight duration is unknown.')
  }
  if (input.fertilizerHistory === 'unknown') {
    missingInformation.push('Recent fertilizer or amendment history is unknown.')
  }
  if (input.photoAttachedName) {
    missingInformation.push(
      'Note: The attached photo supports visual record-keeping only and cannot measure pH, NPK, EC, salinity, or microbial activity.',
    )
  }

  // Rule 1: Excess watering / Poor drainage / Root oxygen stress
  const wetEvidence: string[] = []
  const wetConflict: string[] = []
  if (input.soilMoisture === 'saturated') wetEvidence.push('Soil is reported as saturated.')
  if (input.drainage === 'slow' || input.drainage === 'standing_water')
    wetEvidence.push(`Drainage is described as ${input.drainage.replace('_', ' ')}.`)
  if (hasSymptom('waterlogged_soil')) wetEvidence.push('Waterlogged soil symptom selected.')
  if (hasSymptom('root_rot_symptoms') || input.rootCondition === 'dark_mushy')
    wetEvidence.push('Root condition suggests possible oxygen stress or rot.')
  if (input.wilting === 'persistent_wet') wetEvidence.push('Plant wilts even though soil feels wet.')
  if (input.wateringFrequency === 'multiple_daily' || input.wateringFrequency === 'daily')
    wetEvidence.push(`Frequent watering reported (${input.wateringFrequency.replace('_', ' ')}).`)
  if (input.soilMoisture === 'dry') wetConflict.push('Soil currently feels dry (conflicts with active waterlogging).')
  if (input.drainage === 'fast') wetConflict.push('Fast drainage reported.')

  if (wetEvidence.length >= 2) {
    causes.push({
      id: 'excess_water_drainage',
      factorCode: 'excess_water_drainage',
      factor: 'Poor drainage / excess watering & root-zone oxygen stress',
      priority: wetEvidence.length >= 3 || input.rootCondition === 'dark_mushy' ? 'high' : 'medium',
      supportingEvidence: wetEvidence,
      conflictingEvidence: wetConflict,
      missingEvidence: input.rootCondition === 'not_checked' ? ['Root firmness and color not checked yet.'] : [],
      explanation:
        'When soil stays saturated or drains slowly, air spaces fill with water and roots cannot take up oxygen properly. This can cause wilting and yellowing that look very similar to drought or nutrient deficiency.',
      immediateCheck:
        'Pause watering temporarily and feel the soil 5 cm below the surface; verify container drainage holes or check for puddles after rain.',
    })
    actionsToAvoid.push('Do NOT automatically add more water just because the plant is wilting.')
    actionsToAvoid.push('Do NOT apply concentrated fertilizer to stressed, waterlogged roots.')
  }

  // Rule 2: Insufficient watering / drought stress
  const dryEvidence: string[] = []
  const dryConflict: string[] = []
  if (input.soilMoisture === 'dry' || hasSymptom('dry_soil')) dryEvidence.push('Soil feels dry.')
  if (input.wilting === 'persistent_dry' || input.wilting === 'midday_only')
    dryEvidence.push(`Wilting pattern: ${input.wilting.replace('_', ' ')}.`)
  if (input.wateringFrequency === 'weekly' || input.wateringFrequency === 'irregular')
    dryEvidence.push(`Watering schedule is ${input.wateringFrequency}.`)
  if (input.weatherConditions === 'hot_dry') dryEvidence.push('Hot and dry weather conditions reported.')
  if (input.drainage === 'fast') dryEvidence.push('Fast drainage may cause soil to dry quickly.')
  if (input.soilMoisture === 'saturated') dryConflict.push('Soil is currently saturated.')

  if (dryEvidence.length >= 2) {
    causes.push({
      id: 'insufficient_water',
      factorCode: 'insufficient_water',
      factor: 'Insufficient watering / moisture stress',
      priority: input.soilMoisture === 'dry' && hasSymptom('wilting') ? 'high' : 'medium',
      supportingEvidence: dryEvidence,
      conflictingEvidence: dryConflict,
      missingEvidence: [],
      explanation:
        'Dry root-zone soil limits water and nutrient transport inside the plant, causing wilting, slow growth, or dry leaf margins.',
      immediateCheck:
        'Check moisture 4–5 cm deep (not just the dry top crust) early in the morning and late afternoon.',
    })
    actionsToAvoid.push('Avoid shallow daily sprinkling that only wets the top 1 cm of soil.')
  }

  // Rule 3: Soil compaction
  const compactEvidence: string[] = []
  if (input.compaction === 'hard_compacted' || hasSymptom('compacted_soil'))
    compactEvidence.push('Soil is reported as hard or compacted.')
  if (input.rootCondition === 'restricted_shallow' || input.rootCondition === 'bound_circling')
    compactEvidence.push(`Roots appear ${input.rootCondition.replace('_', ' ')}.`)
  if (hasSymptom('slow_growth') || input.stuntedGrowth === 'yes')
    compactEvidence.push('Slow or stunted plant growth reported.')
  if (input.drainage === 'slow') compactEvidence.push('Slow drainage can accompany compacted layers.')
  if (hasSymptom('uneven_growth')) compactEvidence.push('Uneven growth across the planting area.')

  if (compactEvidence.length >= 2) {
    causes.push({
      id: 'soil_compaction',
      factorCode: 'soil_compaction',
      factor: 'Soil compaction limiting root expansion and infiltration',
      priority: input.compaction === 'hard_compacted' ? 'high' : 'medium',
      supportingEvidence: compactEvidence,
      conflictingEvidence: input.compaction === 'loose' ? ['Soil is described as loose.'] : [],
      missingEvidence: ['Exact depth of compacted layer has not been measured.'],
      explanation:
        'Compacted soil restricts root depth, oxygen movement, and water infiltration, leaving plants stunted even if nutrients exist in the soil.',
      immediateCheck:
        'Insert a wooden stick or screwdriver into slightly moist soil to locate the depth of hard resistance.',
    })
    actionsToAvoid.push('Avoid working heavy clay soil while soaking wet — it compacts further.')
  }

  // Rule 4: Nutrient imbalance / unsuitable pH (careful, non-presumptive!)
  const nutEvidence: string[] = []
  if (
    hasSymptom('yellow_leaves') ||
    input.leafColor === 'yellow_lower' ||
    input.leafColor === 'yellow_new' ||
    input.leafColor === 'yellow_overall' ||
    input.leafColor === 'pale' ||
    input.leafColor === 'purple_tint'
  ) {
    nutEvidence.push(`Leaf discoloration observed (${input.leafColor.replace('_', ' ') || 'yellowing'}).`)
  }
  if (hasSymptom('suspected_nutrient_imbalance')) nutEvidence.push('Suspected nutrient imbalance noted.')
  if (input.existingPh !== null && (input.existingPh < 5.6 || input.existingPh > 7.5)) {
    nutEvidence.push(`Recorded pH (${input.existingPh}) is outside common bands for many vegetables.`)
  }
  if (input.compostUsage === 'no' && input.fertilizerHistory === 'none') {
    nutEvidence.push('No compost or fertilizer inputs recorded.')
  }
  if (input.stuntedGrowth === 'yes' || hasSymptom('slow_growth')) {
    nutEvidence.push('Stunted or slow growth reported.')
  }

  if (nutEvidence.length >= 2 || (input.existingPh !== null && (input.existingPh < 5.5 || input.existingPh > 7.6))) {
    causes.push({
      id: 'nutrient_or_ph',
      factorCode: 'nutrient_or_ph',
      factor: 'Possible nutrient imbalance or unsuitable soil pF',
      priority: input.existingPh !== null && (input.existingPh < 5.5 || input.existingPh > 7.6) ? 'high' : 'medium',
      supportingEvidence: nutEvidence,
      conflictingEvidence:
        wetEvidence.length >= 2
          ? ['Drainage or overwatering stress is also present and commonly mimics nutrient deficiency.']
          : [],
      missingEvidence: [
        ...(input.existingPh === null ? ['Soil pH not tested.'] : []),
        'Laboratory nutrient levels (N, P, K, micronutrients) are not confirmed.',
      ],
      explanation:
        'Yellow leaves do NOT automatically mean nitrogen deficiency. Drainage stress, pH lock-out, low sunlight, pests, and normal aging of lower leaves can all cause similar symptoms.',
      immediateCheck:
        'Check whether yellowing affects old lower leaves or new top leaves, and rule out drainage/watering issues before adding fertilizer.',
    })
    actionsToAvoid.push('Do NOT apply heavy chemical fertilizer based solely on leaf color.')
    actionsToAvoid.push('Do NOT claim a single confirmed deficiency without appropriate soil testing.')
  }

  // Rule 5: Salinity / excess fertilizer
  const saltEvidence: string[] = []
  if (input.existingEc !== null && input.existingEc >= 2.0) {
    saltEvidence.push(`Recorded EC (${input.existingEc} mS/cm) is elevated for many sensitive crops.`)
  }
  if (input.fertilizerHistory === 'recent_heavy_chemical') {
    saltEvidence.push('Recent heavy chemical fertilizer application reported.')
  }
  if (input.leafColor === 'brown_edges' || hasSymptom('brown_leaves')) {
    saltEvidence.push('Brown or burnt leaf edges reported.')
  }
  if (hasSymptom('leaf_drop')) saltEvidence.push('Leaf drop noted.')

  if (saltEvidence.length >= 2 || (input.existingEc !== null && input.existingEc >= 2.5)) {
    causes.push({
      id: 'salinity_fertilizer_burn',
      factorCode: 'salinity_fertilizer_burn',
      factor: 'Possible salinity buildup or excess fertilizer stress',
      priority: input.existingEc !== null && input.existingEc >= 2.5 ? 'high' : 'medium',
      supportingEvidence: saltEvidence,
      conflictingEvidence: [],
      missingEvidence: input.existingEc === null ? ['EC / salinity lab or calibrated probe reading unavailable.'] : [],
      explanation:
        'Excess dissolved salts make it harder for roots to pull water from soil, often causing dry/brown leaf edges even when soil appears moist.',
      immediateCheck:
        'Look for a white salty crust on the soil surface or pot rim, and review irrigation water quality and recent fertilizer doses.',
    })
    actionsToAvoid.push('Stop adding additional fertilizer while investigating possible salt stress.')
  }

  // Rule 6: Insufficient sunlight
  const lightEvidence: string[] = []
  if (input.sunlightExposure === 'low_light') lightEvidence.push('Low sunlight.')
  if (input.sunlightExposure === 'partial_shade' && (input.floweringFruitingIssue === 'poor_flowering' || input.floweringFruitingIssue === 'poor_fruiting')) {
    lightEvidence.push('Partial shade combined with poor flowering/fruiting.')
  }
  if (hasSymptom('slow_growth') || hasSymptom('poor_flowering') || hasSymptom('poor_fruiting')) {
    lightEvidence.push('Reduced growth, flowering, or fruiting reported.')
  }
  if (input.weatherConditions === 'cool_cloudy') lightEvidence.push('Cool, cloudy weather reported.')

  if (
    input.sunlightExposure === 'low_light' ||
    (lightEvidence.length >= 2 && input.sunlightExposure === 'partial_shade')
  ) {
    causes.push({
      id: 'insufficient_light',
      factorCode: 'insufficient_light',
      factor: 'Insufficient sunlight for plant type or growth stage',
      priority: input.sunlightExposure === 'low_light' ? 'high' : 'medium',
      supportingEvidence: lightEvidence,
      conflictingEvidence: [],
      missingEvidence: ['Actual hours of direct sun per day not logged.'],
      explanation:
        'Fruiting vegetables (like tomato, chili, okra, eggplant) need substantial direct sunlight to drive photosynthesis, flowering, and fruit set.',
      immediateCheck:
        'Track how many hours direct sunlight hits the plant leaves between morning and afternoon on a typical clear day.',
    })
  }

  // Rule 7: Possible pests or diseases
  const pestEvidence: string[] = []
  if (hasSymptom('suspected_pest_damage') || input.pestObservations.trim().length > 0) {
    pestEvidence.push(input.pestObservations.trim() || 'Suspected pest damage selected.')
  }
  if (hasSymptom('leaf_spots') || input.diseaseObservations.trim().length > 0) {
    pestEvidence.push(input.diseaseObservations.trim() || 'Leaf spots observed.')
  }
  if (hasSymptom('leaf_curling') || input.leafShape === 'curling_up' || input.leafShape === 'curling_down') {
    pestEvidence.push('Leaf curling reported (can indicate pests, heat, or virus — requires close inspection).')
  }

  if (pestEvidence.length > 0) {
    causes.push({
      id: 'pests_or_diseases',
      factorCode: 'pests_or_diseases',
      factor: 'Potential pests or foliar disease pressure',
      priority: input.pestObservations.trim() || input.diseaseObservations.trim() ? 'medium' : 'low',
      supportingEvidence: pestEvidence,
      conflictingEvidence: [],
      missingEvidence: ['Species identification by a local agricultural specialist or close visual check is pending.'],
      explanation:
        'Insects feeding under leaves or fungal/bacterial pathogens can mimic nutrient stress and stunt plants.',
      immediateCheck:
        'Inspect the undersides of young leaves and stem joints for aphids, mites, whiteflies, or lesions.',
    })
    actionsToAvoid.push('Avoid spraying broad-spectrum pesticides without identifying the actual pest.')
  }

  // Safe fallback when insufficient evidence matched
  if (causes.length === 0) {
    causes.push({
      id: 'unknown_insufficient',
      factorCode: 'unknown_insufficient',
      factor: 'Unknown / insufficient information for a reliable screening',
      priority: 'low',
      supportingEvidence: input.symptoms.length > 0 ? [`Reported symptom(s): ${input.symptoms.join(', ')}.`] : ['No specific symptoms were selected yet.'],
      conflictingEvidence: [],
      missingEvidence: missingInformation,
      explanation:
        'With the details provided, no single factor stands out strongly. Gathering moisture, drainage, light, and root-zone observations is the safest next step.',
      immediateCheck:
        'Inspect soil moisture at 5 cm depth, observe drainage after watering, and note daily sun hours.',
    })
  }

  causes.sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority))

  const topCause = causes[0]
  const priorityLevel: PriorityLevel = topCause ? topCause.priority : 'low'

  immediateChecks.push(...causes.slice(0, 3).map((c) => c.immediateCheck))
  nextSteps.push(
    'Investigate the highest-priority checks above before changing fertilizers or treatments.',
    'Record a quick follow-up observation in 5–7 days to see whether symptoms spread to new leaves.',
  )
  if (missingInformation.length >= 2) {
    nextSteps.push('Complete missing soil information (pH, drainage, moisture feel) or consult a local agricultural extension officer if symptoms persist.')
  }

  const monitoringPlan = [
    'Day 1: Complete immediate root-zone moisture, drainage, and leaf-underside checks.',
    'Day 3–4: Check whether wilting or leaf discoloration changes after adjusting watering/drainage.',
    'Day 7: Record new leaf growth condition and save a follow-up entry in My Garden.',
  ]

  const uniqueActionsToAvoid = Array.from(
    new Set([
      ...actionsToAvoid,
      'Do not treat a single possible cause as a confirmed laboratory diagnosis.',
    ]),
  )

  const titleCode = `${input.plantName || 'Plant'} — ${
    causes.length === 1 && causes[0].id === 'unknown_insufficient'
      ? 'Insufficient Information Screening'
      : `Preliminary Screening (${causes.length} plausible factor${causes.length === 1 ? '' : 's'})`
  }`

  const titleKey = `${input.plantName?.toLowerCase() || 'plant'}__screening_${causes.length}_${topCause?.id || 'unknown'}`

  const summaryKey = `${input.plantName?.toLowerCase() || 'plant'}__summary_${topCause?.id || 'unknown'}`

  const summary =
    causes[0].id === 'unknown_insufficient'
      ? `There is not yet enough structured evidence to narrow down why ${input.plantName || 'your plant'} is struggling. Review the missing information and perform basic root-zone checks first.`
      : `Based on the available observations for ${input.plantName || 'your plant'}, multiple contributing factors remain plausible — led by: ${causes
          .slice(0, 2)
          .map((c) => c.factorCode)
          .join('; ')}. These are rule-based screening possibilities, not a confirmed diagnosis.`

  const dataSources: DiagnosisResult['dataSources'] = ['rule_based', 'user_reported']
  if (input.existingPh !== null || input.existingEc !== null) dataSources.push('manual_test')
  if (options?.isDemo) dataSources.push('demo_data')

  return {
    id: generateId('diag'),
    version: 1,
    gardenId: input.gardenId,
    input,
    title,
    summary,
    possibleCauses: causes,
    priorityLevel,
    missingInformation,
    followUpQuestions,
    immediateChecks: Array.from(new Set(immediateChecks)),
    nextSteps,
    actionsToAvoid: uniqueActionsToAvoid,
    monitoringPlan,
    educationalNote:
      'Plant symptoms frequently overlap. For example, overwatering, compaction, low pH, and nitrogen deficiency can all produce yellow leaves. Checking physical root-zone conditions first often prevents unnecessary fertilizer costs.',
    disclaimer:
      'Preliminary rule-based educational screening only. This is not a laboratory soil analysis, plant pathology confirmation, or agronomic prescription. Verify important decisions with qualified local agricultural support.',
    dataSources: Array.from(new Set(dataSources)),
    createdAt: new Date().toISOString(),
    isDemo: Boolean(options?.isDemo),
    scenarioLabel: options?.scenarioLabel,
  }
}