import { describe, expect, it } from 'vitest'
import { enTranslation } from '@/locales/en/translation'
import { idTranslation } from '@/locales/id/translation'
import { tetTranslation } from '@/locales/tet/translation'

function flattenKeys(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenKeys(value as Record<string, unknown>, path))
    } else {
      result[path] = String(value ?? '')
    }
  }
  return result
}

describe('i18n translation dictionary parity', () => {
  const enFlat = flattenKeys(enTranslation)
  const idFlat = flattenKeys(idTranslation)
  const tetFlat = flattenKeys(tetTranslation)
  const enKeys = Object.keys(enFlat).sort()

  it('Indonesian (id) has every English key and no empty values', () => {
    const missing = enKeys.filter((k) => !(k in idFlat))
    const empty = Object.entries(idFlat)
      .filter(([, v]) => v.trim().length === 0)
      .map(([k]) => k)
    expect(missing, `Missing ID keys: ${missing.join(', ')}`).toEqual([])
    expect(empty, `Empty ID values: ${empty.join(', ')}`).toEqual([])
  })

  it('Tetun (tet) has every English key and no empty values', () => {
    const missing = enKeys.filter((k) => !(k in tetFlat))
    const empty = Object.entries(tetFlat)
      .filter(([, v]) => v.trim().length === 0)
      .map(([k]) => k)
    expect(missing, `Missing TET keys: ${missing.join(', ')}`).toEqual([])
    expect(empty, `Empty TET values: ${empty.join(', ')}`).toEqual([])
  })

  it('English (en) has no empty values', () => {
    const empty = Object.entries(enFlat)
      .filter(([, v]) => v.trim().length === 0)
      .map(([k]) => k)
    expect(empty, `Empty EN values: ${empty.join(', ')}`).toEqual([])
  })
})
