import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { PageHeader } from '@/components/shared/UiPrimitives'

export function HelpPage() {
  const { t } = useTranslation()

  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        title={t('nav.help')}
        description={t('help.description')}
      />
      <section className="card-surface p-6 space-y-4 text-sm text-[var(--text-muted)] leading-relaxed">
        <div>
          <h2 className="font-heading font-bold text-base text-[var(--text)] mb-1">{t('help.startingWithoutEquipment')}</h2>
          <p>{t('help.skipChemicalParams')}</p>
        </div>
        <div>
          <h2 className="font-heading font-bold text-base text-[var(--text)] mb-1">{t('help.whenToSeekProfessional')}</h2>
          <p>{t('help.consultExtensionOfficer')}</p>
        </div>
        <div>
          <h2 className="font-heading font-bold text-base text-[var(--text)] mb-1">{t('help.resettingDemoRecords')}</h2>
          <p>{t('help.visitSettings')}</p>
        </div>
      </section>
    </div>
  )
}