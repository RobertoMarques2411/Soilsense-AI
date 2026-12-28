import { useTranslation } from 'react-i18next'
import type { DataSourceType } from '@/domain/models'
import { DATA_SOURCE_META } from '@/data/references'
import { cn } from '@/lib/utils'

interface DataSourceBadgeProps {
  source: DataSourceType
  className?: string
  showTitle?: boolean
}

export function DataSourceBadge({ source, className, showTitle = true }: DataSourceBadgeProps) {
  const { i18n } = useTranslation()
  const meta = DATA_SOURCE_META[source] ?? DATA_SOURCE_META.not_available
  const isId = i18n.language === 'id'

  return (
    <span
      title={showTitle ? (isId ? meta.descId : meta.descEn) : undefined}
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-tight whitespace-nowrap',
        meta.className,
        className,
      )}
    >
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true" />
      {isId ? meta.labelId : meta.labelEn}
    </span>
  )
}
