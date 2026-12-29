import { useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronDown, Heart, Search, Sprout, X } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { CROP_PROFILES } from '@/data/crops'
import { matchCrops, type CropMatchInput } from '@/domain/recommendations/cropMatchingEngine'
import type { CropProfile } from '@/domain/models'
import { CropCard } from '@/components/shared/CropCard'
import { EmptyState, PageHeader } from '@/components/shared/UiPrimitives'
import { cn } from '@/lib/utils'

const CATEGORIES: CropProfile['category'][] = [
  'fruiting',
  'leafy',
  'root',
  'legume',
  'herb',
  'allium',
]

function buildMatchInputFromGarden(
  garden: ReturnType<typeof useApp>['gardens'][number] | undefined,
  latestAssessment: ReturnType<typeof useApp>['assessments'][number] | undefined,
): CropMatchInput {
  if (!latestAssessment && !garden) {
    return { ph: null, temperatureC: null }
  }

  const getVal = (key: string): number | null => {
    const m = latestAssessment?.measurements.find(
      (item) => item.parameterKey === key && item.status === 'recorded',
    )
    return m?.value ?? null
  }
  const getObs = (key: string): string | undefined =>
    latestAssessment?.observations.find((o) => o.observationKey === key)?.selectedValue

  const rawDrainage = getObs('drainage')
  const drainage: CropMatchInput['drainage'] =
    rawDrainage === 'normal' || rawDrainage === 'fast'
      ? 'well_drained'
      : rawDrainage === 'slow'
        ? 'moderate'
        : rawDrainage === 'standing_water'
          ? 'poor'
          : 'unknown'

  const rawMoisture = getObs('moisture_feel')
  const moisture: CropMatchInput['moisture'] =
    rawMoisture === 'dry'
      ? 'dry'
      : rawMoisture === 'moist'
        ? 'moderate'
        : rawMoisture === 'saturated'
          ? 'wet'
          : 'unknown'

  const rawTexture = latestAssessment?.environment.soilTexture?.toLowerCase()
  const texture: CropMatchInput['texture'] =
    rawTexture === 'sandy' || rawTexture === 'loam' || rawTexture === 'clay' || rawTexture === 'silty'
      ? rawTexture
      : 'unknown'

  const sunlight: CropMatchInput['sunlight'] =
    latestAssessment?.environment.sunlightExposure ?? garden?.sunlightExposure ?? 'unknown'

  return {
    ph: getVal('ph'),
    temperatureC: getVal('temperature'),
    drainage,
    moisture,
    texture,
    sunlight,
  }
}

export function CropsPage() {
  const { t, i18n } = useTranslation()
  const { gardens, assessments, preferences, toggleFavoriteCrop } = useApp()

  const [query, setQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [favoritesOnly, setFavoritesOnly] = useState(false)
  const [comparedIds, setComparedIds] = useState<string[]>([])
  const [selectedGardenId, setSelectedGardenId] = useState<string>(() => gardens[0]?.id ?? '')

  const activeGarden = useMemo(
    () => gardens.find((g) => g.id === selectedGardenId) ?? gardens[0],
    [gardens, selectedGardenId],
  )

  const latestAssessment = useMemo(() => {
    if (!activeGarden) return undefined
    return assessments
      .filter((a) => a.gardenId === activeGarden.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
  }, [activeGarden, assessments])

  const matchResults = useMemo(() => {
    const input = buildMatchInputFromGarden(activeGarden, latestAssessment)
    return matchCrops(input, CROP_PROFILES)
  }, [activeGarden, latestAssessment])

  const favoriteCount = preferences.favoriteCropIds.length

  const filteredResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    return matchResults.filter(({ crop }) => {
      if (favoritesOnly && !preferences.favoriteCropIds.includes(crop.id)) return false
      if (selectedCategory !== 'all' && crop.category !== selectedCategory) return false
      if (!q) return true
      return (
        crop.commonName.toLowerCase().includes(q) ||
        crop.localizedNames.en.toLowerCase().includes(q) ||
        crop.localizedNames.id.toLowerCase().includes(q) ||
        (crop.localizedNames.tet?.toLowerCase().includes(q) ?? false) ||
        crop.scientificName.toLowerCase().includes(q) ||
        crop.category.toLowerCase().includes(q)
      )
    })
  }, [matchResults, query, selectedCategory, favoritesOnly, preferences.favoriteCropIds])

  const toggleCompare = (cropId: string) => {
    setComparedIds((prev) => {
      if (prev.includes(cropId)) return prev.filter((id) => id !== cropId)
      if (prev.length >= 3) return [...prev.slice(1), cropId]
      return [...prev, cropId]
    })
  }

  const comparedResults = useMemo(
    () => matchResults.filter((r) => comparedIds.includes(r.crop.id)),
    [matchResults, comparedIds],
  )

  const lang = i18n.language === 'id' ? 'id' : i18n.language === 'tet' ? 'tet' : 'en'

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('crops.pageTitle')}
        description={t('crops.pageDescription')}
        actions={
          gardens.length > 0 ? (
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="crop-garden-select" className="text-[var(--text-muted)] font-semibold whitespace-nowrap">
                {t('crops.matchContextLabel')}
              </label>
              <select
                id="crop-garden-select"
                value={activeGarden?.id ?? ''}
                onChange={(e) => setSelectedGardenId(e.target.value)}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                {gardens.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
            </div>
          ) : undefined
        }
      />

      {/* Search / Category / Favorites toolbar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="relative flex-1 min-w-0">
          <Search
            className="h-4 w-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('crops.searchPlaceholder')}
            aria-label={t('crops.searchPlaceholder')}
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-10 pr-4 py-2.5 text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
          />
        </div>

        <div className="relative sm:w-48 shrink-0">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label={t('crops.allCategories')}
            className="w-full appearance-none rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-3.5 pr-9 py-2.5 text-sm font-medium text-[var(--text)] focus:outline-none focus:ring-2 focus:ring-[var(--primary)] cursor-pointer"
          >
            <option value="all">{t('crops.allCategories')}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {t(`categories.${cat}`)}
              </option>
            ))}
          </select>
          <ChevronDown
            className="h-4 w-4 text-[var(--text-muted)] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        </div>

        <button
          type="button"
          onClick={() => setFavoritesOnly((prev) => !prev)}
          aria-pressed={favoritesOnly}
          className={cn(
            'inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0',
            favoritesOnly
              ? 'bg-[#B54D43] text-white border-[#B54D43]'
              : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)] hover:bg-[var(--surface-muted)]',
          )}
        >
          <Heart className={cn('h-4 w-4', favoritesOnly && 'fill-current')} aria-hidden="true" />
          {t('crops.favorites', { count: favoriteCount })}
        </button>
      </div>

      {/* Comparison panel */}
      {comparedResults.length > 0 && (
        <section className="card-surface p-4 sm:p-5 space-y-3 border-[var(--primary)]/30">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-heading font-bold text-sm text-[var(--text)]">
              {t('crops.compareBarTitle', { count: comparedResults.length })}
            </h2>
            <button
              type="button"
              onClick={() => setComparedIds([])}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              {t('crops.clearCompare')}
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--border)] text-[var(--text-muted)]">
                  <th className="py-2 pr-4 font-semibold">{t('nav.crops')}</th>
                  <th className="py-2 px-3 font-semibold">{t('crops.ph')}</th>
                  <th className="py-2 px-3 font-semibold">{t('crops.light')}</th>
                  <th className="py-2 px-3 font-semibold">{t('crops.moisture')}</th>
                  <th className="py-2 px-3 font-semibold">{t('crops.temp')}</th>
                  <th className="py-2 pl-3 font-semibold">{t('crop.difficulty')}</th>
                </tr>
              </thead>
              <tbody>
                {comparedResults.map(({ crop }) => {
                  const name =
                    (lang === 'id'
                      ? crop.localizedNames.id
                      : lang === 'tet'
                        ? crop.localizedNames.tet ?? crop.localizedNames.en
                        : crop.localizedNames.en) || crop.commonName
                  return (
                    <tr key={crop.id} className="border-b border-[var(--border)]/50 last:border-0">
                      <td className="py-2.5 pr-4 font-bold text-[var(--text)]">
                        {name}
                        <span className="block font-normal italic text-[var(--text-muted)]">
                          {crop.scientificName}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-semibold">
                        {crop.phRange.min}–{crop.phRange.max}
                      </td>
                      <td className="py-2.5 px-3">
                        {t(`crops.lightValues.${crop.lightPreference}`)}
                      </td>
                      <td className="py-2.5 px-3">
                        {t(`crops.moistureValues.${crop.moisturePreference}`)}
                      </td>
                      <td className="py-2.5 px-3">
                        {crop.temperatureRangeC.min}–{crop.temperatureRangeC.max}°C
                      </td>
                      <td className="py-2.5 pl-3">
                        {t(`crops.difficultyValues.${crop.difficulty}`)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* 3-column responsive crop card grid */}
      {filteredResults.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredResults.map((result) => (
            <CropCard
              key={result.crop.id}
              result={result}
              isFavorite={preferences.favoriteCropIds.includes(result.crop.id)}
              isCompared={comparedIds.includes(result.crop.id)}
              onToggleFavorite={toggleFavoriteCrop}
              onToggleCompare={toggleCompare}
            />
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<Sprout className="h-6 w-6" aria-hidden="true" />}
          title={favoritesOnly ? t('crops.emptyFavorites') : t('crops.noResults')}
          description={query || selectedCategory !== 'all' ? t('common.noResults') : ''}
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('')
                setSelectedCategory('all')
                setFavoritesOnly(false)
              }}
              className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-xs font-bold cursor-pointer hover:opacity-90"
            >
              {t('crops.resetFilters')}
            </button>
          }
        />
      )}
    </div>
  )
}
