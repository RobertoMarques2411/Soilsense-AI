import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { PageHeader } from '@/components/shared/UiPrimitives'

export function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <header className="border-b border-[var(--border)] bg-[var(--surface)] px-4 sm:px-6 h-16 flex items-center justify-between max-w-7xl mx-auto">
        <Link to="/"><BrandLogo /></Link>
        <Link to="/" className="text-sm font-semibold text-[var(--primary)] hover:underline">Home</Link>
      </header>
      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
        <PageHeader
          title="Privacy & Local Data"
          description="How this local-first prototype handles your information."
        />
        <section className="card-surface p-6 sm:p-8 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed">
          <p>• <strong>No remote servers:</strong> All demo gardens, assessments, diagnoses, notes, and preferences stay locally inside your browser (IndexedDB and localStorage).</p>
          <p>• <strong>No passwords stored:</strong> Real authentication is disabled in this prototype so no user passwords are collected or saved.</p>
          <p>• <strong>No API keys exposed:</strong> No external AI API key is bundled in frontend code and no prompts are sent to third-party AI providers.</p>
          <p>• <strong>Full control:</strong> You can delete all local data or reset demo examples anytime in Settings.</p>
        </section>
      </main>
    </div>
  )
}
