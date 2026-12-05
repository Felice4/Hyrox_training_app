import { useState } from 'react'
import { Chip } from '@/components/ui/Chip'
import {
  DOSE_LIMITS,
  DOSE_MODE_LABELS,
  type CustomDose,
  type DoseMode,
} from '@/domain/generator/customDose'
import { formatSeconds } from './doseFormat'

const formatMeters = (m: number) =>
  m >= 1000 ? `${String(m / 1000).replace('.', ',')} km` : `${m} m`
const formatKg = (kg: number) => (kg > 0 ? `${String(kg).replace('.', ',')} kg` : 'ohne')

/** Schrittweite, die mit dem Wert wächst (feine Schritte bei kleinen Werten). */
const growingStep =
  (steps: readonly (readonly [number, number])[], last: number) => (value: number) =>
    steps.find(([below]) => value < below)?.[1] ?? last

const TIME_STEP = growingStep(
  [
    [60, 5],
    [300, 15],
    [600, 30],
  ],
  60,
)
const DISTANCE_STEP = growingStep(
  [
    [100, 10],
    [400, 25],
    [1000, 50],
    [5000, 100],
  ],
  500,
)

const PRESETS: Partial<Record<DoseMode, { values: number[]; format: (v: number) => string }>> = {
  time: { values: [20, 30, 45, 60, 90, 120, 180, 300], format: formatSeconds },
  distance: { values: [100, 200, 250, 400, 500, 1000], format: formatMeters },
}

const VALUE_FIELD: Record<
  DoseMode,
  { label: string; step: (v: number) => number; format: (v: number) => string }
> = {
  reps: { label: 'Wiederholungen', step: () => 1, format: (v) => `${v} Wdh.` },
  time: { label: 'Dauer je Satz', step: TIME_STEP, format: formatSeconds },
  distance: { label: 'Strecke je Satz', step: DISTANCE_STEP, format: formatMeters },
  calories: { label: 'Kalorien je Satz', step: () => 1, format: (v) => `${v} kcal` },
}

/**
 * Eigene Dosierung beim Austausch: Art (Wiederholungen, Zeit, Strecke), Sätze, Wert,
 * Gewicht und Pause. Im Zirkel geben die Runden Satzzahl und Pausen vor.
 */
export function DoseEditor({
  dose,
  modes,
  withWeight,
  circuitRounds,
  onModeChange,
  onChange,
}: {
  dose: CustomDose
  modes: readonly DoseMode[]
  withWeight: boolean
  /** Im Zirkel: Rundenzahl (Sätze und Pausen sind dann fest) */
  circuitRounds?: number | undefined
  onModeChange: (mode: DoseMode) => void
  onChange: (dose: CustomDose) => void
}) {
  const field = VALUE_FIELD[dose.mode]
  const presets = PRESETS[dose.mode]
  const valueLimits = DOSE_LIMITS[dose.mode]

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-sm font-medium text-fg-muted">
          Wie möchtest du sie machen?
        </legend>
        <div role="radiogroup" className="flex flex-wrap gap-2">
          {modes.map((mode) => (
            <Chip
              key={mode}
              selected={dose.mode === mode}
              role="radio"
              aria-checked={dose.mode === mode}
              onClick={() => onModeChange(mode)}
            >
              {DOSE_MODE_LABELS[mode]}
            </Chip>
          ))}
        </div>
      </fieldset>

      <div className="grid grid-cols-2 gap-x-4 gap-y-4">
        {circuitRounds === undefined ? (
          <DoseStepper
            label="Sätze"
            value={dose.sets}
            limits={DOSE_LIMITS.sets}
            step={() => 1}
            format={String}
            onChange={(sets) => onChange({ ...dose, sets })}
          />
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-xs text-fg-muted">Runden</span>
            <span className="flex min-h-10 items-center font-semibold">
              {circuitRounds} (vom Zirkel)
            </span>
          </div>
        )}
        <DoseStepper
          label={field.label}
          value={dose.value}
          limits={valueLimits}
          step={field.step}
          format={field.format}
          onChange={(value) => onChange({ ...dose, value })}
        />
        {withWeight && (
          <DoseStepper
            label="Gewicht (optional)"
            value={dose.weightKg ?? 0}
            limits={DOSE_LIMITS.weightKg}
            step={(v) => (v < 20 ? 1 : 2.5)}
            format={formatKg}
            editable
            onChange={(weightKg) =>
              onChange({ ...dose, weightKg: weightKg > 0 ? weightKg : undefined })
            }
          />
        )}
        {circuitRounds === undefined && (
          <DoseStepper
            label="Pause nach jedem Satz"
            value={dose.restSec}
            limits={DOSE_LIMITS.restSec}
            step={(v) => (v < 60 ? 5 : 15)}
            format={(v) => (v === 0 ? 'keine' : formatSeconds(v))}
            onChange={(restSec) => onChange({ ...dose, restSec })}
          />
        )}
      </div>

      {presets && (
        <div className="flex flex-wrap gap-2" aria-label="Schnellauswahl">
          {presets.values.map((value) => (
            <Chip
              key={value}
              selected={dose.value === value}
              onClick={() => onChange({ ...dose, value })}
            >
              {presets.format(value)}
            </Chip>
          ))}
        </div>
      )}
    </div>
  )
}

/** Wert mit − / +; Schritte wachsen mit dem Wert. `editable`: Wert auch eintippen. */
function DoseStepper({
  label,
  value,
  limits: [min, max],
  step,
  format,
  editable = false,
  onChange,
}: {
  label: string
  value: number
  limits: readonly [number, number]
  step: (value: number) => number
  format: (value: number) => string
  editable?: boolean
  onChange: (value: number) => void
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const set = (next: number) => onChange(Math.min(max, Math.max(min, Math.round(next * 10) / 10)))
  const down = () => {
    const s = step(value - 1)
    // Auf das Raster einrasten (z. B. 47 s → 45 s)
    set(value % s === 0 ? value - s : value - (value % s))
  }
  const up = () => {
    const s = step(value)
    set(value % s === 0 ? value + s : value + (s - (value % s)))
  }
  const commit = () => {
    if (draft === null) return
    const parsed = Number(draft.replace(',', '.'))
    if (draft.trim() === '') set(0)
    else if (Number.isFinite(parsed)) set(parsed)
    setDraft(null)
  }
  const button =
    'grid size-10 shrink-0 place-items-center rounded-lg border border-line-strong bg-surface-raised text-lg font-semibold transition hover:bg-surface-high active:scale-95 disabled:opacity-40'

  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs text-fg-muted">{label}</span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={button}
          disabled={value <= min}
          onClick={down}
          aria-label={`${label} verringern`}
        >
          −
        </button>
        {editable ? (
          <input
            type="text"
            inputMode="decimal"
            aria-label={label}
            className="min-w-0 flex-1 rounded-lg border border-line bg-surface px-1 py-2 text-center font-semibold"
            value={draft ?? (value > 0 ? String(value).replace('.', ',') : '')}
            placeholder="ohne"
            onFocus={(e) => e.currentTarget.select()}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
          />
        ) : (
          <output className="min-w-0 flex-1 text-center font-semibold" aria-live="polite">
            {format(value)}
          </output>
        )}
        <button
          type="button"
          className={button}
          disabled={value >= max}
          onClick={up}
          aria-label={`${label} erhöhen`}
        >
          +
        </button>
      </div>
    </div>
  )
}
