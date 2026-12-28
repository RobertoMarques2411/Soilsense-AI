import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type {
  ActionPlan,
  AssistantConversation,
  DemoSession,
  DiagnosisResult,
  Garden,
  GardenEvent,
  LanguageCode,
  SoilAssessment,
  StorageHealth,
  ThemeMode,
  UserPreference,
} from '@/domain/models'
import {
  clearAllLocalData,
  deleteActionPlanById,
  deleteGardenById,
  getStorageHealth,
  resetDemoData as resetDbDemoData,
  saveActionPlan,
  saveAssessment,
  saveConversation,
  saveDiagnosis,
  saveEvent,
  saveGarden,
  seedDemoDataIfEmpty,
} from '@/services/storage/storageService'
import {
  createDemoSession,
  loadValidatedPreferences,
  loadValidatedSession,
  persistPreferences,
  persistSession,
} from '@/services/session/sessionService'
import { generateId } from '@/lib/utils'

interface AppContextValue {
  // Session
  session: DemoSession | null
  sessionReady: boolean
  isAuthenticated: boolean
  enterDemoMode: (experienceLevel?: DemoSession['user']['experienceLevel']) => Promise<void>
  logout: () => void

  // Preferences
  preferences: UserPreference
  setLanguage: (lang: LanguageCode) => void
  setTheme: (theme: ThemeMode) => void
  toggleFavoriteCrop: (cropId: string) => void
  toggleBookmarkArticle: (slug: string) => void
  markArticleRead: (slug: string) => void
  setScoringWeights: (weights: UserPreference['scoringWeights']) => void

  // Data
  dataLoading: boolean
  storageHealth: StorageHealth
  isOnline: boolean
  gardens: Garden[]
  assessments: SoilAssessment[]
  diagnoses: DiagnosisResult[]
  actionPlans: ActionPlan[]
  events: GardenEvent[]
  conversations: AssistantConversation[]

  // Mutations
  upsertGarden: (garden: Garden) => Promise<void>
  removeGarden: (gardenId: string) => Promise<void>
  addAssessment: (assessment: SoilAssessment) => Promise<void>
  addDiagnosis: (diagnosis: DiagnosisResult) => Promise<void>
  upsertActionPlan: (plan: ActionPlan) => Promise<void>
  removeActionPlan: (planId: string) => Promise<void>
  addEvent: (event: GardenEvent) => Promise<void>
  upsertConversation: (conv: AssistantConversation) => Promise<void>
  resetDemoData: () => Promise<void>
  clearAllData: () => Promise<void>
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: React.ReactNode }) {
  const { i18n } = useTranslation()
  const [session, setSession] = useState<DemoSession | null>(null)
  const [sessionReady, setSessionReady] = useState(false)
  const [preferences, setPreferences] = useState<UserPreference>(() => loadValidatedPreferences())
  const [dataLoading, setDataLoading] = useState(true)
  const [storageHealth, setStorageHealth] = useState<StorageHealth>({
    indexedDbAvailable: true,
    localStorageAvailable: true,
    mode: 'indexeddb',
  })
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  )

  const [gardens, setGardens] = useState<Garden[]>([])
  const [assessments, setAssessments] = useState<SoilAssessment[]>([])
  const [diagnoses, setDiagnoses] = useState<DiagnosisResult[]>([])
  const [actionPlans, setActionPlans] = useState<ActionPlan[]>([])
  const [events, setEvents] = useState<GardenEvent[]>([])
  const [conversations, setConversations] = useState<AssistantConversation[]>([])

  // Apply theme class to document root
  useEffect(() => {
    const root = document.documentElement
    if (preferences.theme === 'dark') {
      root.classList.add('dark')
    } else {
      root.classList.remove('dark')
    }
  }, [preferences.theme])

  // Sync i18n language
  useEffect(() => {
    if (i18n.language !== preferences.language) {
      void i18n.changeLanguage(preferences.language)
    }
    document.documentElement.lang = preferences.language
  }, [i18n, preferences.language])

  // Track online/offline status
  useEffect(() => {
    const onOnline = () => setIsOnline(true)
    const onOffline = () => setIsOnline(false)
    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
    }
  }, [])

  // Safe startup: validate session + seed demo data in storage
  useEffect(() => {
    let active = true
    const init = async () => {
      const existingSession = loadValidatedSession()
      if (active) {
        setSession(existingSession)
        setSessionReady(true)
      }
      try {
        const snapshot = await seedDemoDataIfEmpty()
        if (!active) return
        setGardens(snapshot.gardens)
        setAssessments(snapshot.assessments)
        setDiagnoses(snapshot.diagnoses)
        setActionPlans(snapshot.actionPlans)
        setEvents(snapshot.events)
        setConversations(snapshot.conversations)
        setStorageHealth(getStorageHealth())
      } catch (err) {
        console.error('Failed to initialize local storage:', err)
        if (active) setStorageHealth(getStorageHealth())
      } finally {
        if (active) setDataLoading(false)
      }
    }
    void init()
    return () => {
      active = false
    }
  }, [])

  const updatePreferences = useCallback((updater: (prev: UserPreference) => UserPreference) => {
    setPreferences((prev) => {
      const next = updater(prev)
      persistPreferences(next)
      return next
    })
  }, [])

  const enterDemoMode = useCallback(
    async (experienceLevel: DemoSession['user']['experienceLevel'] = 'beginner') => {
      const newSession = createDemoSession(preferences.language, experienceLevel)
      persistSession(newSession)
      setSession(newSession)
      if (gardens.length === 0) {
        const snapshot = await seedDemoDataIfEmpty()
        setGardens(snapshot.gardens)
        setAssessments(snapshot.assessments)
        setDiagnoses(snapshot.diagnoses)
        setActionPlans(snapshot.actionPlans)
        setEvents(snapshot.events)
        setConversations(snapshot.conversations)
      }
    },
    [gardens.length, preferences.language],
  )

  const logout = useCallback(() => {
    persistSession(null)
    setSession(null)
  }, [])

  const setLanguage = useCallback(
    (lang: LanguageCode) => updatePreferences((prev) => ({ ...prev, language: lang })),
    [updatePreferences],
  )

  const setTheme = useCallback(
    (theme: ThemeMode) => updatePreferences((prev) => ({ ...prev, theme })),
    [updatePreferences],
  )

  const toggleFavoriteCrop = useCallback(
    (cropId: string) =>
      updatePreferences((prev) => {
        const exists = prev.favoriteCropIds.includes(cropId)
        return {
          ...prev,
          favoriteCropIds: exists
            ? prev.favoriteCropIds.filter((id) => id !== cropId)
            : [...prev.favoriteCropIds, cropId],
        }
      }),
    [updatePreferences],
  )

  const toggleBookmarkArticle = useCallback(
    (slug: string) =>
      updatePreferences((prev) => {
        const exists = prev.bookmarkedArticleSlugs.includes(slug)
        return {
          ...prev,
          bookmarkedArticleSlugs: exists
            ? prev.bookmarkedArticleSlugs.filter((s) => s !== slug)
            : [...prev.bookmarkedArticleSlugs, slug],
        }
      }),
    [updatePreferences],
  )

  const markArticleRead = useCallback(
    (slug: string) =>
      updatePreferences((prev) =>
        prev.readArticleSlugs.includes(slug)
          ? prev
          : { ...prev, readArticleSlugs: [...prev.readArticleSlugs, slug] },
      ),
    [updatePreferences],
  )

  const setScoringWeights = useCallback(
    (weights: UserPreference['scoringWeights']) =>
      updatePreferences((prev) => ({ ...prev, scoringWeights: weights })),
    [updatePreferences],
  )

  const upsertGarden = useCallback(async (garden: Garden) => {
    await saveGarden(garden)
    setGardens((prev) => {
      const idx = prev.findIndex((g) => g.id === garden.id)
      if (idx === -1) return [garden, ...prev]
      const copy = [...prev]
      copy[idx] = garden
      return copy
    })
  }, [])

  const removeGarden = useCallback(async (gardenId: string) => {
    await deleteGardenById(gardenId)
    setGardens((prev) => prev.filter((g) => g.id !== gardenId))
  }, [])

  const addEvent = useCallback(async (event: GardenEvent) => {
    await saveEvent(event)
    setEvents((prev) => [event, ...prev])
  }, [])

  const addAssessment = useCallback(
    async (assessment: SoilAssessment) => {
      await saveAssessment(assessment)
      setAssessments((prev) => [assessment, ...prev])
      await addEvent({
        id: generateId('ev'),
        gardenId: assessment.gardenId,
        type: 'assessment',
        title: `Soil Assessment — ${assessment.cropName || 'General'}`,
        description: assessment.result.explanation,
        date: assessment.createdAt,
        relatedId: assessment.id,
        dataSource: assessment.isDemo ? 'demo_data' : 'calculated',
        isDemo: assessment.isDemo,
      })
    },
    [addEvent],
  )

  const addDiagnosis = useCallback(
    async (diagnosis: DiagnosisResult) => {
      await saveDiagnosis(diagnosis)
      setDiagnoses((prev) => [diagnosis, ...prev])
      await addEvent({
        id: generateId('ev'),
        gardenId: diagnosis.gardenId,
        type: 'diagnosis',
        title: diagnosis.title,
        description: diagnosis.summary,
        date: diagnosis.createdAt,
        relatedId: diagnosis.id,
        dataSource: 'rule_based',
        isDemo: diagnosis.isDemo,
      })
    },
    [addEvent],
  )

  const upsertActionPlan = useCallback(async (plan: ActionPlan) => {
    await saveActionPlan(plan)
    setActionPlans((prev) => {
      const idx = prev.findIndex((p) => p.id === plan.id)
      if (idx === -1) return [plan, ...prev]
      const copy = [...prev]
      copy[idx] = plan
      return copy
    })
  }, [])

  const removeActionPlan = useCallback(async (planId: string) => {
    await deleteActionPlanById(planId)
    setActionPlans((prev) => prev.filter((p) => p.id !== planId))
  }, [])

  const upsertConversation = useCallback(async (conv: AssistantConversation) => {
    await saveConversation(conv)
    setConversations((prev) => {
      const idx = prev.findIndex((c) => c.id === conv.id)
      if (idx === -1) return [conv, ...prev]
      const copy = [...prev]
      copy[idx] = conv
      return copy
    })
  }, [])

  const resetDemoData = useCallback(async () => {
    const snapshot = await resetDbDemoData()
    setGardens(snapshot.gardens)
    setAssessments(snapshot.assessments)
    setDiagnoses(snapshot.diagnoses)
    setActionPlans(snapshot.actionPlans)
    setEvents(snapshot.events)
    setConversations(snapshot.conversations)
    setStorageHealth(getStorageHealth())
  }, [])

  const clearAllData = useCallback(async () => {
    await clearAllLocalData()
    setGardens([])
    setAssessments([])
    setDiagnoses([])
    setActionPlans([])
    setEvents([])
    setConversations([])
  }, [])

  const value = useMemo<AppContextValue>(
    () => ({
      session,
      sessionReady,
      isAuthenticated: Boolean(session && session.mode === 'demo'),
      enterDemoMode,
      logout,
      preferences,
      setLanguage,
      setTheme,
      toggleFavoriteCrop,
      toggleBookmarkArticle,
      markArticleRead,
      setScoringWeights,
      dataLoading,
      storageHealth,
      isOnline,
      gardens,
      assessments,
      diagnoses,
      actionPlans,
      events,
      conversations,
      upsertGarden,
      removeGarden,
      addAssessment,
      addDiagnosis,
      upsertActionPlan,
      removeActionPlan,
      addEvent,
      upsertConversation,
      resetDemoData,
      clearAllData,
    }),
    [
      session,
      sessionReady,
      enterDemoMode,
      logout,
      preferences,
      setLanguage,
      setTheme,
      toggleFavoriteCrop,
      toggleBookmarkArticle,
      markArticleRead,
      setScoringWeights,
      dataLoading,
      storageHealth,
      isOnline,
      gardens,
      assessments,
      diagnoses,
      actionPlans,
      events,
      conversations,
      upsertGarden,
      removeGarden,
      addAssessment,
      addDiagnosis,
      upsertActionPlan,
      removeActionPlan,
      addEvent,
      upsertConversation,
      resetDemoData,
      clearAllData,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext)
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider')
  }
  return ctx
}
