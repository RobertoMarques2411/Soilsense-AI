import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Check, Heart, Plus } from 'lucide-react'
import type { CropMatchResult, SuitabilityCategory } from '@/domain/models'
import { StatusChip } from '@/components/shared/UiPrimitives'
import { cn } from '@/lib/utils'

interface CropCardProps {
  result: CropMatchResult
  isFavorite: boolean
  isCompared: boolean
  onToggleFavorite: (cropId: string) => void
  onToggleCompare: (cropId: string) => void
}

const SUITABILITY_TONE: Record<
  SuitabilityCategory,
  'success' | 'warning' | 'info' | 'error' | 'neutral'
> = {
  highly_suitable: 'success',
  potentially_suitable: 'info',
  requires_assessment: 'warning',
  not_recommended: 'error',
  insufficient_info: 'neutral',
}

export function CropCard({
  result,
  isFavorite,
  isCompared,
  onToggleFavorite,
  onToggleCompare,
}: CropCardProps) {
  const { t, i18n } = useTranslation()
  const { crop, category, matchingFactors, limitingFactors, missingInformation } = result

  const lang = i18n.language === 'id' ? 'id' : i18n.language === 'tet' ? 'tet' : 'en'
  const displayName =
    (lang === 'id'
      ? crop.localizedNames.id
      : lang === 'tet'
        ? crop.localizedNames.tet ?? crop.localizedNames.en
        : crop.localizedNames.en) || crop.commonName

  const dataPointsCount =
    matchingFactors.length + limitingFactors.length > 0
      ? matchingFactors.length + limitingFactors.length
      : Math.max(0, 6 - missingInformation.length)

  const summaryText =
    category === 'highly_suitable'
      ? t('crops.matchSummary.highly_suitable', { count: matchingFactors.length })
      : category === 'insufficient_info'
        ? t('crops.matchSummary.insufficient_info', { count: dataPointsCount })
        : t(`crops.matchSummary.${category}`)

  const lightLabel = t(`crops.lightValues.${crop.lightPreference}`, {
    defaultValue: crop.lightPreference.replace(/_/g, ' '),
  })
  const moistureLabel = t(`crops.moistureValues.${crop.moisturePreference}`, {
    defaultValue: crop.moisturePreference,
  })

  return (
    <article
      className={cn(
        'card-surface p-5 flex flex-col justify-between gap-4 transition-shadow hover:shadow-md',
        isCompared && 'ring-2 ring-[var(--primary)]/50',
      )}
    >
      <div className="space-y-3">
        {/* Header: Name, Scientific Name, Favorite */}
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="font-heading font-bold text-lg text-[var(--text)] leading-snug truncate">
              {displayName}
            </h2>
            <p className="text-xs italic text-[var(--text-muted)] truncate">
              {crop.scientificName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onToggleFavorite(crop.id)}
            aria-label={
              isFavorite
                ? t('crops.removeFavoriteAria', { name: displayName })
                : t('crops.addFavoriteAria', { name: displayName })
            }
            aria-pressed={isFavorite}
            className={cn(
              'h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 transition-colors cursor-pointer',
              isFavorite
                ? 'bg-[#FCEAEA] border-[#F0C8C5] text-[#B54D43] dark:bg-[#3d2120] dark:border-[#6e3a38]'
                : 'bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:text-[#B54D43]',
            )}
          >
            <Heart className={cn('h-4 w-4', isFavorite && 'fill-current')} aria-hidden="true" />
          </button>
        </div>

        {/* Suitability pill */}
        <div>
          <StatusChip tone={SUITABILITY_TONE[category]}>
            {t(`suitability.${category}`)}
          </StatusChip>
        </div>

        {/* Calculated match summary */}
        <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">{summaryText}</p>

        {/* Cream 2x2 parameter box */}
        <div className="rounded-xl bg-[var(--surface-muted)] border border-[var(--border)]/70 px-3.5 py-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
          <div className="truncate">
            <span className="text-[var(--text-muted)]">{t('crops.ph')}: </span>
            <span className="font-bold text-[var(--text)]">
              {crop.phRange.min}–{crop.phRange.max}
            </span>
          </div>
          <div className="truncate">
            <span className="text-[var(--text-muted)]">{t('crops.light')}: </span>
            <span className="font-bold text-[var(--text)]">{lightLabel}</span>
          </div>
          <div className="truncate">
            <span className="text-[var(--text-muted)]">{t('crops.moisture')}: </span>
            <span className="font-bold text-[var(--text)]">{moistureLabel}</span>
          </div>
          <div className="truncate">
            <span className="text-[var(--text-muted)]">{t('crops.temp')}: </span>
            <span className="font-bold text-[var(--text)]">
              {crop.temperatureRangeC.min}–{crop.temperatureRangeC.max}°C
            </span>
          </div>
        </div>
      </div>

      {/* Footer: Compare + Details */}
      <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]/60">
        <button
          type="button"
          onClick={() => onToggleCompare(crop.id)}
          aria-pressed={isCompared}
          className={cn(
            'inline-flex items-center gap-1 text-xs font-semibold cursor-pointer transition-colors',
            isCompared
              ? 'text-[var(--primary)] font-bold'
              : 'text-[var(--text-muted)] hover:text-[var(--text)]',
          )}
        >
          {isCompared ? (
            <>
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              {t('crops.addedToCompare')}
            </>
          ) : (
            <>
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              {t('crops.compare')}
            </>
          )}
        </button>

        <Link
          to={`/crops/${crop.id}`}
          className="inline-flex items-center gap-1 text-xs font-bold text-[var(--text)] hover:text-[var(--primary)] transition-colors"
        >
          {t('crops.details')}
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  )
}
