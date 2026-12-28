import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, ShieldAlert } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { LanguageToggle } from '@/components/shared/LanguageToggle'

export function RegisterPage() {
  const { t } = useTranslation()
  const { enterDemoMode } = useApp()
  const navigate = useNavigate()

  const handleStartDemo = async () => {
    await enterDemoMode('beginner')
    navigate('/dashboard', { replace: true })
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <header className="p-4 sm:p-6 flex items-center justify-between max-w-5xl w-full mx-auto">
        <Link to="/"><BrandLogo /></Link>
        <LanguageToggle />
      </header>
      <main className="flex-1 flex items-center justify-center p-4">
        <div className="card-surface max-w-lg w-full p-7 sm:p-9 space-y-5">
          <div className="h-12 w-12 rounded-2xl bg-[var(--surface-accent)] text-[var(--primary)] flex items-center justify-center">
            <ShieldAlert className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="text-2xl font-extrabold font-heading">{t('auth.registerTitle')}</h1>
          <p className="text-sm text-[var(--text-muted)] leading-relaxed">
            {t('auth.registerNote')}
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => void handleStartDemo()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-5 py-2.5 text-sm font-bold hover:bg-[#102E21] cursor-pointer"
            >
              {t('auth.continueDemo')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <Link
              to="/login"
              className="inline-flex items-center rounded-xl border border-[var(--border)] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--surface-muted)]"
            >
              {t('common.back')}
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
