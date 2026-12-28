import { CheckCircle2, XCircle } from 'lucide-react'
import { DATA_SOURCE_META, REFERENCE_SOURCES } from '@/data/references'
import type { DataSourceType } from '@/domain/models'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { PageHeader, StatusChip } from '@/components/shared/UiPrimitives'

const BADGE_KEYS = Object.keys(DATA_SOURCE_META) as DataSourceType[]

export function TransparencyPage() {
  return (
    <div className="space-y-6 max-w-5xl">
      <PageHeader
        title="Data Transparency Center"
        description="Honest documentation of what SoilSense AI can do, what it cannot measure, how scores and rules work, and where scientific references stand."
        badges={<StatusChip tone="info">Scientific Integrity First</StatusChip>}
      />

      <div className="grid md:grid-cols-2 gap-5">
        <section className="card-surface p-6 space-y-3">
          <h2 className="font-heading font-bold text-base inline-flex items-center gap-2 text-[#386035] dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5" /> What This Prototype Can Do
          </h2>
          <ul className="space-y-2 text-sm text-[var(--text-muted)]">
            <li>• Organize manual soil observations alongside lab/sensor numbers.</li>
            <li>• Exclude missing parameters from scoring instead of faking normal values.</li>
            <li>• Run transparent, deterministic plant-symptom screening rules.</li>
            <li>• Match 15 vegetable &amp; herb profiles against known site conditions.</li>
            <li>• Explain soil basics in English and Bahasa Indonesia locally.</li>
            <li>• Flag differing measurement methods when comparing two assessments.</li>
          </ul>
        </section>

        <section className="card-surface p-6 space-y-3">
          <h2 className="font-heading font-bold text-base inline-flex items-center gap-2 text-[#8e362e] dark:text-red-300">
            <XCircle className="h-5 w-5" /> What This Prototype Cannot Do
          </h2>
          <ul className="space-y-2 text-sm text-[var(--text-muted)]">
            <li>• Cannot measure NPK, pH, CEC, EC, organic carbon, salinity, or microbes from a photo.</li>
            <li>• Cannot replace accredited laboratory soil testing.</li>
            <li>• Cannot connect to live physical sensors or cloud AI APIs yet.</li>
            <li>• Cannot prescribe exact chemical fertilizer quantities without verified evidence.</li>
            <li>• Cannot guarantee plant recovery or harvest outcomes.</li>
            <li>• Cannot treat demo simulations as real-world agricultural proof.</li>
          </ul>
        </section>
      </div>

      {/* DataSourceBadge Legend */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="font-heading font-bold text-lg">Data Source Labels (DataSourceBadge)</h2>
        <div className="grid sm:grid-cols-2 gap-3">
          {BADGE_KEYS.map((key) => (
            <div key={key} className="muted-surface p-3.5 flex flex-col gap-1.5">
              <div><DataSourceBadge source={key} showTitle={false} /></div>
              <p className="text-xs text-[var(--text-muted)]">{DATA_SOURCE_META[key].descEn}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scoring Methodology */}
      <section className="card-surface p-6 space-y-3">
        <h2 className="font-heading font-bold text-lg">Soil Health Scoring Methodology</h2>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          SoilSense AI calculates an illustrative <strong>0–100 indicator score</strong> strictly from recorded measurements and observations. Each available input is normalized against its target range (crop-specific for pH where available; illustrative defaults otherwise) and averaged within its dimension (Chemical, Physical, Biological).
        </p>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          Default dimension weights are <strong>Chemical 40%, Physical 35%, Biological 25%</strong> (configurable in Settings). If a dimension has no inputs, weights rebalance strictly across available dimensions — and if fewer than 2 total inputs or under 20% core completeness are provided, the system returns <strong>Insufficient Data</strong> rather than inventing a score.
        </p>
        <div className="flex flex-wrap gap-2 text-xs pt-1">
          <StatusChip tone="success">90–100 Excellent</StatusChip>
          <StatusChip tone="success">75–89 Good</StatusChip>
          <StatusChip tone="warning">60–74 Moderate</StatusChip>
          <StatusChip tone="warning">40–59 Poor</StatusChip>
          <StatusChip tone="error">0–39 Critical</StatusChip>
          <StatusChip tone="neutral">Insufficient Data</StatusChip>
        </div>
      </section>

      {/* References */}
      <section className="card-surface p-6 space-y-4">
        <h2 className="font-heading font-bold text-lg">Agronomy References &amp; Verification Status</h2>
        <div className="space-y-3">
          {REFERENCE_SOURCES.map((ref) => (
            <div key={ref.id} className="muted-surface p-4 space-y-1.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading font-bold text-sm">{ref.title}</h3>
                <StatusChip tone={ref.verificationStatus === 'reference_institution' ? 'success' : 'neutral'}>
                  {ref.verificationStatus.replace(/_/g, ' ')}
                </StatusChip>
              </div>
              <p className="text-xs font-medium text-[var(--text)]">{ref.organization}</p>
              <p className="text-xs text-[var(--text-muted)]">{ref.notes}</p>
              {ref.url && (
                <a
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-semibold text-[var(--primary)] hover:underline inline-block"
                >
                  {ref.url}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
