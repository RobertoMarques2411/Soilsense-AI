import type { DemoSession, LanguageCode, UserPreference } from '@/domain/models'
import { DemoSessionSchema, UserPreferenceSchema } from '@/domain/validation/schemas'
import { safeLocalGet, safeLocalRemove, safeLocalSet } from '@/services/storage/storageService'
import { generateId } from '@/lib/utils'

const SESSION_KEY = 'soilsense_session_v1'
const PREFS_KEY = 'soilsense_preferences_v1'

export const DEFAULT_PREFERENCES: UserPreference = {
  version: 1,
  language: 'en',
  theme: 'light',
  favoriteCropIds: ['tomato', 'chili'],
  bookmarkedArticleSlugs: ['what-is-soil-health'],
  readArticleSlugs: [],
  scoringWeights: {
    chemical: 0.4,
    physical: 0.35,
    biological: 0.25,
  },
}

// In-memory backup if localStorage is blocked/corrupted
let memorySession: DemoSession | null = null
let memoryPrefs: UserPreference = { ...DEFAULT_PREFERENCES }

export function createDemoSession(language: LanguageCode = 'en', experienceLevel: DemoSession['user']['experienceLevel'] = 'beginner'): DemoSession {
  const now = new Date()
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
  return {
    version: 1,
    sessionId: generateId('sess'),
    user: {
      id: 'demo-explorer',
      displayName: 'Soil Explorer',
      role: 'demo_visitor',
      experienceLevel,
      language,
      isDemo: true,
    },
    mode: 'demo',
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    onboardingCompleted: true,
  }
}

export function loadValidatedSession(): DemoSession | null {
  const raw = safeLocalGet(SESSION_KEY)
  if (!raw) return memorySession
  try {
    const parsed: unknown = JSON.parse(raw)
    const validated = DemoSessionSchema.safeParse(parsed)
    if (!validated.success) {
      safeLocalRemove(SESSION_KEY)
      return null
    }
    const session = validated.data
    if (session.mode !== 'demo') return null
    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      safeLocalRemove(SESSION_KEY)
      return null
    }
    memorySession = session
    return session
  } catch {
    safeLocalRemove(SESSION_KEY)
    return null
  }
}

export function persistSession(session: DemoSession | null): void {
  memorySession = session
  if (!session) {
    safeLocalRemove(SESSION_KEY)
    return
  }
  safeLocalSet(SESSION_KEY, JSON.stringify(session))
}

export function loadValidatedPreferences(): UserPreference {
  const raw = safeLocalGet(PREFS_KEY)
  if (!raw) return memoryPrefs
  try {
    const parsed: unknown = JSON.parse(raw)
    const validated = UserPreferenceSchema.safeParse(parsed)
    if (!validated.success) {
      safeLocalRemove(PREFS_KEY)
      return { ...DEFAULT_PREFERENCES }
    }
    memoryPrefs = validated.data
    return validated.data
  } catch {
    safeLocalRemove(PREFS_KEY)
    return { ...DEFAULT_PREFERENCES }
  }
}

export function persistPreferences(prefs: UserPreference): void {
  memoryPrefs = prefs
  safeLocalSet(PREFS_KEY, JSON.stringify(prefs))
}
