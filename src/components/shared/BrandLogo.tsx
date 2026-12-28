import { cn } from '@/lib/utils'

interface BrandLogoProps {
  compact?: boolean
  tone?: 'dark' | 'light'
  className?: string
}

export function BrandLogo({ compact = false, tone = 'dark', className }: BrandLogoProps) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <svg
        width={compact ? 30 : 34}
        height={compact ? 30 : 34}
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          width="64"
          height="64"
          rx="16"
          fill={tone === 'light' ? '#DCE6D5' : '#173E2C'}
        />
        <path
          d="M12 41C20 38 28 43 36 40C42 38 48 39 52 40V46C44 49 36 44 26 47C20 49 15 47 12 46V41Z"
          fill="#A96847"
        />
        <path
          d="M12 47C20 45 28 50 38 47C44 45 48 46 52 47V50C52 52.2 50.2 54 48 54H16C13.8 54 12 52.2 12 50V47Z"
          fill="#C59A53"
        />
        <path
          d="M32 41V27"
          stroke={tone === 'light' ? '#173E2C' : '#DCE6D5'}
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M32 30C24 30 18 24 18 16C26 16 32 22 32 30Z"
          fill="#6F8B63"
        />
        <path
          d="M32 27C32 19 38 13 46 13C46 21 40 27 32 27Z"
          fill={tone === 'light' ? '#102E21' : '#DCE6D5'}
        />
        <circle cx="32" cy="14" r="2.2" fill="#C59A53" />
      </svg>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span
            className={cn(
              'font-heading text-base font-extrabold tracking-tight',
              tone === 'light' ? 'text-[#FBFAF5]' : 'text-[var(--text)]',
            )}
          >
            SoilSense <span className={tone === 'light' ? 'text-[#C59A53]' : 'text-[var(--sage)]'}>AI</span>
          </span>
          <span
            className={cn(
              'text-[10px] font-medium tracking-wide uppercase mt-0.5',
              tone === 'light' ? 'text-[#DCE6D5]/80' : 'text-[var(--text-muted)]',
            )}
          >
            Soil Intelligence
          </span>
        </span>
      )}
    </span>
  )
}
