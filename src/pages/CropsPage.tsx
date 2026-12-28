import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { CROP_PROFILES } from '@/data/crops'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { cn } from '@/lib/utils'

export function CropsPage() {
  const { t, i18n } = useTranslation()
  const [params] = useSearchParams()
  const isId = i18n.language === 'id'
  const query = params.get('q') ?? ''

  const filteredCrops = CROP_PROFILES.filter((crop) => {
    const searchTerm = query.toLowerCase()
    return (
      (crop.commonName?.toLowerCase().includes(searchTerm) ?? false) ||
      (crop.scientificName?.toLowerCase().includes(searchTerm) ?? false) ||
      (crop.localizedNames?.[isId]?.toLowerCase().includes(searchTerm) ?? false) ||
      (crop.category?.toLowerCase().includes(searchTerm) ?? false)
    )
  })

  return (
    <div className="space-y-6 max-w-5xl">
      <header className="border-b border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE6D5] text-[#173E2C] px-3 py-1 text-xs font-bold">
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              {t('app.prototypeBadge')}
            </span>
            <DataSourceBadge source="demo_data" />
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-[36px] font-extrabold font-heading leading-[1.08] tracking-tight text-[var(--text)]">
            {t('crops.pageTitle')}
          </h1>
        </div>
      </header>

      <main className="px-4 sm:px-6 py-6">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCrops.map((crop) => (
            <CropCard key={crop.id} crop={crop} isId={isId} />
          ))}
        </div>

        {/* Empty state */}
        {filteredCrops.length === 0 && (
          <div className="card-surface p-8 text-center text-[var(--text-muted)]">
            <p>{t('crops.noResults')}</p>
          </div>
        )}
      </main>
    </div>
  )
}