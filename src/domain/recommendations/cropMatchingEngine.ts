import type { CropMatchResult, CropProfile, SuitabilityCategory } from '@/domain/models'
import { CROP_PROFILES } from '@/data/crops'

export interface CropMatchInput {
  ph: number | null
  texture?: 'sandy' | 'loam' | 'clay' | 'silty' | 'unknown'
  moisture?: 'dry' | 'moderate' | 'wet' | 'unknown'
  drainage?: 'well_drained' | 'moderate' | 'poor' | 'unknown'
  temperatureC: number | null
  sunlight?: 'full_sun' | 'partial_shade' | 'low_light' | 'unknown'
  growingMedium?: 'in_ground' | 'raised_bed' | 'container' | 'unknown'
}

export function matchCrops(
  input: CropMatchInput,
  crops: CropProfile[] = CROP_PROFILES,
): CropMatchResult[] {
  const results: CropMatchResult[] = crops.map((crop) => {
    const matchingFactors: string[] = []
    const limitingFactors: string[] = []
    const missingInformation: string[] = []
    const possibleAdjustments: string[] = []
    let hardMismatch = false
    let dataPoints = 0

    // pH
    if (input.ph !== null) {
      dataPoints += 1
      if (input.ph >= crop.phRange.min && input.ph <= crop.phRange.max) {
        matchingFactors.push(`pH ${input.ph} fits illustrative range (${crop.phRange.min}–${crop.phRange.max}).`)
      } else if (Math.abs(input.ph - crop.phRange.min) <= 0.4 || Math.abs(input.ph - crop.phRange.max) <= 0.4) {
        limitingFactors.push(`pH ${input.ph} is slightly outside the illustrative range (${crop.phRange.min}–${crop.phRange.max}).`)
        possibleAdjustments.push('Confirm pH with a reliable test before considering any pH adjustment.')
      } else {
        limitingFactors.push(`pH ${input.ph} is far outside the illustrative range (${crop.phRange.min}–${crop.phRange.max}).`)
        possibleAdjustments.push('Consider choosing a more pH-tolerant crop or verifying pH via a soil lab.')
        hardMismatch = true
      }
    } else {
      missingInformation.push('Soil pH')
    }

    // Drainage
    if (input.drainage && input.drainage !== 'unknown') {
      dataPoints += 1
      if (crop.drainagePreference === 'well_drained' && input.drainage === 'poor') {
        limitingFactors.push('Poor drainage conflicts with this crop’s preference for well-drained roots.')
        possibleAdjustments.push('Use raised beds, add organic matter, or improve container drainage holes.')
        hardMismatch = true
      } else if (crop.drainagePreference === 'well_drained' && input.drainage === 'moderate') {
        limitingFactors.push('Moderate drainage may slow growth after heavy rain.')
        possibleAdjustments.push('Avoid overwatering and mound soil gently.')
      } else {
        matchingFactors.push(`Drainage (${input.drainage.replace('_', ' ')}) supports this crop.`)
      }
    } else {
      missingInformation.push('Drainage')
    }

    // Sunlight
    if (input.sunlight && input.sunlight !== 'unknown') {
      dataPoints += 1
      if (crop.lightPreference === 'full_sun' && input.sunlight === 'low_light') {
        limitingFactors.push('Low light is insufficient for full-sun crops.')
        possibleAdjustments.push('Move containers to a sunnier spot or select leafy greens tolerant of partial shade.')
        hardMismatch = true
      } else if (crop.lightPreference === 'full_sun' && input.sunlight === 'partial_shade') {
        limitingFactors.push('Partial shade may reduce yields compared to full sun.')
        possibleAdjustments.push('Aim for at least 5–6 hours of direct light if possible.')
      } else {
        matchingFactors.push(`Light exposure (${input.sunlight.replace('_', ' ')}) matches crop preference.`)
      }
    } else {
      missingInformation.push('Sunlight exposure')
    }

    // Moisture
    if (input.moisture && input.moisture !== 'unknown') {
      dataPoints += 1
      if (crop.moisturePreference === 'high' && input.moisture === 'dry') {
        limitingFactors.push('Dry conditions conflict with high moisture needs.')
        possibleAdjustments.push('Add mulch and plan more consistent watering.')
      } else if (crop.moisturePreference === 'low' && input.moisture === 'wet') {
        limitingFactors.push('Wet conditions may stress this drier-soil crop.')
        possibleAdjustments.push('Improve drainage before planting.')
      } else {
        matchingFactors.push(`Soil moisture (${input.moisture}) aligns reasonably well.`)
      }
    } else {
      missingInformation.push('Soil moisture')
    }

    // Temperature
    if (input.temperatureC !== null) {
      dataPoints += 1
      if (input.temperatureC >= crop.temperatureRangeC.min && input.temperatureC <= crop.temperatureRangeC.max) {
        matchingFactors.push(`Temperature (${input.temperatureC}°C) is within the typical growing band (${crop.temperatureRangeC.min}–${crop.temperatureRangeC.max}°C).`)
      } else {
        limitingFactors.push(`Temperature (${input.temperatureC}°C) is outside the typical band (${crop.temperatureRangeC.min}–${crop.temperatureRangeC.max}°C).`)
        possibleAdjustments.push('Consider planting seasonally or providing afternoon shade / mulching.')
      }
    } else {
      missingInformation.push('Soil/air temperature')
    }

    // Texture
    if (input.texture && input.texture !== 'unknown') {
      dataPoints += 1
      if (crop.category === 'root' && input.texture === 'clay') {
        limitingFactors.push('Heavy clay can cause forked or short roots.')
        possibleAdjustments.push('Loosen soil or grow root crops in a deeper compost-amended raised bed.')
      } else if (input.texture === 'loam') {
        matchingFactors.push('Loamy soil texture is versatile for this crop.')
      } else if (input.texture === 'sandy' && crop.moisturePreference === 'high') {
        limitingFactors.push('Sandy soil drains rapidly and may dry out quickly for moisture-loving crops.')
        possibleAdjustments.push('Incorporate finished compost to aid water retention.')
      } else {
        matchingFactors.push(`Texture (${input.texture}) is generally workable with appropriate management.`)
      }
    } else {
      missingInformation.push('Soil texture')
    }

    let category: SuitabilityCategory
    if (dataPoints < 2) {
      category = 'insufficient_info'
    } else if (hardMismatch && limitingFactors.length >= 2) {
      category = 'not_recommended'
    } else if (limitingFactors.length === 0 && dataPoints >= 3) {
      category = 'highly_suitable'
    } else if (limitingFactors.length <= 1 && !hardMismatch) {
      category = 'potentially_suitable'
    } else {
      category = 'requires_assessment'
    }

    const categoryWeight: Record<SuitabilityCategory, number> = {
      highly_suitable: 500,
      potentially_suitable: 400,
      requires_assessment: 300,
      insufficient_info: 200,
      not_recommended: 100,
    }

    const scoreForSorting =
      categoryWeight[category] + matchingFactors.length * 20 - limitingFactors.length * 15 - missingInformation.length * 3

    const suitabilityExplanation =
      category === 'insufficient_info'
        ? `Not enough site details yet (${dataPoints} provided). Add pH, drainage, or sunlight to improve screening.`
        : category === 'highly_suitable'
          ? `Matches ${matchingFactors.length} entered condition(s) with no major conflicts detected. Still verify local climate and variety.`
          : category === 'potentially_suitable'
            ? `Shows good potential with minor adjustment(s) needed based on available inputs.`
            : category === 'requires_assessment'
              ? `Mixed signals — investigate the listed limiting factors and missing data before planting.`
              : `Current entered conditions pose notable mismatches for this crop without site adjustments.`

    return {
      crop,
      category,
      matchingFactors,
      limitingFactors,
      missingInformation,
      possibleAdjustments: Array.from(new Set(possibleAdjustments)),
      suitabilityExplanation,
      scoreForSorting,
    }
  })

  return results.sort((a, b) => b.scoreForSorting - a.scoreForSorting)
}
