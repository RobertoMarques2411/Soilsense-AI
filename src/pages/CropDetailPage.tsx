import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Heart, Sprout } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { CROP_PROFILES } from '@/data/crops'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { cn } from '@/lib/utils'

export function CropDetailPage() {
  const { t, i18n } = useTranslation()
  const { cropId } = useParams<{ cropId: string }>()
  const { preferences, toggleFavoriteCrop } = useApp()
  const isId = i18n.language === 'id'

  const crop = CROP_PROFILES.find((c) => c.id === cropId)

  if (!crop) {
    return (
      <EmptyState
        icon={<Sprout className="h-6 w-6" />}
        title={t('crop.notFound')}
        description={t('crop.notFoundDesc')}
        action={
          <Link to="/crops" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">
            {t('crop.browseCrops')}
          </Link>
        }
      />
    )
  }

  const isFav = preferences.favoriteCropIds.includes(crop.id)

  return (
    <div className="space-y-6 max-w-4xl">
      <Link
        to="/crops"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" /> {t('nav.crops')}
      </Link>

      <PageHeader
        title={isId ? crop.localizedNames.id : crop.localizedNames.en}
        description={`${crop.scientificName} • ${isId ? crop.description.id : crop.description.en}`}
        badges={
          <>
            <DataSourceBadge source="estimated" />
            <StatusChip tone="neutral">{crop.category}</StatusChip>
            <StatusChip tone="info">{crop.verificationStatus.replace(/_/g, ' ')}</StatusChip>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => toggleFavoriteCrop(crop.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-bold cursor-pointer',
              isFav ? 'bg-[#B54D43] text-white border-[#B54D43]' : 'bg-[var(--surface)] border-[var(--border)]',
            )}
          >
            <Heart className={cn('h-4 w-4', isFav && 'fill-current')} />
            {isFav ? t('crop.favorited') : t('crop.saveFavorite')}
          </button>
        }
      />

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { label: t('crop.phReferenceBand'), val: `${crop.phRange.min}–${crop.phRange.max}` },
          { label: t('crop.moisturePreference'), val: crop.moisturePreference },
          { label: t('crop.drainagePreference'), val: crop.drainagePreference.replace('_', ' ') },
          { label: t('crop.lightTemp'), val: `${crop.lightPreference.replace('_', ' ')} • ${crop.temperatureRangeC.min}–${crop.temperatureRangeC.max}°C` },
        ].map((item) => (
          <div key={item.label} className="card-surface p-4 space-y-1">
            <p className="text-[11px] font-bold uppercase text-[var(--text-muted)]">{item.label}</p>
            <p className="font-heading font-bold text-sm capitalize">{item.val}</p>
          </div>
        ))}
      </div>

      <section className="card-surface p-6 space-y-2">
        <h2 className="font-heading font-bold text-base">{t('crop.typicalSoilPreference')}</h2>
        <p className="text-sm text-[var(--text-muted)]">
          {isId ? crop.soilPreference.id : crop.soilPreference.en}
        </p>
      </section>

      <div className="grid md:grid-cols-3 gap-4">
        <section className="card-surface p-5 space-y-2.5">
          <h2 className="font-heading font-bold text-sm">{t('crop.commonProblems')}</h2>
          <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
            {(isId ? crop.commonProblems.id : crop.commonProblems.en).map((p) => <li key={p}>• {p}</li>)}
          </ul>
        </section>
        <section className="card-surface p-5 space-y-2.5">
          <h2 className="font-heading font-bold text-sm">{t('crop.careGuidance')}</h2>
          <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
            {(isId ? crop.careGuidance.id : crop.careGuidance.en).map((p) => <li key={p}>• {p}</li>)}
          </ul>
        </section>
      </div>
    </div>
  )
}