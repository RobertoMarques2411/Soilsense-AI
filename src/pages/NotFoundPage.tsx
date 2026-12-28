import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Compass } from 'lucide-react'
import { EmptyState } from '@/components/shared/UiPrimitives'

export function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-[var(--bg)]">
      <div className="max-w-md w-full">
        <EmptyState
          icon={<Compass className="h-6 w-6" />}
          title={t('notFound')}
          description={t('pageNotFound')}
          action={
            <div className="flex gap-2">
              <Link to="/" className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm font-semibold">{t('landing')}</Link>
              <Link to="/dashboard" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">{t('dashboard')}</Link>
            </div>
          }
        />
      </div>
    </div>
  )
}