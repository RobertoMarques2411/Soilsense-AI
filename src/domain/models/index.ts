export type LanguageCode = 'en' | 'id' | 'tet'
export type ThemeMode = 'light' | 'dark'

export type DataSourceType =
  | 'lab_measured'
  | 'sensor_measured'
  | 'manual_test'
  | 'user_reported'
  | 'calculated'
  | 'estimated'
  | 'rule_based'
  | 'ai_generated'
  | 'demo_data'
  | 'not_available'

export type SoilDimension = 'chemical' | 'physical' | 'biological'

export type SoilHealthCategory =
  | 'excellent'
  | 'good'
  | 'moderate'
  | 'poor'
  | 'critical'
  | 'insufficient_data'

export type SuitabilityCategory =
  | 'highly_suitable'
  | 'potentially_suitable'
  | 'requires_assessment'
  | 'not_recommended'
  | 'insufficient_info'

export type PriorityLevel = 'high' | 'medium' | 'low'
export type TaskHorizon = 'immediate' | 'short_term' | 'long_term'

export type GardenType = 'backyard' | 'raised_bed' | 'container' | 'small_plot' | 'community'
export type AreaUnit = 'm2' | 'ft2' | 'pots'
export type SunlightExposure = 'full_sun' | 'partial_shade' | 'low_light' | 'unknown'

export interface StorageHealth {
  indexedDbAvailable: boolean
  localStorageAvailable: boolean
  mode: 'indexeddb' | 'memory_fallback'
  lastError?: string
}

export interface DemoSession {
  version: 1
  sessionId: string
  user: {
    id: string
    displayName: string
    role: 'demo_visitor' | 'local_prototype_user'
    experienceLevel: 'beginner' | 'intermediate' | 'experienced'
    language: LanguageCode
    isDemo: boolean
  }
  mode: 'demo' | 'none'
  createdAt: string
  expiresAt: string
  onboardingCompleted: boolean
}

export interface UserPreference {
  version: 1
  language: LanguageCode
  theme: ThemeMode
  favoriteCropIds: string[]
  bookmarkedArticleSlugs: string[]
  readArticleSlugs: string[]
  scoringWeights: {
    chemical: number
    physical: number
    biological: number
  }
}

export interface GardenPlant {
  id: string
  cropId?: string
  name: string
  status: 'thriving' | 'needs_attention' | 'struggling' | 'unknown'
  growthStage?: string
  notes?: string
}

export interface Garden {
  id: string
  version: number
  name: string
  description: string
  locationLabel: string
  approximateRegion?: string
  gardenType: GardenType
  growingMedium: string
  plantingArea: number | null
  areaUnit: AreaUnit
  sunlightExposure: SunlightExposure
  plants: GardenPlant[]
  notes: string
  createdAt: string
  updatedAt: string
  archived: boolean
  isDemo: boolean
}

export interface SoilMeasurement {
  id: string
  parameterKey: string
  dimension: SoilDimension
  value: number | null
  unit: string
  measurementMethod: string
  dataSource: DataSourceType
  recordedDate: string
  status: 'recorded' | 'unknown' | 'not_tested'
  reliabilityNote: string
  isDemo: boolean
}

export interface SoilObservation {
  id: string
  observationKey: string
  dimension: SoilDimension
  selectedValue: string
  label: string
  description: string
  source: DataSourceType
  date: string
  reliabilityNote: string
}

export interface EnvironmentalContext {
  sunlightExposure: SunlightExposure
  wateringFrequency: string
  recentWeather: string
  compostUsed: string
  fertilizerHistory: string
  mulchPresent?: string
  containerDrainageHoles?: string
  waterSource?: string
  recentRainfall?: string
  soilTexture?: string
  mulchUsed?: string
  drainageNotes?: string
  [key: string]: string | undefined
}

export interface SoilParameterDefinition {
  key: string
  dimension: SoilDimension
  labelEn: string
  labelId: string
  unit: string
  descriptionEn: string
  descriptionId: string
  educationEn: string
  educationId: string
  defaultIllustrativeRange: { min: number; max: number }
  validInputRange: { min: number; max: number }
  step: number
  isIllustrative: boolean
  suggestedMethods: DataSourceType[]
}

export interface ReferenceItem {
  id: string
  title: string
  organization: string
  url?: string
  verificationStatus: string
  notes: string
}

export interface ParameterContribution {
  parameterKey: string
  dimension: SoilDimension
  label: string
  value: number | null
  unit: string
  normalizedScore: number
  targetRangeLabel: string
  status: 'low' | 'high' | 'in_range'
  dataSource: DataSourceType
  cropSpecific: boolean
  note: string
}

export interface SoilHealthResult {
  overallScore: number | null
  category: SoilHealthCategory
  chemicalScore: number | null
  physicalScore: number | null
  biologicalScore: number | null
  dimensionCompleteness: {
    chemical: number
    physical: number
    biological: number
  }
  dataCompleteness: number
  reliabilityLevel: 'limited' | 'preliminary' | 'moderate' | 'higher'
  missingParameters: string[]
  missingObservations: string[]
  primaryConcerns: string[]
  contributions: ParameterContribution[]
  weightsUsed: {
    chemical: number
    physical: number
    biological: number
  }
  explanation: string
  methodologyNote: string
  calculatedAt: string
}

export interface Recommendation {
  id: string
  category: string
  title: string
  whyRecommended: string
  supportingInfo: string
  priority: PriorityLevel
  difficulty: 'easy' | 'moderate' | 'advanced'
  suggestedTiming: string
  requiredInformation: string
  safetyNote: string
  expectedObservation: string
  completed: boolean
  dataSource: DataSourceType
}

export interface SoilAssessment {
  id: string
  version: number
  gardenId: string
  cropId?: string
  cropName: string
  purpose: string
  dataSourcesSelected: DataSourceType[]
  measurements: SoilMeasurement[]
  observations: SoilObservation[]
  environment: EnvironmentalContext
  userNotes: string
  result: SoilHealthResult
  recommendations: Recommendation[]
  createdAt: string
  updatedAt: string
  isDemo: boolean
}

export interface DiagnosisInput {
  gardenId: string
  plantName: string
  cropId?: string
  growthStage: string
  plantAgeWeeks: number | null
  plantingMethod: string
  growingMedium: string
  symptoms: string[]
  leafColor: string
  leafShape: string
  wilting: string
  stuntedGrowth: string
  rootCondition: string
  floweringFruitingIssue: string
  soilMoisture: string
  drainage: string
  compaction: string
  wateringFrequency: string
  sunlightExposure: string
  fertilizerHistory: string
  compostUsage?: string
  pestObservations: string
  diseaseObservations: string
  weatherConditions: string
  existingPh: number | null
  existingEc: number | null
  notes: string
  photoAttachedName?: string
  photoNote?: string
}

export interface PossibleCause {
  id: string
  factorCode?: string
  factor: string
  priority: PriorityLevel
  supportingEvidence: string[]
  conflictingEvidence: string[]
  missingEvidence: string[]
  explanation: string
  immediateCheck: string
}

export interface DiagnosisResult {
  id: string
  version: number
  gardenId: string
  input: DiagnosisInput
  title: string
  summary: string
  possibleCauses: PossibleCause[]
  priorityLevel: PriorityLevel
  missingInformation: string[]
  followUpQuestions: string[]
  immediateChecks: string[]
  nextSteps: string[]
  actionsToAvoid: string[]
  monitoringPlan: string[]
  educationalNote: string
  disclaimer: string
  dataSources: DataSourceType[]
  createdAt: string
  isDemo: boolean
  scenarioLabel?: string
}

export interface ActionTask {
  id: string
  title: string
  description: string
  category: string
  priority: PriorityLevel
  horizon: TaskHorizon
  completed: boolean
  completedAt?: string
  dueDate?: string
  observationNote?: string
}

export interface ActionPlan {
  id: string
  version: number
  gardenId: string
  sourceType: 'assessment' | 'diagnosis' | 'manual' | 'custom'
  sourceId?: string
  title: string
  summary: string
  tasks: ActionTask[]
  createdAt: string
  updatedAt: string
  isDemo: boolean
}

export interface GardenEvent {
  id: string
  gardenId: string
  type: 'assessment' | 'diagnosis' | 'action_completed' | 'note' | 'garden_created' | 'garden_updated'
  title: string
  description: string
  date: string
  relatedId?: string
  dataSource: DataSourceType
  isDemo: boolean
}

export interface AssistantMessage {
  id: string
  role: 'user' | 'assistant'
  mode: 'demo_local' | 'live_ai'
  content: string
  timestamp: string
  dataSourceBadge?: DataSourceType
  followUps?: string[]
  sources?: string[]
  limitations?: string
}

export interface AssistantConversation {
  id: string
  title: string
  gardenId?: string
  messages: AssistantMessage[]
  createdAt: string
  updatedAt: string
}

export interface CropProfile {
  id: string
  commonName: string
  localizedNames: { en: string; id: string; tet?: string }
  scientificName: string
  category: 'fruiting' | 'leafy' | 'root' | 'legume' | 'herb' | 'allium'
  description: { en: string; id: string; tet?: string }
  soilPreference: { en: string; id: string; tet?: string }
  phRange: { min: number; max: number }
  moisturePreference: 'low' | 'moderate' | 'high'
  drainagePreference: 'well_drained' | 'moderate' | 'tolerant'
  lightPreference: 'full_sun' | 'partial_shade' | 'flexible'
  temperatureRangeC: { min: number; max: number }
  difficulty: 'easy' | 'moderate' | 'advanced'
  commonProblems: { en: string[]; id: string[]; tet?: string[] }
  careGuidance: { en: string[]; id: string[]; tet?: string[] }
  sustainablePractices: { en: string[]; id: string[]; tet?: string[] }
  dataSource: string
  referenceNotes: string
  verificationStatus: string
}

export interface CropMatchResult {
  crop: CropProfile
  category: SuitabilityCategory
  matchingFactors: string[]
  limitingFactors: string[]
  missingInformation: string[]
  possibleAdjustments: string[]
  suitabilityExplanation: string
  scoreForSorting: number
}

export interface LearningArticle {
  slug: string
  category: string
  readingMinutes: number
  title: { en: string; id: string; tet?: string }
  summary: { en: string; id: string; tet?: string }
  intro: { en: string; id: string; tet?: string }
  sections: Array<{
    heading: { en: string; id: string; tet?: string }
    body: { en: string; id: string; tet?: string }
  }>
  practicalExamples: { en: string[]; id: string[]; tet?: string[] }
  commonMistakes: { en: string[]; id: string[]; tet?: string[] }
  keyTakeaways: { en: string[]; id: string[]; tet?: string[] }
  glossary: Array<{
    term: string
    definition: { en: string; id: string; tet?: string }
  }>
  relatedSlugs: string[]
  referenceNote: string
  referenceStatus: string
  lastUpdated: string
}

export interface DemoScenario {
  id: string
  title: { en: string; id: string; tet?: string }
  description: { en: string; id: string; tet?: string }
  isDemo: boolean
  input: DiagnosisInput
}
