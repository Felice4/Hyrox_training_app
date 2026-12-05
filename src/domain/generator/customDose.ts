import type { Measurement } from '@/data/exercises/vocabulary'
import type { GeneratorExercise, PlannedSet, SetType } from './types'

/**
 * Eigene Dosierung beim Austausch (docs/GENERATOR.md §4): Der Nutzer wählt, ob er eine
 * Übung nach Wiederholungen, Zeit oder Strecke macht, und legt Sätze, Wert, Gewicht und
 * Pause selbst fest. Die gewählte Art bestimmt, was im Training erfasst wird.
 */

export const DOSE_MODES = ['reps', 'time', 'distance', 'calories'] as const
export type DoseMode = (typeof DOSE_MODES)[number]

export const DOSE_MODE_LABELS: Record<DoseMode, string> = {
  reps: 'Wiederholungen',
  time: 'Zeit',
  distance: 'Strecke',
  calories: 'Kalorien',
}

export interface CustomDose {
  mode: DoseMode
  sets: number
  /** Wiederholungen, Sekunden, Meter bzw. Kalorien – je nach `mode` */
  value: number
  /** Zusatzgewicht in kg (leer = ohne) */
  weightKg?: number | undefined
  restSec: number
}

export const DOSE_LIMITS = {
  sets: [1, 10],
  reps: [1, 200],
  time: [5, 3600],
  distance: [10, 42195],
  calories: [1, 500],
  weightKg: [0, 500],
  restSec: [0, 600],
} as const

const clamp = (value: number, [min, max]: readonly [number, number]) =>
  Math.min(max, Math.max(min, value))

/** Welche Arten für eine Übung angeboten werden (Kalorien nur an Geräten mit Kalorien). */
export function doseModesFor(exercise: Pick<GeneratorExercise, 'measurement'>): DoseMode[] {
  return exercise.measurement === 'calories'
    ? ['calories', 'time', 'distance']
    : ['reps', 'time', 'distance']
}

/** Art passend zur Messart der Übung. */
export function modeOfMeasurement(measurement: Measurement): DoseMode {
  switch (measurement) {
    case 'weight_reps':
    case 'reps':
      return 'reps'
    case 'weight_time':
    case 'time':
      return 'time'
    case 'weight_distance':
    case 'distance':
    case 'distance_time':
      return 'distance'
    case 'calories':
      return 'calories'
  }
}

/** Ob für die Übung ein Gewicht angeboten wird (Messart mit Gewicht oder Gerät nötig). */
export function offersWeight(exercise: Pick<GeneratorExercise, 'measurement' | 'equipment'>) {
  return exercise.measurement.startsWith('weight_') || exercise.equipment.length > 0
}

/**
 * Messart für die gewählte Art. Bei der eigenen Art bleibt die Messart der Übung
 * (z. B. Strecke mit Zeit beim Laufen); Strecken ohne Gewicht werden mit Zeit erfasst.
 */
export function measurementForDose(
  dose: Pick<CustomDose, 'mode' | 'weightKg'>,
  original: Measurement,
): Measurement {
  const weighted = dose.weightKg !== undefined && dose.weightKg > 0
  switch (dose.mode) {
    case 'reps':
      return weighted ? 'weight_reps' : 'reps'
    case 'time':
      return weighted ? 'weight_time' : 'time'
    case 'distance':
      if (weighted) return 'weight_distance'
      return original === 'distance' ? 'distance' : 'distance_time'
    case 'calories':
      return 'calories'
  }
}

const midpoint = (range: readonly [number, number] | undefined) =>
  range ? Math.round((range[0] + range[1]) / 2) : undefined

/** Startwert einer Art: aus der Übung, sonst ein üblicher Wert. */
export function defaultValue(mode: DoseMode, exercise: Pick<GeneratorExercise, 'loadParams'>) {
  const load = exercise.loadParams
  switch (mode) {
    case 'reps':
      return midpoint(load.reps) ?? 10
    case 'time':
      return midpoint(load.durationSec) ?? 45
    case 'distance':
      return midpoint(load.distanceM) ?? 200
    case 'calories':
      return midpoint(load.calories) ?? 15
  }
}

function valueOf(set: PlannedSet, mode: DoseMode): number | undefined {
  switch (mode) {
    case 'reps':
      return set.reps
    case 'time':
      return set.durationSec
    case 'distance':
      return set.distanceM
    case 'calories':
      return set.calories
  }
}

/** Vorschlag zum Bearbeiten: aus der vom Generator dosierten Fassung (ohne Aufwärmsätze). */
export function doseFromSets(
  sets: readonly PlannedSet[],
  exercise: Pick<GeneratorExercise, 'measurement' | 'loadParams'>,
): CustomDose {
  const working = sets.filter((s) => s.type !== 'warmup')
  const first = working[0] ?? sets[0]
  const mode = modeOfMeasurement(exercise.measurement)
  return {
    mode,
    sets: Math.max(1, working.length),
    value: (first && valueOf(first, mode)) ?? defaultValue(mode, exercise),
    weightKg: first?.weightKg,
    restSec: first?.restSec ?? 60,
  }
}

/** Ob die Dosierung gültig ist (alle Werte im erlaubten Bereich). */
export function isValidDose(dose: CustomDose): boolean {
  const inRange = (value: number, [min, max]: readonly [number, number]) =>
    Number.isFinite(value) && value >= min && value <= max
  return (
    Number.isInteger(dose.sets) &&
    inRange(dose.sets, DOSE_LIMITS.sets) &&
    inRange(dose.value, DOSE_LIMITS[dose.mode]) &&
    (dose.mode !== 'reps' || Number.isInteger(dose.value)) &&
    (dose.weightKg === undefined || inRange(dose.weightKg, DOSE_LIMITS.weightKg)) &&
    inRange(dose.restSec, DOSE_LIMITS.restSec)
  )
}

/**
 * Sätze aus der eigenen Dosierung. `type` ist die Satzart der Rolle (Arbeitssatz,
 * Intervall, Runde). Im Zirkel (`circuitRests`) bleiben Satzzahl und Pausen der Runden.
 */
export function setsFromDose(
  dose: CustomDose,
  type: SetType,
  circuitRests?: readonly number[],
): PlannedSet[] {
  const count = circuitRests ? circuitRests.length : clamp(dose.sets, DOSE_LIMITS.sets)
  const value = clamp(dose.value, DOSE_LIMITS[dose.mode])
  const weightKg = dose.weightKg !== undefined && dose.weightKg > 0 ? dose.weightKg : undefined
  return Array.from({ length: count }, (_, i) => ({
    type,
    reps: dose.mode === 'reps' ? Math.round(value) : undefined,
    durationSec: dose.mode === 'time' ? Math.round(value) : undefined,
    distanceM: dose.mode === 'distance' ? Math.round(value) : undefined,
    calories: dose.mode === 'calories' ? Math.round(value) : undefined,
    weightKg,
    restSec: circuitRests ? (circuitRests[i] ?? 0) : clamp(dose.restSec, DOSE_LIMITS.restSec),
  }))
}

/** Satzart für eigene Sätze: die der geplanten Arbeitssätze. */
export function workingSetType(sets: readonly PlannedSet[]): SetType {
  return sets.find((s) => s.type !== 'warmup')?.type ?? 'working'
}
