import type { ReactNode } from 'react'
import { AlertCircle, CheckCircle2, Info, Sparkles } from 'lucide-react'
import { cn } from '@/lib/utils'

export function PageHeader({
  title,
  description,
  badges,
  actions,
}: {
  title: string
  description?: string
  badges?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-6">
      <div className="space-y-1.5 min-w-0">
        {badges && <div className="flex flex-wrap items-center gap-2 mb-1">{badges}</div>}
        <h1 className="text-2xl sm:text-3xl font-extrabold font-heading tracking-tight text-[var(--text)]">
          {title}
        </h1>
        {description && (
          <p className="text-sm sm:text-[15px] text-[var(--text-muted)] max-w-3xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 shrink-0 no-print">{actions}</div>}
    </div>
  )
}

export function ScoreRing({
  score,
  label,
  size = 128,
}: {
  score: number | null
  label: string
  size?: number
}) {
  const stroke = 11
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const safeScore = score === null ? 0 : Math.max(0, Math.min(100, score))
  const offset = circumference - (safeScore / 100) * circumference

  const strokeColor =
    score === null
      ? 'var(--border)'
      : score >= 75
        ? '#4D7C4A'
        : score >= 60
          ? '#C59A53'
          : score >= 40
            ? '#C58C32'
            : '#B54D43'

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      role="img"
      aria-label={score === null ? `${label}: Insufficient data` : `${label}: ${score} out of 100`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={score === null ? circumference : offset}
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-2">
        <span className="font-heading text-2xl sm:text-3xl font-extrabold leading-none">
          {score === null ? '—' : score}
        </span>
        <span className="text-[11px] font-semibold text-[var(--text-muted)] mt-1 leading-tight">
          {score === null ? 'N/A' : '/ 100'}
        </span>
      </div>
    </div>
  )
}

export function StatusChip({
  tone,
  children,
  className,
}: {
  tone: 'success' | 'warning' | 'error' | 'info' | 'neutral'
  children: ReactNode
  className?: string
}) {
  const styles = {
    success:
      'bg-emerald-50 text-[#386035] border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-200 dark:border-emerald-800',
    warning:
      'bg-amber-50 text-[#8a5d14] border-amber-200 dark:bg-amber-950/50 dark:text-amber-200 dark:border-amber-800',
    error:
      'bg-red-50 text-[#8e362e] border-red-200 dark:bg-red-950/50 dark:text-red-200 dark:border-red-800',
    info:
      'bg-teal-50 text-[#335458] border-teal-200 dark:bg-teal-950/50 dark:text-teal-200 dark:border-teal-800',
    neutral:
      'bg-[var(--surface-muted)] text-[var(--text-muted)] border-[var(--border)]',
  }

  const Icon =
    tone === 'success'
      ? CheckCircle2
      : tone === 'error'
        ? AlertCircle
        : tone === 'warning'
          ? Sparkles
          : Info

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
        styles[tone],
        className,
      )}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      {children}
    </span>
  )
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode
  title: string
  description: string
  action?: ReactNode
}) {
  return (
    <div className="card-surface p-8 sm:p-10 text-center flex flex-col items-center gap-3">
      <div className="h-12 w-12 rounded-2xl bg-[var(--surface-accent)] text-[var(--primary)] flex items-center justify-center">
        {icon}
      </div>
      <h3 className="text-lg font-bold font-heading">{title}</h3>
      <p className="text-sm text-[var(--text-muted)] max-w-md leading-relaxed">{description}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  )
}

export function MetricCard({
  label,
  value,
  subtext,
  icon,
}: {
  label: string
  value: string | number
  subtext?: string
  icon: ReactNode
}) {
  return (
    <div className="card-surface p-4 sm:p-5 flex items-start justify-between gap-3">
      <div className="space-y-1 min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
          {label}
        </p>
        <p className="font-heading text-2xl sm:text-3xl font-extrabold text-[var(--text)] leading-tight">
          {value}
        </p>
        {subtext && <p className="text-xs text-[var(--text-muted)]">{subtext}</p>}
      </div>
      <div className="h-10 w-10 rounded-xl bg-[var(--surface-accent)] text-[var(--primary)] flex items-center justify-center shrink-0">
        {icon}
      </div>
    </div>
  )
}
