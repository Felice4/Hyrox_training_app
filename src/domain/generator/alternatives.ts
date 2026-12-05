import type { Category, Equipment, Measurement } from '@/data/exercises/vocabulary'
import {
  CATEGORY_LABELS,
  HYROX_STATION_LABELS,
  MOVEMENT_PATTERN_LABELS,
  MUSCLE_GROUP_LABELS,
} from '@/data/exercises/vocabulary'
import type { TrainingLevel } from '@/domain/profile/vocabulary'
import { doseExercise } from './dosing'
import { estimateWorkoutItem } from './generateWorkout'
import { filterPool, MANUAL_ONLY_CATEGORIES } from './pool'
import type {
  GeneratedWorkout,
  GeneratorExercise,
  GeneratorProfile,
  HistorySession,
  PlannedSet,
} from './types'

export interface AlternativeInput {
  exerciseSlug: string
  exercises: readonly GeneratorExercise[]
  profile: GeneratorProfile
  unavailableEquipment?: readonly Equipment[] | undefined
  /** Übungen, die schon im Workout sind */
  excludeSlugs?: readonly string[] | undefined
  /** Höchstzahl (Standard 5); `Infinity` liefert alle ähnlichen Übungen der Bibliothek */
  limit?: number | undefined
  /**
   * `similar` (Standard): nur ähnliche Übungen. `all`: zusätzlich alle übrigen Übungen der
   * Bibliothek (nach den ähnlichen, `related: false`) – für den freien Tausch.
   */
  scope?: 'similar' | 'all' | undefined
}

export interface ExerciseSuggestion {
  exercise: GeneratorExercise
  /** Kurzer Grund für die Anzeige */
  reason: string
  similarity: number
  /** Ähnliche Übung (vergleichbarer Trainingseffekt); `false` nur bei `scope: 'all'` */
  related: boolean
}

const overlap = <T>(a: readonly T[], b: readonly T[]) => a.filter((x) => b.includes(x)).length

/**
 * Kategorien, in denen die Kategorie selbst die Ähnlichkeit ausmacht (Warm-up gegen
 * Warm-up, Dehnung gegen Mobility) – unabhängig von den Muskeln.
 */
const CATEGORY_FAMILIES: readonly (readonly Category[])[] = [
  ['warmup'],
  ['cooldown', 'mobility', 'recovery'],
]
const sameFamily = (a: Category, b: Category) =>
  CATEGORY_FAMILIES.some((family) => family.includes(a) && family.includes(b))

/**
 * Austauschübungen mit vergleichbarem Trainingseffekt (docs/GENERATOR.md, §4):
 * 1. gepflegte Alternativen, 2. gleiches Bewegungsmuster + gleiche Hauptmuskeln,
 * 3. gleiche HYROX-Station bzw. gleiche Kategorie und Trainingsart,
 * 4. gleiche Kategorie (Warm-up, Mobility/Cool-down) bzw. gleiche Kategorie mit
 *    gemeinsamen Hauptmuskeln, 5. gemeinsame Hauptmuskeln.
 * Skill-Übungen nur, wenn die Übung selbst eine ist (außer bei `scope: 'all'`);
 * Movement-Übungen immer nur untereinander (nur Warm-up/Cool-down, docs/MOVEMENT.md).
 * Es gelten dieselben Filter wie im Generator (Geräte, Einschränkungen, ausgeblendet).
 */
export function suggestAlternatives(input: AlternativeInput): ExerciseSuggestion[] {
  const original = input.exercises.find((e) => e.slug === input.exerciseSlug)
  if (!original) return []
  const exclude = new Set([original.slug, ...(input.excludeSlugs ?? [])])
  const pool = filterPool(input.exercises, input.profile, input.unavailableEquipment ?? [])
  const all = input.scope === 'all'

  const suggestions = pool.flatMap((candidate): ExerciseSuggestion[] => {
    if (exclude.has(candidate.slug)) return []
    // Skill-Übungen gelten nur für Skill-Übungen als ähnlich (freier Tausch: unter „Alle")
    const skillOnly = candidate.category === 'skill' && original.category !== 'skill'
    if (skillOnly && !all) return []
    // Movement-Übungen (und frühere Kampfsport-Drills) nur innerhalb ihrer Kategorie tauschen
    for (const manual of MANUAL_ONLY_CATEGORIES) {
      if ((candidate.category === manual) !== (original.category === manual)) return []
    }
    const curatedIndex = original.alternatives.indexOf(candidate.slug)
    const primaryOverlap = overlap(original.primaryMuscles, candidate.primaryMuscles)
    const samePattern = candidate.movementPattern === original.movementPattern
    const sameStation =
      original.hyroxStation !== undefined && candidate.hyroxStation === original.hyroxStation
    const sameEffect =
      candidate.category === original.category &&
      overlap(original.trainingTypes, candidate.trainingTypes) > 0 &&
      primaryOverlap > 0

    let base: number
    let reason: string
    if (skillOnly) {
      base = -100
      reason = CATEGORY_LABELS[candidate.category]
    } else if (curatedIndex >= 0) {
      base = 100 - curatedIndex
      reason = 'Empfohlene Alternative'
    } else if (samePattern && primaryOverlap > 0) {
      base = 50
      reason = `Gleiches Bewegungsmuster (${MOVEMENT_PATTERN_LABELS[original.movementPattern]}), ähnliche Muskeln`
    } else if (sameStation && original.hyroxStation) {
      base = 40
      reason = `Gleiche Station (${HYROX_STATION_LABELS[original.hyroxStation]})`
    } else if (sameEffect) {
      base = 20
      reason = 'Ähnlicher Trainingseffekt'
    } else if (
      sameFamily(original.category, candidate.category) ||
      (candidate.category === original.category && primaryOverlap > 0)
    ) {
      base = 10
      reason = `Gleiche Kategorie (${CATEGORY_LABELS[candidate.category]})`
    } else if (primaryOverlap > 0) {
      base = 0
      const shared = original.primaryMuscles.filter((m) => candidate.primaryMuscles.includes(m))
      reason = `Ähnliche Muskeln (${shared.map((m) => MUSCLE_GROUP_LABELS[m]).join(', ')})`
    } else if (all) {
      base = -100
      reason = CATEGORY_LABELS[candidate.category]
    } else {
      return []
    }

    // Die Stufe entscheidet zuerst; innerhalb der Stufe Muskeln, Messart und Vorliebe
    const similarity =
      base * 10 +
      primaryOverlap * 5 +
      overlap(original.secondaryMuscles, candidate.secondaryMuscles) +
      (candidate.measurement === original.measurement ? 5 : 0) +
      (candidate.preference === 'preferred' ? 3 : candidate.preference === 'disliked' ? -5 : 0)
    return [{ exercise: candidate, reason, similarity, related: base > -100 }]
  })

  return suggestions
    .sort(
      (a, b) => b.similarity - a.similarity || a.exercise.name.localeCompare(b.exercise.name, 'de'),
    )
    .slice(0, input.limit ?? 5)
}

export interface SwapContext {
  level: TrainingLevel
  history: readonly HistorySession[]
}

/** Vom Nutzer gewählte Dosierung beim Austausch (statt der vom Generator berechneten). */
export interface SwapDose {
  sets: PlannedSet[]
  /** Erfassung im Training (z. B. Zeit statt Wiederholungen) */
  measurement: Measurement
}

/**
 * Vorschlag des Generators für die Austauschübung an dieser Stelle (Rolle, Intensität,
 * im Zirkel die Rundenzahl) – Grundlage für die eigene Dosierung beim Austausch.
 */
export function proposeSwap(
  workout: GeneratedWorkout,
  blockIndex: number,
  itemIndex: number,
  replacement: GeneratorExercise,
  context: SwapContext,
): { sets: PlannedSet[]; note?: string | undefined } {
  const block = workout.blocks[blockIndex]
  const item = block?.items[itemIndex]
  if (!block || !item) return { sets: [] }
  return doseExercise(replacement, item.role, {
    intensity: workout.intensity,
    volumeFactor: 1,
    loadFactor: 1,
    history: context.history,
    fixedSets: block.rounds,
  })
}

/**
 * Tauscht eine Übung im fertigen Workout aus. Die Rolle bleibt (z. B. „Hauptübung Kraft"),
 * Sätze werden für die neue Übung neu dosiert; im Zirkel bleiben Runden und Pausen erhalten.
 * Gewichte werden nicht übertragen – nur aus der eigenen Leistung mit der neuen Übung.
 * Mit `dose` gelten die Sätze des Nutzers (im Zirkel mit den Runden und Pausen des Blocks).
 */
export function swapExercise(
  workout: GeneratedWorkout,
  blockIndex: number,
  itemIndex: number,
  replacement: GeneratorExercise,
  context: SwapContext,
  dose?: SwapDose,
): GeneratedWorkout {
  const block = workout.blocks[blockIndex]
  const item = block?.items[itemIndex]
  if (!block || !item) return workout

  const inCircuit = block.rounds !== undefined
  const dosed = proposeSwap(workout, blockIndex, itemIndex, replacement, context)
  // Im Zirkel bleiben die Pausen an ihrer Position (nur nach der letzten Übung einer Runde)
  const planned = dose?.sets ?? dosed.sets
  const sets: PlannedSet[] = inCircuit
    ? planned.map((set, i) => ({ ...set, restSec: item.sets[i]?.restSec ?? set.restSec }))
    : planned

  const newItem = {
    exerciseSlug: replacement.slug,
    exerciseName: replacement.name,
    role: item.role,
    sets,
    // Skill-Block: Zuordnung und Hinweis zur Stufe bleiben
    note: item.role === 'skill' ? item.note : dose ? undefined : dosed.note,
    skillSlug: item.skillSlug,
    measurement:
      dose && dose.measurement !== replacement.measurement ? dose.measurement : undefined,
    estimatedSec: estimateWorkoutItem(sets, replacement, context.level, block.type, inCircuit),
  }
  const blocks = workout.blocks.map((b, bi) =>
    bi === blockIndex
      ? { ...b, items: b.items.map((it, ii) => (ii === itemIndex ? newItem : it)) }
      : b,
  )
  const totalSec = blocks.reduce(
    (sum, b) => sum + b.items.reduce((s, it) => s + it.estimatedSec, 0),
    0,
  )
  return { ...workout, blocks, estimatedDurationMin: Math.round(totalSec / 60) }
}
