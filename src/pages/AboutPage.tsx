import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { useTranslation } from 'react-i18next'

export function AboutPage() {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 h-16 flex items-center justify-between max-w-7xl mx-auto">
        <Link to="/"><BrandLogo /></Link>
        <Link to="/dashboard" className="text-sm font-semibold text-[var(--primary)] hover:underline">{t('nav.dashboard')} →</Link>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <PageHeader
          title={t('about.title')}
          description={t('about.description')}
          badges={<StatusChip tone="info">{t('about.version')}</StatusChip>}
        />
        <section className="card-surface p-6 sm:p-8 space-y-4 text-sm text-[var(--text-muted)] leading-relaxed">
          <p>
            {t('about.motivation')}
          </p>
          <p>
            {t('about.prototyping')}
          </p>
          <p>
            {t('about.prototypeStatus')}
          </p>
        </section>
      </main>
    </div>
  )
}