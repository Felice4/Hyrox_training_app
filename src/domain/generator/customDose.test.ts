import { describe, expect, it } from 'vitest'
import type { LoadParams } from '@/data/exercises/schema'
import {
  doseFromSets,
  doseModesFor,
  isValidDose,
  measurementForDose,
  modeOfMeasurement,
  offersWeight,
  setsFromDose,
  workingSetType,
  type CustomDose,
} from './customDose'

const squat = {
  measurement: 'weight_reps' as const,
  equipment: ['barbell' as const],
  loadParams: { sets: [3, 5], reps: [4, 8], restSec: [120, 180] } as LoadParams,
}
const plank = {
  measurement: 'time' as const,
  equipment: [],
  loadParams: { sets: [2, 4], durationSec: [20, 60], restSec: [30, 60] } as LoadParams,
}

describe('eigene Dosierung', () => {
  it('bietet Wiederholungen, Zeit und Strecke an – Kalorien nur an Kalorien-Geräten', () => {
    expect(doseModesFor(squat)).toEqual(['reps', 'time', 'distance'])
    expect(doseModesFor({ measurement: 'calories' })).toEqual(['calories', 'time', 'distance'])
  })

  it('leitet die Art aus der Messart ab', () => {
    expect(modeOfMeasurement('weight_reps')).toBe('reps')
    expect(modeOfMeasurement('time')).toBe('time')
    expect(modeOfMeasurement('distance_time')).toBe('distance')
    expect(modeOfMeasurement('calories')).toBe('calories')
  })

  it('wählt die Erfassung im Training passend zu Art und Gewicht', () => {
    expect(measurementForDose({ mode: 'reps' }, 'time')).toBe('reps')
    expect(measurementForDose({ mode: 'reps', weightKg: 20 }, 'reps')).toBe('weight_reps')
    expect(measurementForDose({ mode: 'time', weightKg: 0 }, 'weight_reps')).toBe('time')
    expect(measurementForDose({ mode: 'time', weightKg: 16 }, 'reps')).toBe('weight_time')
    expect(measurementForDose({ mode: 'distance' }, 'reps')).toBe('distance_time')
    expect(measurementForDose({ mode: 'distance' }, 'distance')).toBe('distance')
    expect(measurementForDose({ mode: 'distance', weightKg: 24 }, 'reps')).toBe('weight_distance')
  })

  it('Gewicht nur bei Übungen mit Gewicht oder Gerät', () => {
    expect(offersWeight(squat)).toBe(true)
    expect(offersWeight(plank)).toBe(false)
  })

  it('übernimmt den Vorschlag des Generators ohne Aufwärmsätze', () => {
    const dose = doseFromSets(
      [
        { type: 'warmup', reps: 8, restSec: 60 },
        { type: 'working', reps: 5, weightKg: 100, restSec: 180 },
        { type: 'working', reps: 5, weightKg: 100, restSec: 180 },
      ],
      squat,
    )
    expect(dose).toEqual({ mode: 'reps', sets: 2, value: 5, weightKg: 100, restSec: 180 })
  })

  it('baut gleiche Sätze aus der Dosierung', () => {
    const dose: CustomDose = { mode: 'time', sets: 3, value: 45, restSec: 30 }
    const sets = setsFromDose(dose, 'working')
    expect(sets).toHaveLength(3)
    expect(sets.every((s) => s.durationSec === 45 && s.restSec === 30 && !s.reps)).toBe(true)
  })

  it('behält im Zirkel Rundenzahl und Pausen', () => {
    const dose: CustomDose = { mode: 'reps', sets: 5, value: 12, weightKg: 0, restSec: 99 }
    const sets = setsFromDose(dose, 'round', [0, 0, 90])
    expect(sets.map((s) => s.restSec)).toEqual([0, 0, 90])
    expect(sets.every((s) => s.reps === 12 && s.weightKg === undefined)).toBe(true)
  })

  it('prüft die Grenzen', () => {
    const ok: CustomDose = { mode: 'reps', sets: 3, value: 10, restSec: 60 }
    expect(isValidDose(ok)).toBe(true)
    expect(isValidDose({ ...ok, sets: 0 })).toBe(false)
    expect(isValidDose({ ...ok, value: 2.5 })).toBe(false)
    expect(isValidDose({ ...ok, mode: 'time', value: 2 })).toBe(false)
    expect(isValidDose({ ...ok, weightKg: -1 })).toBe(false)
    expect(isValidDose({ ...ok, restSec: Number.NaN })).toBe(false)
  })

  it('übernimmt die Satzart der Arbeitssätze', () => {
    expect(
      workingSetType([
        { type: 'warmup', restSec: 0 },
        { type: 'interval', restSec: 0 },
      ]),
    ).toBe('interval')
    expect(workingSetType([])).toBe('working')
  })
})
