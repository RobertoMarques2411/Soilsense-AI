import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Activity,
  BookOpen,
  CheckSquare,
  FlaskConical,
  HelpCircle,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Moon,
  Settings,
  ShieldCheck,
  Sprout,
  Stethoscope,
  Sun,
  Trees,
  WifiOff,
  X,
  HardDrive,
} from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { LanguageToggle } from '@/components/shared/LanguageToggle'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary'
import { cn } from '@/lib/utils'

interface NavItem {
  to: string
  labelKey: string
  icon: typeof LayoutDashboard
}

const PRIMARY_NAV: NavItem[] = [
  { to: '/dashboard', labelKey: 'nav.overview', icon: LayoutDashboard },
  { to: '/gardens', labelKey: 'nav.gardens', icon: Trees },
  { to: '/soil-analysis', labelKey: 'nav.soilAnalysis', icon: FlaskConical },
  { to: '/diagnosis', labelKey: 'nav.diagnosis', icon: Stethoscope },
  { to: '/crops', labelKey: 'nav.crops', icon: Sprout },
  { to: '/action-plans', labelKey: 'nav.actionPlans', icon: CheckSquare },
  { to: '/assistant', labelKey: 'nav.assistant', icon: MessageSquareText },
  { to: '/learn', labelKey: 'nav.learn', icon: BookOpen },
  { to: '/history', labelKey: 'nav.history', icon: History },
]

const SECONDARY_NAV: NavItem[] = [
  { to: '/transparency', labelKey: 'nav.transparency', icon: ShieldCheck },
  { to: '/settings', labelKey: 'nav.settings', icon: Settings },
  { to: '/help', labelKey: 'nav.help', icon: HelpCircle },
]

export function AppLayout() {
  const { t } = useTranslation()
  const { session, preferences, setTheme, logout, isOnline, storageHealth, actionPlans } = useApp()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()

  const openTaskCount = actionPlans.reduce(
    (sum, p) => sum + p.tasks.filter((task) => !task.completed).length,
    0,
  )

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  const renderNavLinks = (onClick?: () => void) => (
    <div className="flex flex-col gap-6 flex-1 overflow-y-auto px-3 py-4">
      <nav aria-label="Primary navigation" className="space-y-1">
        {PRIMARY_NAV.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClick}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-[#DCE6D5]/20 text-[#FBFAF5] font-semibold border border-[#6F8B63]/40'
                    : 'text-[#DCE6D5]/80 hover:bg-white/8 hover:text-white border border-transparent',
                )
              }
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate flex-1">{t(item.labelKey)}</span>
              {item.to === '/action-plans' && openTaskCount > 0 && (
                <span className="rounded-full bg-[#C59A53] text-[#102E21] px-1.5 py-0.5 text-[10px] font-bold">
                  {openTaskCount}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <div className="border-t border-white/10 pt-4">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#DCE6D5]/50">
          System & Trust
        </p>
        <nav aria-label="Secondary navigation" className="space-y-1">
          {SECONDARY_NAV.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClick}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#DCE6D5]/20 text-[#FBFAF5] font-semibold border border-[#6F8B63]/40'
                      : 'text-[#DCE6D5]/75 hover:bg-white/8 hover:text-white border border-transparent',
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{t(item.labelKey)}</span>
              </NavLink>
            )
          })}
        </nav>
      </div>
    </div>
  )

  const currentSegment = location.pathname.split('/').filter(Boolean)[0] ?? 'dashboard'
  const breadcrumbLabel =
    currentSegment === 'dashboard'
      ? t('nav.overview')
      : currentSegment === 'soil-analysis'
        ? t('nav.soilAnalysis')
        : currentSegment === 'action-plans'
          ? t('nav.actionPlans')
          : currentSegment.charAt(0).toUpperCase() + currentSegment.slice(1)

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      <a href="#main-content" className="skip-link">
        {t('app.skipToContent')}
      </a>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 bg-[#173E2C] text-[#FBFAF5] border-r border-[#102E21] no-print z-30">
        <div className="px-4 py-5 border-b border-white/10">
          <Link to="/" className="focus-visible:outline-none">
            <BrandLogo tone="light" />
          </Link>
        </div>

        {renderNavLinks()}

        <div className="p-3 border-t border-white/10 space-y-2">
          <div className="rounded-xl bg-[#102E21] px-3 py-2.5 flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-full bg-[#C59A53]/25 text-[#C59A53] flex items-center justify-center font-bold text-xs shrink-0">
              SE
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#FBFAF5] truncate">
                {session?.user.displayName ?? 'Soil Explorer'}
              </p>
              <p className="text-[11px] text-[#DCE6D5]/70 truncate">
                {t('app.demoBadge')}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-[#DCE6D5]/85 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            {t('nav.logout')}
          </button>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-black/55 backdrop-blur-[1px]"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="fixed inset-y-0 left-0 w-72 max-w-[85vw] bg-[#173E2C] text-[#FBFAF5] flex flex-col shadow-xl">
            <div className="px-4 py-4 border-b border-white/10 flex items-center justify-between">
              <BrandLogo tone="light" />
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-[#DCE6D5] hover:bg-white/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {renderNavLinks(() => setMobileMenuOpen(false))}
            <div className="p-3 border-t border-white/10">
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm font-semibold text-white cursor-pointer"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {t('nav.logout')}
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Bar */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)]/92 backdrop-blur-md px-4 sm:px-6 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-xl border border-[var(--border)] p-2 text-[var(--text)] hover:bg-[var(--surface-muted)] cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
              <Link
                to="/dashboard"
                className="text-[var(--text-muted)] hover:text-[var(--text)] hidden sm:inline truncate"
              >
                SoilSense AI
              </Link>
              <span className="text-[var(--text-muted)] hidden sm:inline">/</span>
              <span className="font-semibold text-[var(--text)] truncate">{breadcrumbLabel}</span>
            </nav>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <DataSourceBadge source="demo_data" className="hidden sm:inline-flex" />
            <LanguageToggle />
            <button
              type="button"
              onClick={() => setTheme(preferences.theme === 'dark' ? 'light' : 'dark')}
              aria-label={preferences.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[var(--text)] hover:bg-[var(--surface-muted)] transition-colors cursor-pointer"
            >
              {preferences.theme === 'dark' ? (
                <Sun className="h-4 w-4 text-[#C59A53]" />
              ) : (
                <Moon className="h-4 w-4 text-[#173E2C]" />
              )}
            </button>
          </div>
        </header>

        {/* System Status Banners */}
        <div className="px-4 sm:px-6 pt-3 space-y-2 no-print">
          {!isOnline && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800"
            >
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t('app.offlineBanner')}
            </div>
          )}
          {storageHealth.mode === 'memory_fallback' && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-medium text-amber-900 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800"
            >
              <HardDrive className="h-4 w-4 shrink-0" aria-hidden="true" />
              {t('app.memoryFallbackBanner')}
            </div>
          )}
          <div className="flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3.5 py-2 text-xs text-[var(--text-muted)]">
            <Activity className="h-3.5 w-3.5 text-[var(--sage)] shrink-0" aria-hidden="true" />
            <span>{t('app.demoNotice')}</span>
          </div>
        </div>

        {/* Main Content */}
        <main id="main-content" className="flex-1 px-4 sm:px-6 py-6 max-w-7xl w-full mx-auto">
          <ErrorBoundary scope="feature">
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}
