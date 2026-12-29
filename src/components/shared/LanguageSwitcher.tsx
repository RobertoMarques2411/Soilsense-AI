import { useApp } from '@/app/providers/AppProvider'
import { Menu, ChevronDown, Globe } from 'lucide-react'
import { cn } from '@/lib/utils'

export function LanguageSwitcher({ className }: { className?: string }) {
  const { preferences, setLanguage } = useApp()

  const languages = [
    { code: 'en' as const, label: 'EN', icon: Globe },
    { code: 'id' as const, label: 'ID', icon: Globe },
    { code: 'tet' as const, label: 'TET', icon: Globe },
  ]

  return (
    <div
      className={cn(
        'relative inline-flex items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] p-0.5 text-xs font-semibold',
        className,
      )}
      role="group"
      aria-label="Language selector"
    >
      <Globe className="h-3.5 w-3.5 text-[var(--text-muted)] mx-1.5" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-haspopup="true"
        aria-expanded={preferences.language === 'en'}
        className={cn(
          'flex items-center rounded-lg px-2 py-1 transition-colors cursor-pointer',
          preferences.language === 'en'
            ? 'bg-[var(--primary)] text-[var(--primary-fg)]'
            : 'text-[var(--text-muted)] hover:text-[var(--text)]',
        )}
      >
        {preferences.language?.toUpperCase() ?? 'EN'}
        <ChevronDown className="ml-1 h-2 w-2" />
      </button>

      {preferences.language && (
        <Menu
          className="absolute right-0 mt-2 w-40 rounded-lg border bg-[var(--surface)] shadow-lg z-10"
          role="menu"
        >
          {languages.map((lang) => (
            <MenuItem
              key={lang.code}
              role="menuitem"
              selected={preferences.language === lang.code}
              onSelect={() => setLanguage(lang.code)}
            >
              <span className="flex items-center rounded-lg px-3 py-1 text-sm">
                <lang.icon className="h-3.5 w-3.5 mr-1" />
                {lang.label}
              </span>
            </MenuItem>
          ))}
        </Menu>
      )}
    </div>
  )
}

interface MenuItemProps {
  children: React.ReactNode
  role: string
  selected: boolean
  onSelect: () => void
}

function MenuItem({ children, role, selected, onSelect }: MenuItemProps) {
  return (
    <div
      role={role}
      onClick={onSelect}
      className={cn(
        'select-none rounded-lg px-3 py-1 cursor-pointer',
        selected ? 'bg-[var(--primary)] text-[var(--primary-fg)]' : 'text-[var(--text)] hover:bg-[var(--secondary)]',
      )}
    >
      {children}
    </div>
  )
}