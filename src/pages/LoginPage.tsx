import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Eye, EyeOff, Info, ShieldCheck, Sparkles } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { LanguageToggle } from '@/components/shared/LanguageToggle'

export function LoginPage() {
  const { t } = useTranslation()
  const { enterDemoMode } = useApp()
  const navigate = useNavigate()
  const location = useLocation()
  const fromPath = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [remember, setRemember] = useState(true)
  const [entering, setEntering] = useState(false)

  const handleDemoEnter = async () => {
    setEntering(true)
    try {
      await enterDemoMode('beginner')
      toast.success('Demo Mode started — welcome, Soil Explorer!')
      navigate(fromPath === '/login' ? '/dashboard' : fromPath, { replace: true })
    } finally {
      setEntering(false)
    }
  }

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault()
    // Explicitly do NOT store real passwords or fake production login
    toast.info(t('auth.authDisabledToast'))
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-[var(--bg)] text-[var(--text)]">
      {/* Left Brand Story Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-[#173E2C] text-[#FBFAF5] p-10 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <Link to="/">
            <BrandLogo tone="light" />
          </Link>
        </div>

        <div className="relative z-10 space-y-6 max-w-md">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-xs font-semibold text-[#DCE6D5]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#C59A53]" aria-hidden="true" />
            Local-First Prototype • Zero Backend Needed
          </span>
          <h1 className="text-4xl font-extrabold font-heading leading-tight">
            Healthy plants begin beneath the surface.
          </h1>
          <p className="text-sm text-[#DCE6D5]/85 leading-relaxed">
            Explore soil assessments, plant symptom screenings, crop matching, and beginner-friendly education right in your browser — with honest data labels on every step.
          </p>
        </div>

        <div className="relative z-10 text-xs text-[#DCE6D5]/70 space-y-1">
          <p>Inspired by backyard vegetable gardening in Maliana, Timor-Leste.</p>
          <p>Demo records are simulated and stored strictly in your browser.</p>
        </div>
      </div>

      {/* Right Login Card */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="p-4 sm:p-6 flex items-center justify-between">
          <Link to="/" className="lg:hidden">
            <BrandLogo />
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <LanguageToggle />
            <Link
              to="/"
              className="text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] px-2 py-1"
            >
              {t('common.back')}
            </Link>
          </div>
        </div>

        <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
          <div className="w-full max-w-md space-y-6">
            <div className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading">
                {t('auth.welcomeTitle')}
              </h2>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {t('auth.welcomeSubtitle')}
              </p>
            </div>

            {/* Primary Demo Access Box */}
            <div className="rounded-2xl border-2 border-[#6F8B63]/45 bg-[var(--surface-accent)]/55 p-5 space-y-3">
              <div className="flex items-start gap-2.5">
                <Sparkles className="h-5 w-5 text-[#173E2C] dark:text-[#DCE6D5] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-1">
                  <p className="text-sm font-bold text-[var(--text)]">Instant Demo Access</p>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {t('auth.demoExplanation')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={entering}
                onClick={() => void handleDemoEnter()}
                data-testid="demo-login-btn"
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-4 py-3 text-sm font-bold hover:bg-[#102E21] disabled:opacity-60 transition-colors cursor-pointer"
              >
                {entering ? t('common.loading') : t('auth.continueDemo')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/onboarding"
                className="block text-center text-xs font-semibold text-[#173E2C] dark:text-[#DCE6D5] hover:underline"
              >
                Customize language &amp; experience first →
              </Link>
            </div>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-[var(--border)]" />
              <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Future Cloud Login (Disabled)
              </span>
              <div className="flex-grow border-t border-[var(--border)]" />
            </div>

            {/* Disabled Prototype Auth Form */}
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="flex items-start gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs text-[var(--text-muted)] leading-relaxed">
                <Info className="h-4 w-4 shrink-0 mt-0.5 text-[var(--info)]" aria-hidden="true" />
                <span>{t('auth.prototypeAuthNotice')}</span>
              </div>

              <div>
                <label htmlFor="login-email" className="block text-sm font-semibold mb-1.5">
                  {t('auth.email')}
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-semibold mb-1.5">
                  {t('auth.password')}
                </label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 pr-10 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="inline-flex items-center gap-2 text-[var(--text-muted)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remember}
                    onChange={(e) => setRemember(e.target.checked)}
                    className="rounded border-[var(--border)] accent-[#173E2C]"
                  />
                  {t('auth.rememberMe')}
                </label>
                <Link to="/register" className="font-semibold text-[var(--primary)] hover:underline">
                  {t('auth.createAccount')}
                </Link>
              </div>

              <button
                type="submit"
                className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-2.5 text-sm font-semibold text-[var(--text)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
              >
                {t('auth.signIn')}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}
