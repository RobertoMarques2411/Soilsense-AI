import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Bookmark, BookOpen, CheckCircle2, Clock } from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { LEARNING_ARTICLES } from '@/data/articles'
import { EmptyState, PageHeader, StatusChip } from '@/components/shared/UiPrimitives'
import { cn } from '@/lib/utils'

export function ArticleDetailPage() {
  const { i18n } = useTranslation()
  const { articleSlug } = useParams<{ articleSlug: string }>()
  const { preferences, toggleBookmarkArticle, markArticleRead } = useApp()
  const isId = i18n.language === 'id'

  const article = LEARNING_ARTICLES.find((a) => a.slug === articleSlug)

  useEffect(() => {
    if (article) {
      markArticleRead(article.slug)
    }
  }, [article, markArticleRead])

  if (!article) {
    return (
      <EmptyState
        icon={<BookOpen className="h-6 w-6" />}
        title="Article not found"
        description="We could not locate this learning article."
        action={
          <Link to="/learn" className="rounded-xl bg-[#173E2C] text-white px-4 py-2 text-sm font-bold">
            Back to Learning Center
          </Link>
        }
      />
    )
  }

  const isBm = preferences.bookmarkedArticleSlugs.includes(article.slug)
  const related = article.relatedSlugs
    .map((slug) => LEARNING_ARTICLES.find((a) => a.slug === slug))
    .filter((a): a is NonNullable<typeof a> => Boolean(a))

  return (
    <article className="space-y-6 max-w-3xl">
      <Link
        to="/learn"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" /> Soil Learning Center
      </Link>

      <PageHeader
        title={isId ? article.title.id : article.title.en}
        description={isId ? article.summary.id : article.summary.en}
        badges={
          <>
            <StatusChip tone="neutral">{article.category.replace(/_/g, ' ')}</StatusChip>
            <StatusChip tone="info">
              <Clock className="h-3 w-3 mr-1" /> {article.readingMinutes} min read
            </StatusChip>
            <StatusChip tone="success">
              <CheckCircle2 className="h-3 w-3 mr-1" /> Marked read
            </StatusChip>
          </>
        }
        actions={
          <button
            type="button"
            onClick={() => toggleBookmarkArticle(article.slug)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold cursor-pointer',
              isBm ? 'bg-[#C59A53]/20 border-[#C59A53] text-[var(--text)]' : 'bg-[var(--surface)] border-[var(--border)]',
            )}
          >
            <Bookmark className={cn('h-4 w-4', isBm && 'fill-current')} />
            {isBm ? 'Bookmarked' : 'Bookmark'}
          </button>
        }
      />

      <div className="card-surface p-6 sm:p-8 space-y-6 text-sm sm:text-[15px] leading-relaxed">
        <p className="font-medium text-[var(--text)]">{isId ? article.intro.id : article.intro.en}</p>

        {article.sections.map((sec) => (
          <section key={sec.heading.en} className="space-y-2">
            <h2 className="font-heading font-bold text-lg text-[var(--text)]">
              {isId ? sec.heading.id : sec.heading.en}
            </h2>
            <p className="text-[var(--text-muted)]">{isId ? sec.body.id : sec.body.en}</p>
          </section>
        ))}

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          <div className="muted-surface p-4 space-y-2">
            <h3 className="font-heading font-bold text-sm">Practical Examples</h3>
            <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
              {(isId ? article.practicalExamples.id : article.practicalExamples.en).map((e) => <li key={e}>• {e}</li>)}
            </ul>
          </div>
          <div className="muted-surface p-4 space-y-2">
            <h3 className="font-heading font-bold text-sm">Common Mistakes</h3>
            <ul className="space-y-1.5 text-xs text-[var(--text-muted)]">
              {(isId ? article.commonMistakes.id : article.commonMistakes.en).map((m) => <li key={m}>• {m}</li>)}
            </ul>
          </div>
        </div>

        <div className="rounded-2xl bg-[var(--surface-accent)]/60 border border-[var(--sage)]/35 p-4 space-y-2">
          <h3 className="font-heading font-bold text-sm">Key Takeaways</h3>
          <ul className="space-y-1 text-xs sm:text-sm">
            {(isId ? article.keyTakeaways.id : article.keyTakeaways.en).map((k) => <li key={k}>• {k}</li>)}
          </ul>
        </div>

        {article.glossary.length > 0 && (
          <section className="space-y-2 pt-2 border-t border-[var(--border)]">
            <h3 className="font-heading font-bold text-sm">Glossary</h3>
            {article.glossary.map((g) => (
              <p key={g.term} className="text-xs text-[var(--text-muted)]">
                <strong className="text-[var(--text)]">{g.term}:</strong>{' '}
                {isId ? g.definition.id : g.definition.en}
              </p>
            ))}
          </section>
        )}

        <footer className="pt-3 border-t border-[var(--border)] text-xs text-[var(--text-muted)] space-y-1">
          <p><strong>Reference status:</strong> {article.referenceStatus.replace(/_/g, ' ')}</p>
          <p>{article.referenceNote}</p>
          <p>Last updated: {article.lastUpdated}</p>
        </footer>
      </div>

      {related.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-heading font-bold text-base">Related Articles</h2>
          <div className="grid sm:grid-cols-3 gap-3">
            {related.map((r) => (
              <Link key={r.slug} to={`/learn/${r.slug}`} className="card-surface p-4 text-xs font-bold hover:border-[var(--sage)]">
                {isId ? r.title.id : r.title.en}
              </Link>
            ))}
          </div>
        </section>
      )}
    </article>
  )
}
