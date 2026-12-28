import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Bookmark, CheckCircle2, Clock, Search } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { LEARNING_ARTICLES } from '@/data/articles'
import { PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { cn } from '@/lib/utils'

export function LearningCenterPage() {
  const { t, i18n } = useTranslation()
  const { preferences, toggleBookmarkArticle } = useApp()
  const isId = i18n.language === 'id'

  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [onlyBookmarks, setOnlyBookmarks] = useState(false)

  const categories = Array.from(new Set(LEARNING_ARTICLES.map((a) => a.category)))

  const filtered = LEARNING_ARTICLES.filter((a) => {
    const q = search.trim().toLowerCase()
    const title = isId ? a.title.id : a.title.en
    const summary = isId ? a.summary.id : a.summary.en
    const matchSearch = !q || title.toLowerCase().includes(q) || summary.toLowerCase().includes(q)
    const matchCat = category === 'all' || a.category === category
    const matchBm = !onlyBookmarks || preferences.bookmarkedArticleSlugs.includes(a.slug)
    return matchSearch && matchCat && matchBm
  })

  const readCount = preferences.readArticleSlugs.length

  return (
    <div className="space-y-6">
      <PageHeader
        title={t('nav.learn')}
        description={`${LEARNING_ARTICLES.length} beginner-friendly articles explaining soil science, root-zone problems, and responsible growing practices.`}
        badges={
          <StatusChip tone="success">
            Progress: {readCount}/{LEARNING_ARTICLES.length} read
          </StatusChip>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="h-4 w-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search soil learning articles..."
            className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pl-9 pr-3 py-2 text-sm"
          />
        </div>
        <select
          aria-label="Filter article category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm"
        >
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c} value={c}>{c.replace(/_/g, ' ')}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={() => setOnlyBookmarks((v) => !v)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold cursor-pointer',
            onlyBookmarks
              ? 'bg-[#173E2C] text-[#FBFAF5] border-[#173E2C]'
              : 'bg-[var(--surface)] border-[var(--border)]',
          )}
        >
          <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          Bookmarks ({preferences.bookmarkedArticleSlugs.length})
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((a) => {
          const isBm = preferences.bookmarkedArticleSlugs.includes(a.slug)
          const isRead = preferences.readArticleSlugs.includes(a.slug)
          return (
            <article key={a.slug} className="card-surface p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <span className="rounded-full bg-[var(--surface-muted)] border border-[var(--border)] px-2.5 py-0.5 text-[11px] font-semibold capitalize">
                  {a.category.replace(/_/g, ' ')}
                </span>
                <button
                  type="button"
                  onClick={() => toggleBookmarkArticle(a.slug)}
                  aria-label={isBm ? 'Remove bookmark' : 'Bookmark article'}
                  className={cn(
                    'rounded-lg p-1 cursor-pointer',
                    isBm ? 'text-[#C59A53]' : 'text-[var(--text-muted)] hover:text-[var(--text)]',
                  )}
                >
                  <Bookmark className={cn('h-4 w-4', isBm && 'fill-current')} />
                </button>
              </div>
              <h2 className="font-heading font-bold text-base leading-snug">
                <Link to={`/learn/${a.slug}`} className="hover:underline">
                  {isId ? a.title.id : a.title.en}
                </Link>
              </h2>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed flex-1">
                {isId ? a.summary.id : a.summary.en}
              </p>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border)] text-xs">
                <div className="flex items-center gap-2 text-[var(--text-muted)]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" /> {a.readingMinutes} min
                  </span>
                  {isRead && (
                    <span className="inline-flex items-center gap-1 text-[#4D7C4A] font-semibold">
                      <CheckCircle2 className="h-3 w-3" /> Read
                    </span>
                  )}
                </div>
                <Link
                  to={`/learn/${a.slug}`}
                  className="inline-flex items-center gap-1 font-bold text-[var(--primary)] hover:underline"
                >
                  Read <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </article>
          )
        })}
      </div>
    </div>
  )
}
