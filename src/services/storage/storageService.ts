import Dexie, { type Table } from 'dexie'
import type {
  ActionPlan,
  AssistantConversation,
  DiagnosisResult,
  Garden,
  GardenEvent,
  SoilAssessment,
  StorageHealth,
} from '@/domain/models'
import {
  buildDemoActionPlans,
  buildDemoAssessments,
  buildDemoDiagnoses,
  buildDemoEvents,
  buildDemoGardens,
} from '@/data/demo'

class SoilSenseDatabase extends Dexie {
  gardens!: Table<Garden, string>
  assessments!: Table<SoilAssessment, string>
  diagnoses!: Table<DiagnosisResult, string>
  actionPlans!: Table<ActionPlan, string>
  events!: Table<GardenEvent, string>
  conversations!: Table<AssistantConversation, string>

  constructor() {
    super('soilsense_ai_db_v1')
    this.version(1).stores({
      gardens: 'id, archived, isDemo, updatedAt',
      assessments: 'id, gardenId, createdAt, isDemo',
      diagnoses: 'id, gardenId, createdAt, isDemo',
      actionPlans: 'id, gardenId, sourceId, updatedAt, isDemo',
      events: 'id, gardenId, date, type',
      conversations: 'id, updatedAt',
    })
  }
}

// Graceful in-memory fallback when IndexedDB is unavailable (private browsing / restricted environment)
interface MemoryStore {
  gardens: Map<string, Garden>
  assessments: Map<string, SoilAssessment>
  diagnoses: Map<string, DiagnosisResult>
  actionPlans: Map<string, ActionPlan>
  events: Map<string, GardenEvent>
  conversations: Map<string, AssistantConversation>
}

const memoryStore: MemoryStore = {
  gardens: new Map(),
  assessments: new Map(),
  diagnoses: new Map(),
  actionPlans: new Map(),
  events: new Map(),
  conversations: new Map(),
}

let dbInstance: SoilSenseDatabase | null = null
let storageHealth: StorageHealth = {
  indexedDbAvailable: false,
  localStorageAvailable: false,
  mode: 'memory_fallback',
}

function checkLocalStorage(): boolean {
  try {
    const key = '__soilsense_probe__'
    window.localStorage.setItem(key, '1')
    window.localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function safeLocalGet(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

export function safeLocalSet(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function safeLocalRemove(key: string): boolean {
  try {
    window.localStorage.removeItem(key)
    return true
  } catch {
    return false
  }
}

async function getDb(): Promise<SoilSenseDatabase | null> {
  if (dbInstance) return dbInstance
  storageHealth.localStorageAvailable = checkLocalStorage()
  try {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      storageHealth = {
        indexedDbAvailable: false,
        localStorageAvailable: storageHealth.localStorageAvailable,
        mode: 'memory_fallback',
        lastError: 'IndexedDB is not supported in this environment.',
      }
      return null
    }
    const candidate = new SoilSenseDatabase()
    await candidate.open()
    dbInstance = candidate
    storageHealth = {
      indexedDbAvailable: true,
      localStorageAvailable: storageHealth.localStorageAvailable,
      mode: 'indexeddb',
    }
    return dbInstance
  } catch (err) {
    storageHealth = {
      indexedDbAvailable: false,
      localStorageAvailable: storageHealth.localStorageAvailable,
      mode: 'memory_fallback',
      lastError: err instanceof Error ? err.message : 'Unable to open IndexedDB.',
    }
    return null
  }
}

export function getStorageHealth(): StorageHealth {
  return { ...storageHealth }
}

export interface SnapshotData {
  gardens: Garden[]
  assessments: SoilAssessment[]
  diagnoses: DiagnosisResult[]
  actionPlans: ActionPlan[]
  events: GardenEvent[]
  conversations: AssistantConversation[]
}

export async function loadAllData(): Promise<SnapshotData> {
  const db = await getDb()
  if (!db) {
    return {
      gardens: Array.from(memoryStore.gardens.values()),
      assessments: Array.from(memoryStore.assessments.values()),
      diagnoses: Array.from(memoryStore.diagnoses.values()),
      actionPlans: Array.from(memoryStore.actionPlans.values()),
      events: Array.from(memoryStore.events.values()),
      conversations: Array.from(memoryStore.conversations.values()),
    }
  }
  const [gardens, assessments, diagnoses, actionPlans, events, conversations] = await Promise.all([
    db.gardens.toArray(),
    db.assessments.toArray(),
    db.diagnoses.toArray(),
    db.actionPlans.toArray(),
    db.events.toArray(),
    db.conversations.toArray(),
  ])
  return { gardens, assessments, diagnoses, actionPlans, events, conversations }
}

export async function seedDemoDataIfEmpty(): Promise<SnapshotData> {
  const current = await loadAllData()
  if (current.gardens.length > 0) {
    return current
  }
  return resetDemoData()
}

export async function resetDemoData(): Promise<SnapshotData> {
  const gardens = buildDemoGardens()
  const assessments = buildDemoAssessments()
  const diagnoses = buildDemoDiagnoses()
  const actionPlans = buildDemoActionPlans()
  const events = buildDemoEvents()
  const conversations: AssistantConversation[] = []

  const db = await getDb()
  if (!db) {
    memoryStore.gardens = new Map(gardens.map((x) => [x.id, x]))
    memoryStore.assessments = new Map(assessments.map((x) => [x.id, x]))
    memoryStore.diagnoses = new Map(diagnoses.map((x) => [x.id, x]))
    memoryStore.actionPlans = new Map(actionPlans.map((x) => [x.id, x]))
    memoryStore.events = new Map(events.map((x) => [x.id, x]))
    memoryStore.conversations = new Map()
  } else {
    await db.transaction(
      'rw',
      [db.gardens, db.assessments, db.diagnoses, db.actionPlans, db.events, db.conversations],
      async () => {
        await Promise.all([
          db.gardens.clear(),
          db.assessments.clear(),
          db.diagnoses.clear(),
          db.actionPlans.clear(),
          db.events.clear(),
          db.conversations.clear(),
        ])
        await Promise.all([
          db.gardens.bulkPut(gardens),
          db.assessments.bulkPut(assessments),
          db.diagnoses.bulkPut(diagnoses),
          db.actionPlans.bulkPut(actionPlans),
          db.events.bulkPut(events),
        ])
      },
    )
  }

  return { gardens, assessments, diagnoses, actionPlans, events, conversations }
}

export async function clearAllLocalData(): Promise<void> {
  memoryStore.gardens.clear()
  memoryStore.assessments.clear()
  memoryStore.diagnoses.clear()
  memoryStore.actionPlans.clear()
  memoryStore.events.clear()
  memoryStore.conversations.clear()

  const db = await getDb()
  if (db) {
    await db.transaction(
      'rw',
      [db.gardens, db.assessments, db.diagnoses, db.actionPlans, db.events, db.conversations],
      async () => {
        await Promise.all([
          db.gardens.clear(),
          db.assessments.clear(),
          db.diagnoses.clear(),
          db.actionPlans.clear(),
          db.events.clear(),
          db.conversations.clear(),
        ])
      },
    )
  }
}

export async function saveGarden(garden: Garden): Promise<void> {
  memoryStore.gardens.set(garden.id, garden)
  const db = await getDb()
  if (db) await db.gardens.put(garden)
}

export async function deleteGardenById(gardenId: string): Promise<void> {
  memoryStore.gardens.delete(gardenId)
  const db = await getDb()
  if (db) await db.gardens.delete(gardenId)
}

export async function saveAssessment(assessment: SoilAssessment): Promise<void> {
  memoryStore.assessments.set(assessment.id, assessment)
  const db = await getDb()
  if (db) await db.assessments.put(assessment)
}

export async function saveDiagnosis(diagnosis: DiagnosisResult): Promise<void> {
  memoryStore.diagnoses.set(diagnosis.id, diagnosis)
  const db = await getDb()
  if (db) await db.diagnoses.put(diagnosis)
}

export async function saveActionPlan(plan: ActionPlan): Promise<void> {
  memoryStore.actionPlans.set(plan.id, plan)
  const db = await getDb()
  if (db) await db.actionPlans.put(plan)
}

export async function deleteActionPlanById(planId: string): Promise<void> {
  memoryStore.actionPlans.delete(planId)
  const db = await getDb()
  if (db) await db.actionPlans.delete(planId)
}

export async function saveEvent(event: GardenEvent): Promise<void> {
  memoryStore.events.set(event.id, event)
  const db = await getDb()
  if (db) await db.events.put(event)
}

export async function saveConversation(conversation: AssistantConversation): Promise<void> {
  memoryStore.conversations.set(conversation.id, conversation)
  const db = await getDb()
  if (db) await db.conversations.put(conversation)
}
