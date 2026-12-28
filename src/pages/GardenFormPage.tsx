import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowLeft, Save } from 'lucide-react'
import { toast } from 'sonner'
import { useApp } from '@/app/providers/AppProvider'
import { GardenFormSchema } from '@/domain/validation/schemas'
import type { Garden } from '@/domain/models'
import { PageHeader } from '@/components/shared/UiPrimitives'
import { generateId, safeNumber } from '@/lib/utils'

export function GardenFormPage() {
  const { t } = useTranslation()
  const { gardenId } = useParams<{ gardenId: string }>()
  const { gardens, upsertGarden, addEvent } = useApp()
  const navigate = useNavigate()

  const existing = gardenId ? gardens.find((g) => g.id === gardenId) : undefined

  const [name, setName] = useState(existing?.name ?? '')
  const [description, setDescription] = useState(existing?.description ?? '')
  const [locationLabel, setLocationLabel] = useState(existing?.locationLabel ?? '')
  const [gardenType, setGardenType] = useState<Garden['gardenType']>(existing?.gardenType ?? 'backyard')
  const [growingMedium, setGrowingMedium] = useState(existing?.growingMedium ?? 'Native garden loam')
  const [plantingAreaRaw, setPlantingAreaRaw] = useState(existing?.plantingArea?.toString() ?? '')
  const [areaUnit, setAreaUnit] = useState<Garden['areaUnit']>(existing?.areaUnit ?? 'm2')
  const [sunlightExposure, setSunlightExposure] = useState<NonNullable<Garden['sunlightExposure']>>(
    existing?.sunlightExposure ?? 'unknown',
  )
  const [notes, setNotes] = useState(existing?.notes ?? '')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const parsed = GardenFormSchema.safeParse({
      name,
      description,
      locationLabel,
      gardenType,
      growingMedium,
      plantingArea: safeNumber(plantingAreaRaw),
      areaUnit,
      sunlightExposure,
      notes,
    })

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? 'form')
        nextErrors[key] = issue.message
      }
      setErrors(nextErrors)
      return
    }

    setErrors({})
    const now = new Date().toISOString()
    const id = existing?.id ?? generateId('garden')
    const garden: Garden = {
      id,
      version: 1,
      name: parsed.data.name,
      description: parsed.data.description,
      locationLabel: parsed.data.locationLabel,
      gardenType: parsed.data.gardenType,
      growingMedium: parsed.data.growingMedium,
      plantingArea: parsed.data.plantingArea,
      areaUnit: parsed.data.areaUnit,
      sunlightExposure: parsed.data.sunlightExposure,
      plants: existing?.plants ?? [],
      notes: parsed.data.notes,
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      archived: existing?.archived ?? false,
      isDemo: existing?.isDemo ?? false,
    }

    await upsertGarden(garden)
    if (!existing) {
      await addEvent({
        id: generateId('ev'),
        gardenId: id,
        type: 'garden_created',
        title: `Created garden: ${garden.name}`,
        description: `${garden.gardenType.replace('_', ' ')} • ${garden.growingMedium}`,
        date: now,
        dataSource: 'user_reported',
        isDemo: false,
      })
    }
    toast.success(existing ? 'Garden updated.' : 'Garden created locally.')
    navigate(`/gardens/${id}`)
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <Link
        to={existing ? `/gardens/${existing.id}` : '/gardens'}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--text-muted)] hover:text-[var(--text)]"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        {t('common.back')}
      </Link>

      <PageHeader
        title={existing ? `Edit: ${existing.name}` : 'Create a New Garden'}
        description="Save your planting area locally so assessments, diagnoses, and action plans stay organized."
      />

      <form onSubmit={handleSubmit} className="card-surface p-6 space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="garden-name" className="block text-sm font-semibold mb-1.5">
              Garden Name *
            </label>
            <input
              id="garden-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., My Backyard Vegetable Bed"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
              aria-invalid={Boolean(errors.name)}
            />
            {errors.name && <p className="text-xs text-[#B54D43] mt-1">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="garden-loc" className="block text-sm font-semibold mb-1.5">
              Location Label *
            </label>
            <input
              id="garden-loc"
              value={locationLabel}
              onChange={(e) => setLocationLabel(e.target.value)}
              placeholder="e.g., South backyard corner"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            {errors.locationLabel && <p className="text-xs text-[#B54D43] mt-1">{errors.locationLabel}</p>}
          </div>

          <div>
            <label htmlFor="garden-type" className="block text-sm font-semibold mb-1.5">
              Garden Type
            </label>
            <select
              id="garden-type"
              value={gardenType}
              onChange={(e) => setGardenType(e.target.value as Garden['gardenType'])}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            >
              <option value="backyard">Backyard</option>
              <option value="raised_bed">Raised Bed</option>
              <option value="container">Container / Pots</option>
              <option value="small_plot">Small Farm Plot</option>
              <option value="community">Community Garden</option>
            </select>
          </div>

          <div>
            <label htmlFor="garden-medium" className="block text-sm font-semibold mb-1.5">
              Growing Medium *
            </label>
            <input
              id="garden-medium"
              value={growingMedium}
              onChange={(e) => setGrowingMedium(e.target.value)}
              placeholder="e.g., Native loam, potting mix"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            {errors.growingMedium && <p className="text-xs text-[#B54D43] mt-1">{errors.growingMedium}</p>}
          </div>

          <div>
            <label htmlFor="garden-sun" className="block text-sm font-semibold mb-1.5">
              Typical Sunlight Exposure
            </label>
            <select
              id="garden-sun"
              value={sunlightExposure}
              onChange={(e) => setSunlightExposure(e.target.value as NonNullable<Garden['sunlightExposure']>)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            >
              <option value="unknown">Unknown</option>
              <option value="full_sun">Full Sun (6+ hrs)</option>
              <option value="partial_shade">Partial Shade (3–6 hrs)</option>
              <option value="low_light">Low Light (&lt; 3 hrs)</option>
            </select>
          </div>

          <div>
            <label htmlFor="garden-area" className="block text-sm font-semibold mb-1.5">
              Approximate Area (Optional)
            </label>
            <input
              id="garden-area"
              type="number"
              step="any"
              value={plantingAreaRaw}
              onChange={(e) => setPlantingAreaRaw(e.target.value)}
              placeholder="Leave blank if unknown"
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
            {errors.plantingArea && <p className="text-xs text-[#B54D43] mt-1">{errors.plantingArea}</p>}
          </div>

          <div>
            <label htmlFor="garden-unit" className="block text-sm font-semibold mb-1.5">
              Area Unit
            </label>
            <select
              id="garden-unit"
              value={areaUnit}
              onChange={(e) => setAreaUnit(e.target.value as Garden['areaUnit'])}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            >
              <option value="m2">m²</option>
              <option value="ft2">ft²</option>
              <option value="pots">Pots</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="garden-desc" className="block text-sm font-semibold mb-1.5">
              Description
            </label>
            <textarea
              id="garden-desc"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="garden-notes" className="block text-sm font-semibold mb-1.5">
              Notes &amp; Observations
            </label>
            <textarea
              id="garden-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <Link
            to={existing ? `/gardens/${existing.id}` : '/gardens'}
            className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm font-semibold hover:bg-[var(--surface-muted)]"
          >
            {t('common.cancel')}
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-[#173E2C] text-[#FBFAF5] px-5 py-2.5 text-sm font-bold hover:bg-[#102E21] cursor-pointer"
          >
            <Save className="h-4 w-4" aria-hidden="true" />
            {t('common.save')}
          </button>
        </div>
      </form>
    </div>
  )
}
