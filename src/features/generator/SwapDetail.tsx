import { useState } from 'react'
import { ChevronLeftIcon } from '@/components/icons'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { CATEGORY_LABELS } from '@/data/exercises/vocabulary'
import type { ExerciseSuggestion, PlannedSet, SwapDose } from '@/domain/generator'
import {
  defaultValue,
  doseFromSets,
  doseModesFor,
  isValidDose,
  measurementForDose,
  offersWeight,
  setsFromDose,
  workingSetType,
  type CustomDose,
  type DoseMode,
} from '@/domain/generator/customDose'
import { VideoToggle } from '@/features/movement/VideoToggle'
import { DoseEditor } from './DoseEditor'
import { formatSeconds } from './doseFormat'
import { describeSetTarget } from './describe'

const sameDose = (a: CustomDose, b: CustomDose) =>
  a.mode === b.mode &&
  a.sets === b.sets &&
  a.value === b.value &&
  (a.weightKg ?? 0) === (b.weightKg ?? 0) &&
  a.restSec === b.restSec

/** Vorschlag der App in einer Zeile: „3 × 8 Wdh. · 20 kg · Pause 90 s". */
function describeProposal(sets: readonly PlannedSet[], inCircuit: boolean): string {
  const working = sets.filter((s) => s.type !== 'warmup')
  const first = working[0]
  if (!first) return ''
  const parts = [
    inCircuit
      ? `${describeSetTarget(first)} pro Runde`
      : `${working.length} × ${describeSetTarget(first)}`,
  ]
  if (first.weightKg !== undefined) parts.push(`${String(first.weightKg).replace('.', ',')} kg`)
  if (!inCircuit && first.restSec > 0) parts.push(`Pause ${formatSeconds(first.restSec)}`)
  return parts.join(' · ')
}

/**
 * Zweiter Schritt beim Austausch: Was ist das für eine Übung (Beschreibung, Ablauf,
 * Video) und wie möchte ich sie machen (Wiederholungen, Zeit oder Strecke)?
 * Unverändert übernommen gilt der Vorschlag der App (inkl. Aufwärmsätzen).
 */
export function SwapDetail({
  suggestion,
  proposed,
  circuitRests,
  onBack,
  onConfirm,
}: {
  suggestion: ExerciseSuggestion
  /** Vorschlag der App für diese Übung an dieser Stelle */
  proposed: readonly PlannedSet[]
  /** Im Zirkel: Pausen je Runde (Satzzahl = Runden) */
  circuitRests?: readonly number[] | undefined
  onBack: () => void
  /** `undefined` = Vorschlag der App übernehmen */
  onConfirm: (dose: SwapDose | undefined) => void
}) {
  const { exercise } = suggestion
  const initial = doseFromSets(proposed, exercise)
  const [dose, setDose] = useState<CustomDose>(initial)
  // Werte je Art merken, damit ein Wechsel hin und zurück nichts verliert
  const [values, setValues] = useState<Partial<Record<DoseMode, number>>>({
    [initial.mode]: initial.value,
  })
  const inCircuit = circuitRests !== undefined
  const changed = !sameDose(dose, initial)
  const valid = isValidDose(inCircuit ? { ...dose, sets: 1 } : dose)

  const changeMode = (mode: DoseMode) => {
    if (mode === dose.mode) return
    setValues({ ...values, [dose.mode]: dose.value })
    setDose({ ...dose, mode, value: values[mode] ?? defaultValue(mode, exercise) })
  }

  const confirm = () => {
    if (!changed) return onConfirm(undefined)
    onConfirm({
      sets: setsFromDose(dose, workingSetType(proposed), circuitRests),
      measurement: measurementForDose(dose, exercise.measurement),
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <button
        type="button"
        onClick={onBack}
        className="-ml-2 inline-flex min-h-11 items-center gap-1 self-start rounded-lg px-2 text-sm text-fg-muted hover:text-fg"
      >
        <ChevronLeftIcon width={18} height={18} />
        Zurück zur Auswahl
      </button>

      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap gap-2">
          <Badge tone="accent">{CATEGORY_LABELS[exercise.category]}</Badge>
          {suggestion.related && suggestion.reason !== CATEGORY_LABELS[exercise.category] && (
            <Badge>{suggestion.reason}</Badge>
          )}
        </div>
        <h3 className="text-xl font-semibold">{exercise.name}</h3>
        {exercise.description && <p className="text-sm text-fg-muted">{exercise.description}</p>}
        {exercise.instructions.length > 0 && (
          <details className="rounded-xl bg-surface-raised px-4 py-2 text-sm">
            <summary className="min-h-9 cursor-pointer content-center font-medium">
              So geht&apos;s ({exercise.instructions.length} Schritte)
            </summary>
            <ol className="mt-2 mb-1 flex list-decimal flex-col gap-1.5 pl-5">
              {exercise.instructions.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        )}
        <VideoToggle slug={exercise.slug} name={exercise.name} />
      </div>

      <DoseEditor
        dose={dose}
        modes={doseModesFor(exercise)}
        withWeight={offersWeight(exercise)}
        circuitRounds={circuitRests?.length}
        onModeChange={changeMode}
        onChange={setDose}
      />

      {proposed.length > 0 && (
        <p className="text-xs text-fg-muted">
          Vorschlag der App: {describeProposal(proposed, inCircuit)}
          {changed && (
            <>
              {' · '}
              <button
                type="button"
                className="font-medium text-accent"
                onClick={() => {
                  setDose(initial)
                  setValues({ [initial.mode]: initial.value })
                }}
              >
                zurücksetzen
              </button>
            </>
          )}
        </p>
      )}

      <Button fullWidth disabled={!valid} onClick={confirm}>
        Übung übernehmen
      </Button>
    </div>
  )
}
