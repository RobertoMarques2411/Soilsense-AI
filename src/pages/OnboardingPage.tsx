import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Sprout } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { LanguageToggle } from '@/components/shared/LanguageToggle'
import type { DemoSession } from '@/domain/models'
import { cn } from '@/lib/utils'

export function OnboardingPage() {
  const { t } = useTranslation()
  const { enterDemoMode, preferences, setLanguage } = useApp()
  const navigate = useNavigate()
  const [level, setLevel] = useState<DemoSession['user']['experienceLevel']>('beginner')

  const handleFinish = async () => {
    await enterDemoMode(level)
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <header className="p-4 sm:p-6 flex items-center justify-between max-w-5xl w-full mx-auto">
        <Link to="/"><BrandLogo /></Link>
        <LanguageToggle />
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="card-surface max-w-xl w-full p-7 sm:p-9 space-y-6">
          <div className="space-y-2">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--surface-accent)] text-[var(--primary)]">
              <Sprout className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-heading">
              {t('auth.onboardingTitle')}
            </h1>
            <p className="text-sm text-[var(--text-muted)]">{t('auth.onboardingSubtitle')}</p>
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-bold block">{t('settings.language')}</label>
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
                    'rounded-xl border px-4 py-3 text-sm font-semibold text-left transition-colors cursor-pointer',
                    preferences.language === lang.code
                      ? 'border-[var(--primary)] bg-[var(--surface-accent)]/60 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]',
                  )}
                >
                  {lang.label}
                </button>
              ))}
            </div>
            <p className="text-xs text-[var(--text-muted)]">{t('settings.tetumNote')}</p>
          </div>

          <div className="space-y-2.5">
            <label className="text-sm font-bold block">{t('auth.experienceLevel')}</label>
            <div className="grid sm:grid-cols-3 gap-3">
              {(['beginner', 'intermediate', 'experienced'] as const).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setLevel(opt)}
                  className={cn(
                    'rounded-xl border px-4 py-3 text-sm font-semibold transition-colors cursor-pointer',
                    level === opt
                      ? 'border-[var(--primary)] bg-[var(--surface-accent)]/60 text-[var(--text)]'
                      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]',
                  )}
                >
                  {t(`auth.${opt}`)}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleFinish()}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-5 py-3 text-sm font-bold hover:bg-[#102E21] cursor-pointer"
          >
            {t('auth.enterDashboard')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </main>
    </div>
  )
}
