import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Database, Moon, RotateCcw, Sun, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { ConfirmDialog } from '@/components/shared/ConfirmDialog'
import { PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { cn } from '@/lib/utils'

export function SettingsPage() {
  const { t } = useTranslation()
  const {
    preferences,
    setLanguage,
    setTheme,
    setScoringWeights,
    storageHealth,
    resetDemoData,
    clearAllData,
  } = useApp()

  const [chemW, setChemW] = useState(Math.round(preferences.scoringWeights.chemical * 100))
  const [physW, setPhysW] = useState(Math.round(preferences.scoringWeights.physical * 100))
  const [bioW, setBioW] = useState(Math.round(preferences.scoringWeights.biological * 100))
  const [confirmReset, setConfirmReset] = useState(false)
  const [confirmClear, setConfirmClear] = useState(false)

  const handleSaveWeights = () => {
    const sum = chemW + physW + bioW
    if (sum <= 0) {
      toast.error('Weights must add up to more than 0.')
      return
    }
    setScoringWeights({
      chemical: Number((chemW / sum).toFixed(2)),
      physical: Number((physW / sum).toFixed(2)),
      biological: Number((bioW / sum).toFixed(2)),
    })
    toast.success('Illustrative scoring weights updated for future assessments.')
  }

  const handleReset = async () => {
    await resetDemoData()
    setConfirmReset(false)
    toast.success('Demo dataset restored.')
  }

  const handleClear = async () => {
    await clearAllData()
    setConfirmClear(false)
    toast.success('All local browser data cleared.')
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader title={t('settings.title')} description={t('settings.subtitle')} />

      {/* Language & Theme */}
      <section className="card-surface p-6 space-y-5">
        <div className="space-y-2.5">
          <h2 className="font-heading font-bold text-base">{t('settings.language')}</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { code: 'en' as const, label: 'English' },
              { code: 'id' as const, label: 'Bahasa Indonesia' },
            ].map((lang) => (
              <button
                key={lang.code}
                type="button"
                onClick={() => setLanguage(lang.code)}
                className={cn(
                  'rounded-xl border px-4 py-3 text-sm font-semibold text-left cursor-pointer',
                  preferences.language === lang.code
                    ? 'border-[var(--primary)] bg-[var(--surface-accent)]/60'
                    : 'border-[var(--border)] bg-[var(--surface)]',
                )}
              >
                {lang.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--text-muted)]">{t('settings.tetumNote')}</p>
        </div>

        <div className="space-y-2.5 pt-4 border-t border-[var(--border)]">
          <h2 className="font-heading font-bold text-base">{t('settings.theme')}</h2>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold cursor-pointer',
                preferences.theme === 'light'
                  ? 'border-[var(--primary)] bg-[var(--surface-accent)]/60'
                  : 'border-[var(--border)] bg-[var(--surface)]',
              )}
            >
              <Sun className="h-4 w-4" /> {t('settings.light')}
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold cursor-pointer',
                preferences.theme === 'dark'
                  ? 'border-[var(--primary)] bg-[var(--surface-accent)]/60'
                  : 'border-[var(--border)] bg-[var(--surface)]',
              )}
            >
              <Moon className="h-4 w-4" /> {t('settings.dark')}
            </button>
          </div>
        </div>
      </section>

      {/* Scoring Weights */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="font-heading font-bold text-base">{t('settings.scoringWeights')}</h2>
        <p className="text-xs text-[var(--text-muted)]">{t('settings.scoringWeightsNote')}</p>
        <div className="grid sm:grid-cols-3 gap-4">
          {[
            { label: 'Chemical %', val: chemW, set: setChemW },
            { label: 'Physical %', val: physW, set: setPhysW },
            { label: 'Biological %', val: bioW, set: setBioW },
          ].map((w) => (
            <div key={w.label}>
              <label className="text-xs font-bold block mb-1">{w.label}</label>
              <input
                type="number"
                min={0}
                max={100}
                value={w.val}
                onChange={(e) => w.set(Number(e.target.value) || 0)}
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
              />
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={handleSaveWeights}
          className="rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-2 text-xs font-bold cursor-pointer"
        >
          Save Weights
        </button>
      </section>

      {/* Storage Status & Reset */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-heading font-bold text-base inline-flex items-center gap-2">
            <Database className="h-4 w-4 text-[var(--sage)]" /> {t('settings.storageStatus')}
          </h2>
          <StatusChip tone={storageHealth.mode === 'indexeddb' ? 'success' : 'warning'}>
            {storageHealth.mode === 'indexeddb' ? 'IndexedDB Active' : 'Memory Fallback'}
          </StatusChip>
        </div>

        <div className="space-y-3 pt-2 border-t border-[var(--border)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold">{t('settings.resetDemo')}</p>
              <p className="text-xs text-[var(--text-muted)]">{t('settings.resetDemoDesc')}</p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs font-semibold hover:bg-[var(--surface-muted)] shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Reset Demo
            </button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-[var(--border)]">
            <div>
              <p className="text-sm font-bold text-[#B54D43]">{t('settings.clearAll')}</p>
              <p className="text-xs text-[var(--text-muted)]">{t('settings.clearAllDesc')}</p>
            </div>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 text-[#B54D43] px-3.5 py-2 text-xs font-semibold hover:bg-red-50 shrink-0 cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" /> Clear Data
            </button>
          </div>
        </div>
      </section>

      <ConfirmDialog
        open={confirmReset}
        title="Reset demo data?"
        description="This restores the original 4 simulated demo gardens, assessments, diagnoses, and action plan. Custom edits will be replaced."
        confirmLabel="Reset Demo Data"
        onConfirm={() => void handleReset()}
        onCancel={() => setConfirmReset(false)}
      />

      <ConfirmDialog
        open={confirmClear}
        title="Clear all local data?"
        description="All gardens, assessments, diagnoses, and action plans stored in this browser will be deleted. You can reload demo data later from Settings."
        confirmLabel="Clear All Data"
        destructive
        onConfirm={() => void handleClear()}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  )
}
