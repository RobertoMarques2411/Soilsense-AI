import { describe, expect, it, beforeEach } from 'vitest'
import {
  calculateDataCompleteness,
  calculateSoilHealthScore,
  normalizeToBand,
} from '@/domain/scoring/soilScoringEngine'
import { runDiagnosisEngine } from '@/domain/diagnosis/diagnosisEngine'
import { matchCrops } from '@/domain/recommendations/cropMatchingEngine'
import {
  createDemoSession,
  loadValidatedPreferences,
  loadValidatedSession,
  persistSession,
} from '@/services/session/sessionService'
import { demoAssistant, remoteAssistant } from '@/services/assistant/assistantService'
import type { DiagnosisInput, SoilMeasurement, SoilObservation } from '@/domain/models'

const baseDiagInput: DiagnosisInput = {
  gardenId: 'g1',
  plantName: 'Tomato',
  growthStage: 'flowering',
  plantAgeWeeks: 8,
  plantingMethod: 'in_ground',
  growingMedium: 'Loam',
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
  compostUsage: 'unknown',
  pestObservations: '',
  diseaseObservations: '',
  weatherConditions: 'unknown',
  existingPh: null,
  existingEc: null,
  notes: '',
}

describe('soilScoringEngine', () => {
  it('returns insufficient_data when no inputs are provided (never invents normal values)', () => {
    const res = calculateSoilHealthScore([], [], 'tomato')
    expect(res.overallScore).toBeNull()
    expect(res.category).toBe('insufficient_data')
    expect(res.dataCompleteness).toBe(0)
    expect(res.chemicalScore).toBeNull()
    expect(res.physicalScore).toBeNull()
    expect(res.biologicalScore).toBeNull()
  })

  it('prevents high score when only 1 favorable parameter is entered', () => {
    const single: SoilMeasurement[] = [
      {
        id: 'm1',
        parameterKey: 'ph',
        dimension: 'chemical',
        value: 6.4,
        unit: 'pH',
        measurementMethod: 'lab',
        dataSource: 'lab_measured',
        recordedDate: new Date().toISOString(),
        status: 'recorded',
        reliabilityNote: 'test',
        isDemo: false,
      },
    ]
    const res = calculateSoilHealthScore(single, [], 'tomato')
    expect(res.overallScore).toBeNull()
    expect(res.category).toBe('insufficient_data')
    expect(res.contributions).toHaveLength(1)
  })

  it('calculates a transparent score across multiple dimensions', () => {
    const measurements: SoilMeasurement[] = [
      { id: 'm1', parameterKey: 'ph', dimension: 'chemical', value: 6.5, unit: 'pH', measurementMethod: 'lab', dataSource: 'lab_measured', recordedDate: new Date().toISOString(), status: 'recorded', reliabilityNote: '', isDemo: false },
      { id: 'm2', parameterKey: 'nitrogen', dimension: 'chemical', value: 35, unit: 'ppm', measurementMethod: 'lab', dataSource: 'lab_measured', recordedDate: new Date().toISOString(), status: 'recorded', reliabilityNote: '', isDemo: false },
      { id: 'm3', parameterKey: 'moisture', dimension: 'physical', value: 50, unit: '%', measurementMethod: 'probe', dataSource: 'sensor_measured', recordedDate: new Date().toISOString(), status: 'recorded', reliabilityNote: '', isDemo: false },
      { id: 'm4', parameterKey: 'organic_matter', dimension: 'biological', value: 4.5, unit: '%', measurementMethod: 'lab', dataSource: 'lab_measured', recordedDate: new Date().toISOString(), status: 'recorded', reliabilityNote: '', isDemo: false },
    ]
    const observations: SoilObservation[] = [
      { id: 'o1', observationKey: 'drainage', dimension: 'physical', selectedValue: 'normal', label: 'Drainage', description: '', source: 'user_reported', date: new Date().toISOString(), reliabilityNote: '' },
    ]
    const comp = calculateDataCompleteness(measurements, observations)
    expect(comp.overall).toBeGreaterThan(25)

    const res = calculateSoilHealthScore(measurements, observations, 'tomato')
    expect(res.overallScore).not.toBeNull()
    expect(res.overallScore!).toBeGreaterThanOrEqual(85)
    expect(res.chemicalScore).not.toBeNull()
    expect(res.physicalScore).not.toBeNull()
    expect(res.biologicalScore).not.toBeNull()
  })

  it('normalizes out-of-range values below target score', () => {
    expect(normalizeToBand(6.4, 6.0, 6.8)).toBeGreaterThanOrEqual(90)
    expect(normalizeToBand(4.2, 6.0, 6.8)).toBeLessThan(40)
  })
})

describe('diagnosisEngine', () => {
  it('flags drainage/overwatering and warns against automatic extra watering', () => {
    const res = runDiagnosisEngine({
      ...baseDiagInput,
      symptoms: ['wilting', 'waterlogged_soil'],
      soilMoisture: 'saturated',
      drainage: 'standing_water',
      wilting: 'persistent_wet',
    })
    expect(res.possibleCauses.some((c) => c.id === 'excess_water_drainage')).toBe(true)
    expect(res.actionsToAvoid.some((a) => a.toLowerCase().includes('more water'))).toBe(true)
  })

  it('does not claim confirmed nitrogen deficiency from yellow leaves alone and notes photo limits', () => {
    const res = runDiagnosisEngine({
      ...baseDiagInput,
      symptoms: ['yellow_leaves'],
      leafColor: 'yellow_lower',
      stuntedGrowth: 'yes',
      photoAttachedName: 'leaf.jpg',
    })
    expect(res.missingInformation.some((m) => m.toLowerCase().includes('photo'))).toBe(true)
    expect(res.actionsToAvoid.some((a) => a.toLowerCase().includes('leaf color'))).toBe(true)
  })

  it('safely returns unknown/insufficient fallback when no symptoms are provided', () => {
    const res = runDiagnosisEngine(baseDiagInput)
    expect(res.possibleCauses[0].id).toBe('unknown_insufficient')
  })
})

describe('cropMatchingEngine', () => {
  it('marks insufficient_info when fewer than 2 conditions are entered', () => {
    const results = matchCrops({ ph: null, temperatureC: null })
    expect(results.every((r) => r.category === 'insufficient_info')).toBe(true)
  })

  it('ranks full-sun well-drained neutral soil crops highly and warns on mismatches', () => {
    const good = matchCrops({
      ph: 6.5,
      drainage: 'well_drained',
      moisture: 'moderate',
      sunlight: 'full_sun',
      temperatureC: 25,
      texture: 'loam',
    })
    expect(good.some((r) => r.category === 'highly_suitable')).toBe(true)

    const poor = matchCrops({
      ph: 4.5,
      drainage: 'poor',
      moisture: 'wet',
      sunlight: 'low_light',
      temperatureC: 25,
    })
    expect(poor.some((r) => r.category === 'not_recommended')).toBe(true)
  })
})

describe('sessionService', () => {
  beforeEach(() => {
    window.localStorage.clear()
    persistSession(null)
  })

  it('creates, persists, and validates a demo session', () => {
    const session = createDemoSession('en', 'beginner')
    persistSession(session)
    const loaded = loadValidatedSession()
    expect(loaded).not.toBeNull()
    expect(loaded?.mode).toBe('demo')
    expect(loaded?.user.displayName).toBe('Soil Explorer')
  })

  it('recovers safely from malformed JSON in localStorage', () => {
    window.localStorage.setItem('soilsense_session_v1', '{invalid json')
    expect(loadValidatedSession()).toBeNull()

    window.localStorage.setItem('soilsense_preferences_v1', 'not-json')
    const prefs = loadValidatedPreferences()
    expect(prefs.language).toBe('en')
  })

  it('rejects expired sessions', () => {
    const expired = {
      ...createDemoSession('en'),
      expiresAt: '2020-01-01T00:00:00.000Z',
    }
    window.localStorage.setItem('soilsense_session_v1', JSON.stringify(expired))
    expect(loadValidatedSession()).toBeNull()
  })
})

describe('assistantService', () => {
  it('refuses photo-based NPK claims and supports English and Bahasa Indonesia', async () => {
    const enReply = await demoAssistant.reply('Can a photo measure NPK and pH?', { language: 'en' })
    expect(enReply.mode).toBe('demo_local')
    expect(enReply.content.toLowerCase()).toContain('cannot')

    const idReply = await demoAssistant.reply('Bisakah foto mengukur NPK?', { language: 'id' })
    expect(idReply.content.toLowerCase()).toContain('tidak dapat')
  })

  it('reports live AI unavailable when no backend endpoint is configured', () => {
    expect(remoteAssistant.isAvailable()).toBe(false)
  })
})
