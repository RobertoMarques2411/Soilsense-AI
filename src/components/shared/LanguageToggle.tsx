import { useApp } from '@/app/providers/AppProvider'
import { Globe } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LanguageToggle({ className }: { className?: string }) {
  const { preferences, setLanguage } = useApp()

  return (
    <div
      className={cn(
        'inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-semibold',
        className,
      )}
      role="group"
      aria-label="Language selector"
    >
      <Globe className="h-3.5 w-3.5 text-[var(--text-muted)] mx-1.5" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={preferences.language === 'en'}
        className={cn(
          'rounded-lg px-2 py-1 transition-colors cursor-pointer',
          preferences.language === 'en'
            ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text)]',
        )}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLanguage('id')}
        aria-pressed={preferences.language === 'id'}
        className={cn(
          'rounded-lg px-2 py-1 transition-colors cursor-pointer',
          preferences.language === 'id'
            ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text)]',
        )}
      >
        ID
      </button>
      <button
        type="button"
        onClick={() => setLanguage('tet')}
        aria-pressed={preferences.language === 'tet'}
        className={cn(
          'rounded-lg px-2 py-1 transition-colors cursor-pointer',
          preferences.language === 'tet'
            ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text)]',
        )}
      >
        TET
      </button>
    </div>
  )
}