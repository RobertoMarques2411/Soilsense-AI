import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  CheckSquare,
  FlaskConical,
  Globe,
  History,
  Layers,
  ShieldCheck,
  Sprout,
  Stethoscope,
  SunMedium,
  Droplets,
  Leaf,
} from 'lucide-react'
import { useApp } from '@/app/providers/AppProvider'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { LanguageToggle } from '@/components/shared/LanguageToggle'
import { DataSourceBadge } from '@/components/shared/DataSourceBadge'
import { ScoreRing } from '@/components/shared/UiPrimitives'

const FAQS = [
  {
    q: 'Is SoilSense AI a physical soil sensor?',
    a: 'No. SoilSense AI is a software concept and functional prototype under development. It helps you organize manual observations, test readings, and crop knowledge — it does not sense soil directly.',
  },
  {
    q: 'Can SoilSense AI measure NPK from a photo?',
    a: 'No. A photograph alone cannot accurately measure NPK concentrations, soil pH, electrical conductivity, CEC, organic carbon, salinity, or microbial activity. Photos are only useful for visual record-keeping.',
  },
  {
    q: 'Do I need an account?',
    a: 'No. Click "Explore Demo" or "Continue as Demo" to enter immediately with a local demo session — no registration, email, password, or backend required.',
  },
  {
    q: 'Can I use the demo without internet?',
    a: 'Yes, core demo features run locally in your browser using IndexedDB (with safe in-memory fallback if storage is restricted).',
  },
  {
    q: 'What if I do not know my soil pH?',
    a: 'You can skip any unknown measurement in the Soil Analysis wizard. Unknown values remain unknown and are excluded from scoring instead of being replaced by fake normal values.',
  },
  {
    q: 'Are recommendations guaranteed?',
    a: 'No. Recommendations are preliminary, rule-based suggestions based on available information. Always verify important agricultural decisions with proper soil testing or qualified local support.',
  },
  {
    q: 'Is SoilSense AI suitable for beginners?',
    a: 'Yes. It translates soil concepts into calm, practical language with a dedicated Soil Learning Center and manual observation options for growers without lab equipment.',
  },
  {
    q: 'How is my data stored?',
    a: 'In this prototype, all demo and local garden records stay inside your browser (IndexedDB / localStorage). Nothing is sent to an external server or live AI API.',
  },
  {
    q: 'Does SoilSense AI replace a soil laboratory?',
    a: 'No. Accredited laboratories remain the standard for exact chemical nutrient testing, CEC, salinity extracts, and organic carbon.',
  },
  {
    q: 'Can I use it for backyard gardening?',
    a: 'Yes! Backyard gardens, raised beds, containers, school learning plots, and community gardens are all core use cases.',
  },
]

export function LandingPage() {
  const { t } = useTranslation()
  const { enterDemoMode, isAuthenticated } = useApp()
  const navigate = useNavigate()

  const handleExploreDemo = async () => {
    await enterDemoMode('beginner')
    navigate('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/92 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0">
            <BrandLogo />
          </Link>
          <nav aria-label="Landing navigation" className="hidden md:flex items-center gap-6 text-sm font-medium text-[var(--text-muted)]">
            <a href="#features" className="hover:text-[var(--text)] transition-colors">{t('nav.features')}</a>
            <a href="#how-it-works" className="hover:text-[var(--text)] transition-colors">{t('nav.howItWorks')}</a>
            <a href="#problem" className="hover:text-[var(--text)] transition-colors">{t('nav.soilIntelligence')}</a>
            <a href="#origin" className="hover:text-[var(--text)] transition-colors">{t('nav.about')}</a>
            <a href="#faq" className="hover:text-[var(--text)] transition-colors">FAQ</a>
          </nav>
          <div className="flex items-center gap-2 shrink-0">
            <LanguageToggle />
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="hidden sm:inline-flex rounded-xl border border-[var(--border)] px-3.5 py-2 text-xs sm:text-sm font-semibold hover:bg-[var(--surface-muted)] transition-colors"
            >
              {isAuthenticated ? t('nav.overview') : t('nav.login')}
            </Link>
            <button
              type="button"
              onClick={() => void handleExploreDemo()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-semibold hover:bg-[#102E21] transition-colors cursor-pointer"
            >
              {t('nav.exploreDemo')}
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="subtle-grain border-b border-[var(--border)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-20 lg:py-24 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#DCE6D5] text-[#173E2C] px-3 py-1 text-xs font-bold">
                  <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('app.prototypeBadge')}
                </span>
                <DataSourceBadge source="demo_data" />
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-extrabold font-heading leading-[1.08] tracking-tight text-[var(--text)]">
                {t('landing.heroTitle')}
              </h1>

              <p className="text-base sm:text-lg text-[var(--text-muted)] max-w-2xl leading-relaxed">
                {t('landing.heroDescription')}
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => void handleExploreDemo()}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-6 py-3.5 text-sm font-bold shadow-sm hover:bg-[#102E21] transition-colors cursor-pointer"
                >
                  {t('landing.ctaPrimary')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-6 py-3.5 text-sm font-semibold hover:bg-[var(--surface-muted)] transition-colors"
                >
                  {t('landing.ctaSecondary')}
                </a>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-4 max-w-lg text-xs text-[var(--text-muted)]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#4D7C4A] shrink-0" aria-hidden="true" />
                  <span>No sensors required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#4D7C4A] shrink-0" aria-hidden="true" />
                  <span>EN & Bahasa ID</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#4D7C4A] shrink-0" aria-hidden="true" />
                  <span>Zero signup demo</span>
                </div>
              </div>
            </div>

            {/* Honest Product Preview Composition */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#173E2C] p-5 sm:p-6 text-[#FBFAF5] shadow-xl border border-[#102E21] space-y-5 relative overflow-hidden">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#DCE6D5]/75 font-semibold">
                      Representative Preview
                    </p>
                    <h2 className="text-lg font-bold font-heading mt-0.5">
                      Mother&apos;s Backyard Garden
                    </h2>
                  </div>
                  <DataSourceBadge source="demo_data" />
                </div>

                <div className="rounded-2xl bg-[#102E21] p-4 flex items-center gap-4 border border-white/10">
                  <ScoreRing score={67} label="Demo soil indicator" size={96} />
                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold text-sm text-[#FBFAF5]">Moderate (Illustrative)</p>
                    <p className="text-[#DCE6D5]/80">
                      Core data completeness: <strong className="text-[#C59A53]">54%</strong>
                    </p>
                    <p className="text-[#DCE6D5]/65">
                      Missing lab NPK — excluded from score, never guessed.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2.5 text-xs">
                  <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-1">
                    <FlaskConical className="h-4 w-4 text-[#C59A53]" aria-hidden="true" />
                    <p className="text-[#DCE6D5]/70">pH (Probe)</p>
                    <p className="font-bold text-base">6.1</p>
                  </div>
                  <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-1">
                    <Droplets className="h-4 w-4 text-[#DCE6D5]" aria-hidden="true" />
                    <p className="text-[#DCE6D5]/70">Drainage</p>
                    <p className="font-bold text-base">Slow</p>
                  </div>
                  <div className="rounded-xl bg-white/8 border border-white/10 p-3 space-y-1">
                    <SunMedium className="h-4 w-4 text-[#C59A53]" aria-hidden="true" />
                    <p className="text-[#DCE6D5]/70">Lab NPK</p>
                    <p className="font-bold text-base">N/A</p>
                  </div>
                </div>

                <p className="text-[11px] text-[#DCE6D5]/65 leading-relaxed">
                  Simulated prototype preview — no live sensors or external laboratory feeds are connected.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="grid lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
                Beyond pH Alone
              </p>
              <h2 className="text-3xl font-extrabold font-heading leading-tight">
                What is happening in my soil, and what am I missing?
              </h2>
              <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                Many growers water or fertilize without understanding root-zone conditions. Poor plant growth rarely comes from a single number — and adding inputs blindly wastes money and risks damaging soil balance.
              </p>
            </div>
            <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
              {[
                { title: 'Chemical Balance', items: 'pH, NPK, secondary nutrients, salinity/EC, and CEC — interpreted per crop, never guessed.' },
                { title: 'Physical Structure', items: 'Moisture, drainage speed, compaction, soil depth, aeration, and texture.' },
                { title: 'Biological Context', items: 'Organic matter, compost habits, decomposition, and earthworm observations (not lab substitutes).' },
                { title: 'Environment & Care', items: 'Sunlight duration, watering rhythm, container holes, weather, pests, and plant maturity.' },
              ].map((card) => (
                <div key={card.title} className="card-surface p-5 space-y-2">
                  <h3 className="font-heading font-bold text-base">{card.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{card.items}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="border-y border-[var(--border)] bg-[var(--surface-muted)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
                Simple Workflow
              </p>
              <h2 className="text-3xl font-extrabold font-heading">Four calm steps to clarity</h2>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { step: '01', title: 'Describe your garden', body: 'Backyard bed, raised bed, container, or small plot — start with what you have.' },
                { step: '02', title: 'Enter what you know', body: 'Mix lab results, home tests, or simple touch observations. Skip any unknown values.' },
                { step: '03', title: 'Explore possible limits', body: 'Transparent rules highlight plausible factors, missing data, and reliability limits.' },
                { step: '04', title: 'Take informed next steps', body: 'Turn findings into practical checks, crop choices, and a trackable action plan.' },
              ].map((item) => (
                <div key={item.step} className="card-surface p-6 space-y-3">
                  <span className="font-heading text-2xl font-extrabold text-[#C59A53]">
                    {item.step}
                  </span>
                  <h3 className="font-heading font-bold text-lg">{item.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{item.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
              Integrated Modules
            </p>
            <h2 className="text-3xl font-extrabold font-heading">
              Everything designed to work together locally
            </h2>
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: Layers, title: 'Integrated Soil Intelligence', desc: 'Chemical, physical, and biological assessment wizard that keeps unknown values unknown.' },
              { icon: Stethoscope, title: 'Rule-Based Plant Diagnosis', desc: 'Explore 19 symptoms across 10 demo scenarios with supporting evidence and actions to avoid.' },
              { icon: Sprout, title: 'Smart Crop Recommendation', desc: '15 editable crop profiles matched to pH, drainage, texture, moisture, light, and temperature.' },
              { icon: CheckSquare, title: 'Personalized Action Plans', desc: 'Convert assessments into immediate, short-term, and long-term checks with observation notes.' },
              { icon: BookOpen, title: 'Soil Learning Center', desc: '18 beginner-friendly articles with search, bookmarks, reading progress, and honest references.' },
              { icon: History, title: 'History & Monitoring', desc: 'Track records over time and compare two assessments with measurement-method warnings.' },
            ].map((f) => {
              const Icon = f.icon
              return (
                <div key={f.title} className="card-surface p-6 space-y-3 hover:border-[var(--sage)] transition-colors">
                  <div className="h-10 w-10 rounded-xl bg-[var(--surface-accent)] text-[var(--primary)] flex items-center justify-center">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="font-heading font-bold text-lg">{f.title}</h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed">{f.desc}</p>
                </div>
              )
            })}
          </div>
        </section>

        {/* Accessibility + Origin Story */}
        <section id="origin" className="border-y border-[var(--border)] bg-[var(--surface-muted)]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 grid lg:grid-cols-12 gap-10">
            <div className="lg:col-span-7 card-surface p-7 sm:p-9 space-y-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#A96847]">
                Origin Story &amp; Motivation
              </p>
              <h2 className="text-2xl sm:text-3xl font-extrabold font-heading leading-tight">
                Inspired by a backyard vegetable garden in Maliana, Timor-Leste
              </h2>
              <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                SoilSense AI grew out of a simple personal experience: helping a mother grow vegetables at home and wondering why some plants thrived while others struggled in the very same yard.
              </p>
              <p className="text-sm sm:text-[15px] text-[var(--text-muted)] leading-relaxed">
                With limited local access to convenient soil pH testing and practical agricultural guidance, it was easy to guess wrong or apply inputs without knowing what the soil actually needed. SoilSense AI is a prototype exploring how clear, honest software can make foundational soil knowledge easier to reach for beginners, households, students, and small-scale growers.
              </p>
              <p className="text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border)]">
                Presented as personal product motivation — SoilSense AI is currently a functional prototype under development, not a commercially deployed or scientifically validated testing device.
              </p>
            </div>

            <div className="lg:col-span-5 space-y-4">
              <div className="card-surface p-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)]">
                  <Globe className="h-4 w-4" aria-hidden="true" />
                  Accessible by Design
                </div>
                <ul className="space-y-2 text-sm text-[var(--text-muted)]">
                  <li>• Plain, beginner-friendly explanations</li>
                  <li>• Works manually without sensors or API keys</li>
                  <li>• English &amp; Bahasa Indonesia (Tetum planned)</li>
                  <li>• Clear DataSourceBadge transparency on every view</li>
                </ul>
              </div>
              <div className="card-surface p-6 space-y-3">
                <div className="inline-flex items-center gap-2 text-sm font-bold text-[var(--primary)]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Future Roadmap (Not Yet Implemented)
                </div>
                <ul className="space-y-2 text-sm text-[var(--text-muted)]">
                  <li>• Secure server-side Live AI integration</li>
                  <li>• Low-cost calibrated sensor &amp; lab imports</li>
                  <li>• Validated regional datasets &amp; weather context</li>
                  <li>• Tetum localization after expert review</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--sage)]">
              Honest Answers
            </p>
            <h2 className="text-3xl font-extrabold font-heading">Frequently Asked Questions</h2>
          </div>
          <div className="space-y-3">
            {FAQS.map((item) => (
              <details key={item.q} className="card-surface p-5 group">
                <summary className="font-heading font-bold text-sm sm:text-base cursor-pointer list-none flex items-center justify-between gap-4">
                  <span>{item.q}</span>
                  <span className="text-[var(--sage)] text-lg font-normal group-open:rotate-45 transition-transform">+</span>
                </summary>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed mt-3 pt-3 border-t border-[var(--border)]">
                  {item.a}
                </p>
              </details>
            ))}
          </div>
        </section>

        {/* Final CTA */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-20">
          <div className="rounded-3xl bg-[#173E2C] text-[#FBFAF5] px-6 py-14 sm:px-12 text-center space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold font-heading max-w-2xl mx-auto leading-tight">
              {t('landing.finalCtaTitle')}
            </h2>
            <p className="text-sm sm:text-base text-[#DCE6D5]/85 max-w-xl mx-auto">
              Launch the interactive local prototype in one click — no registration, no credit card, and full transparency about what is simulated.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => void handleExploreDemo()}
                className="inline-flex items-center gap-2 rounded-xl bg-[#C59A53] text-[#102E21] px-6 py-3.5 text-sm font-extrabold hover:bg-[#d3a963] transition-colors cursor-pointer"
              >
                {t('landing.finalCtaStart')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <Link
                to="/transparency"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-6 py-3.5 text-sm font-semibold text-[#FBFAF5] hover:bg-white/10 transition-colors"
              >
                {t('nav.transparency')}
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--border)] bg-[var(--surface)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-8 text-sm">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Functional prototype exploring accessible, honest soil intelligence for households, beginners, students, and small-scale growers.
            </p>
          </div>
          <div className="space-y-2">
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[var(--text-muted)]">Product</h3>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              <li><Link to="/login" className="hover:text-[var(--text)]">Login &amp; Demo</Link></li>
              <li><a href="#features" className="hover:text-[var(--text)]">Modules</a></li>
              <li><a href="#how-it-works" className="hover:text-[var(--text)]">How It Works</a></li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[var(--text-muted)]">Trust &amp; Info</h3>
            <ul className="space-y-1.5 text-[var(--text-muted)]">
              <li><Link to="/transparency" className="hover:text-[var(--text)]">Data Transparency</Link></li>
              <li><Link to="/about" className="hover:text-[var(--text)]">About</Link></li>
              <li><Link to="/privacy" className="hover:text-[var(--text)]">Privacy</Link></li>
              <li><Link to="/help" className="hover:text-[var(--text)]">Help &amp; Support</Link></li>
            </ul>
          </div>
          <div className="space-y-2">
            <h3 className="font-heading font-bold text-xs uppercase tracking-wider text-[var(--text-muted)]">Status</h3>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed">
              Prototype v0.1 — Local-first browser storage. Demo data is simulated and not a substitute for soil laboratory analysis.
            </p>
          </div>
        </div>
        <div className="border-t border-[var(--border)] py-4 px-4 sm:px-6 text-center text-xs text-[var(--text-muted)]">
          © {new Date().getFullYear()} SoilSense AI Prototype. Built with scientific honesty and accessibility in mind.
        </div>
      </footer>
    </div>
  )
}
