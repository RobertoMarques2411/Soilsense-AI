import type { Garden, SoilAssessment } from '@/domain/models'
import { downloadTextFile, sanitizeCsvCell } from '@/lib/utils'

export function exportAssessmentJson(assessment: SoilAssessment, garden?: Garden): void {
  const payload = {
    application: 'SoilSense AI (Functional Prototype)',
    exportedAt: new Date().toISOString(),
    isDemo: assessment.isDemo,
    disclaimer:
      'Preliminary prototype assessment. Missing parameters are null (not zero). Not a laboratory certification.',
    garden: garden
      ? { id: garden.id, name: garden.name, locationLabel: garden.locationLabel, gardenType: garden.gardenType, isDemo: garden.isDemo }
      : { id: assessment.gardenId },
    assessment: {
      id: assessment.id,
      createdAt: assessment.createdAt,
      cropName: assessment.cropName,
      purpose: assessment.purpose,
      result: assessment.result,
      measurements: assessment.measurements.map((m) => ({
        parameterKey: m.parameterKey,
        dimension: m.dimension,
        value: m.value, // null remains null — never converted to 0
        unit: m.unit,
        dataSource: m.dataSource,
        measurementMethod: m.measurementMethod,
        status: m.status,
        recordedDate: m.recordedDate,
      })),
      observations: assessment.observations,
      environment: assessment.environment,
      recommendations: assessment.recommendations,
      userNotes: assessment.userNotes,
    },
  }
  downloadTextFile(
    `soilsense-assessment-${assessment.id}.json`,
    JSON.stringify(payload, null, 2),
    'application/json;charset=utf-8',
  )
}

export function exportAssessmentCsv(assessment: SoilAssessment, garden?: Garden): void {
  const header = [
    'Garden',
    'Assessment ID',
    'Date',
    'Is Demo',
    'Dimension',
    'Parameter',
    'Value',
    'Unit',
    'Status',
    'Data Source',
    'Method',
    'Reliability Note',
  ]
  const rows: string[][] = [header]

  for (const m of assessment.measurements) {
    rows.push([
      garden?.name ?? assessment.gardenId,
      assessment.id,
      m.recordedDate,
      m.isDemo ? 'YES (Demo Data)' : 'NO',
      m.dimension,
      m.parameterKey,
      m.value === null ? 'Not Available' : String(m.value),
      m.unit,
      m.status,
      m.dataSource,
      m.measurementMethod,
      m.reliabilityNote,
    ])
  }

  for (const o of assessment.observations) {
    rows.push([
      garden?.name ?? assessment.gardenId,
      assessment.id,
      o.date,
      assessment.isDemo ? 'YES (Demo Data)' : 'NO',
      o.dimension,
      `observation:${o.observationKey}`,
      o.selectedValue,
      'qualitative',
      'recorded',
      o.source,
      'User observation',
      o.reliabilityNote,
    ])
  }

  const csv = rows.map((row) => row.map(sanitizeCsvCell).join(',')).join('\r\n')
  downloadTextFile(
    `soilsense-measurements-${assessment.id}.csv`,
    csv,
    'text/csv;charset=utf-8',
  )
}
