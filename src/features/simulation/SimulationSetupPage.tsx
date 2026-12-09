import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import type { PlannedWorkout } from '@/api/weekPlans'
import { CalendarIcon, ChevronLeftIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { SingleChoiceChips } from '@/components/ui/ChoiceChips'
import { EmptyState } from '@/components/ui/EmptyState'
import { OptionCards } from '@/components/ui/OptionCards'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import {
  DIVISION_LABELS,
  DIVISIONS,
  SIMULATION_FORMAT_HINTS,
  SIMULATION_FORMAT_LABELS,
  SIMULATION_FORMATS,
  type Division,
  type SimulationFormat,
} from '@/domain/simulation/formats'
import {
  buildSegments,
  buildSimulationWorkout,
  createSimulation,
  describeSegment,
  previousSimulation,
  simulationChoiceOf,
} from '@/domain/simulation/simulation'
import { useAuth } from '@/features/auth/authContext'
import { formatLongDay, plannedTitle } from '@/features/calendar/format'
import { usePlannedWorkout, useUpdatePlannedWorkout } from '@/features/calendar/usePlannedWorkouts'
import { moveChange } from '@/features/calendar/week'
import { useExerciseCatalog } from '@/features/exercises/useExerciseCatalog'
import { useProfileDetails } from '@/features/profile/useProfile'
import { useTodayCheckin } from '@/features/readiness/useCheckin'
import {
  readActiveSession,
  useActiveSessionKey,
  writeActiveSession,
} from '@/features/training/useActiveSession'
import { toLocalIsoDate } from '@/lib/date'
import { loadDraft, saveDraft } from '@/lib/localDraft'
import { formatDurationClock } from '@/lib/time'
import { useSimulations } from './useSimulations'

const dateFormat = new Intl.DateTimeFormat('de-DE', { day: 'numeric', month: 'numeric' })

interface Choice {
  format: SimulationFormat
  division: Division
}

const choiceKey = (userId: string) => `hyrox-coach:simulation-choice:${userId}`

function restoreChoice(stored: unknown): Choice | null {
  if (typeof stored !== 'object' || stored === null) return null
  const { format, division } = stored as Record<string, unknown>
  return SIMULATION_FORMATS.includes(format as never) && DIVISIONS.includes(division as never)
    ? { format: format as SimulationFormat, division: division as Division }
    : null
}

const backLinkClass =
  '-ml-2 mb-3 inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-medium text-fg-muted transition hover:bg-surface-raised hover:text-fg'

/**
 * Start einer HYROX-Simulation: Format und Division wählen (`/training/simulation`).
 * `?planned=<id>`: statt einer geplanten Einheit – gleich starten (die Einheit gilt nach dem
 * Speichern als erledigt) oder die Einheit im Plan in eine Simulation umwandeln.
 */
export function SimulationSetupPage() {
  const [params] = useSearchParams()
  const plannedId = params.get('planned') ?? ''
  const planned = usePlannedWorkout(plannedId)
  const [today] = useState(() => toLocalIsoDate())

  if (plannedId === '') return <SimulationSetup today={today} />

  const backLink = (
    <Link to={`/calendar/planned/${plannedId}`} className={backLinkClass}>
      <ChevronLeftIcon width={18} height={18} /> Geplante Einheit
    </Link>
  )
  if (planned.isPending) {
    return (
      <>
        {backLink}
        <div role="status" className="flex justify-center py-12">
          <Spinner className="text-accent" />
        </div>
      </>
    )
  }
  const data = planned.data
  if (!data || data.status === 'completed' || data.source === 'trainer' || data.date < today) {
    return (
      <>
        {backLink}
        <EmptyState icon={CalendarIcon} title="Einheit nicht verfügbar">
          Sie ist schon erledigt, liegt in der Vergangenheit oder wurde entfernt.
          <Link to="/training/simulation" className="mt-3 block font-medium text-accent">
            Simulation ohne geplante Einheit starten
          </Link>
        </EmptyState>
      </>
    )
  }
  return <SimulationSetup planned={data} today={today} backLink={backLink} />
}

function SimulationSetup({
  planned,
  today,
  backLink,
}: {
  planned?: PlannedWorkout | undefined
  today: string
  backLink?: ReactNode
}) {
  const auth = useAuth()
  const userId = auth.status === 'signedIn' ? auth.session.user.id : 'unbekannt'
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const details = useProfileDetails()
  const { catalog } = useExerciseCatalog()
  const simulations = useSimulations()
  const activeKey = useActiveSessionKey()
  const checkin = useTodayCheckin(today)
  const update = useUpdatePlannedWorkout()

  // Eine geplante Simulation gibt die Wahl vor; sonst die letzte Wahl, sonst die Division
  // aus dem Profil. `?format=short` (Einstiegstest) gibt das Format vor.
  const [choice, setChoice] = useState<Choice>(() => {
    const fromPlan = planned?.workout ? simulationChoiceOf(planned.workout) : undefined
    if (fromPlan) return fromPlan
    const requested = params.get('format')
    const format = SIMULATION_FORMATS.find((f) => f === requested)
    const stored = loadDraft(choiceKey(userId), null, restoreChoice)
    const female = details.data?.profile?.sex === 'female'
    const fallback: Choice = { format: 'full', division: female ? 'open_women' : 'open_men' }
    const choice = stored ?? fallback
    return format ? { ...choice, format } : choice
  })
  const [openedAt] = useState(() => new Date().toISOString())
  const segments = buildSegments(choice.format, choice.division)
  const previous = previousSimulation(simulations.data ?? [], choice.format, openedAt)
  const otherDay = planned !== undefined && planned.date !== today

  function launch() {
    const exercises = catalog.data?.exercises ?? []
    const session = createSimulation(
      choice.format,
      choice.division,
      new Date().toISOString(),
      () => crypto.randomUUID(),
      (slug) => exercises.find((e) => e.slug === slug)?.measurement ?? 'distance_time',
    )
    writeActiveSession(activeKey, {
      ...session,
      // Mit dem Speichern gilt die geplante Einheit als erledigt
      plannedWorkoutId: planned?.id,
      readinessCheckinId: checkin.data?.id,
    })
    void navigate('/training/active')
  }

  function start() {
    if (
      readActiveSession(activeKey) &&
      !window.confirm('Es läuft bereits ein Training. Dieses verwerfen und die Simulation starten?')
    ) {
      return
    }
    saveDraft(choiceKey(userId), choice)
    // Eine Einheit von einem anderen Tag wird zuerst auf heute verschoben
    if (planned && otherDay) {
      update.mutate({ id: planned.id, change: moveChange(planned, today) }, { onSuccess: launch })
    } else {
      launch()
    }
  }

  /** Geplante Einheit im Plan durch die Simulation ersetzen (Start dann an ihrem Tag). */
  function saveToPlan() {
    if (!planned) return
    saveDraft(choiceKey(userId), choice)
    const workout = buildSimulationWorkout(choice.format, choice.division)
    update.mutate(
      {
        id: planned.id,
        change: {
          workout,
          focus: 'hyrox',
          intensity: 'hard',
          durationMin: workout.targetDurationMin,
          status: 'planned',
          // Eine Simulation des Wettkampfplans bleibt eine; andere Wettkampf-Einheiten
          // werden ersetzt
          raceSessionType: planned.raceSessionType === 'simulation' ? 'simulation' : null,
        },
      },
      { onSuccess: () => void navigate(`/calendar/planned/${planned.id}`) },
    )
  }

  return (
    <>
      {backLink ?? (
        <Link to="/training" className={backLinkClass}>
          <ChevronLeftIcon width={18} height={18} /> Training
        </Link>
      )}
      <PageHeader
        title="HYROX-Simulation"
        subtitle="Rennuhr mit Zwischenzeit für jeden Lauf und jede Station."
      />
      <div className="flex flex-col gap-4">
        {planned && (
          <Card className="text-sm">
            <p className="mb-1 eyebrow">Statt deiner geplanten Einheit</p>
            <p>
              <span className="font-semibold">{plannedTitle(planned)}</span> ·{' '}
              {formatLongDay(planned.date)}
            </p>
            <p className="mt-1 text-fg-muted">
              {otherDay
                ? 'Speichere die Simulation für diesen Tag im Plan oder starte sie gleich heute – die Einheit wird dann auf heute verschoben.'
                : 'Starte die Simulation jetzt – die Einheit gilt nach dem Speichern als erledigt.'}
            </p>
          </Card>
        )}

        <Card className="flex flex-col gap-5">
          <OptionCards<SimulationFormat>
            label="Format"
            value={choice.format}
            options={SIMULATION_FORMATS.map((format) => ({
              value: format,
              label: SIMULATION_FORMAT_LABELS[format],
              description: SIMULATION_FORMAT_HINTS[format],
            }))}
            onChange={(format) => setChoice((c) => ({ ...c, format }))}
          />
          <SingleChoiceChips<Division>
            label="Division (Gewichte)"
            value={choice.division}
            options={DIVISIONS.map((division) => ({
              value: division,
              label: DIVISION_LABELS[division],
            }))}
            onChange={(division) => setChoice((c) => ({ ...c, division }))}
          />
        </Card>

        <Card>
          <div className="mb-2 flex items-baseline justify-between gap-3">
            <h2 className="eyebrow">Ablauf</h2>
            {previous && (
              <span className="text-sm text-fg-muted">
                Zuletzt {formatDurationClock(previous.totalSec)} am{' '}
                {dateFormat.format(new Date(previous.startedAt))}
              </span>
            )}
          </div>
          <ol className="divide-y divide-line">
            {segments.map((segment, index) => (
              <li key={index} className="flex items-baseline justify-between gap-3 py-2 text-sm">
                <span className={segment.kind === 'run' ? 'text-fg-muted' : 'font-semibold'}>
                  {segment.label}
                </span>
                <span className="text-right text-fg-muted">{describeSegment(segment)}</span>
              </li>
            ))}
          </ol>
        </Card>

        <p className="rounded-xl border border-hyrox/40 bg-hyrox/10 px-4 py-3 text-sm">
          Die Simulation enthält kein Warm-up – wärme dich vorher 10–15 Minuten auf und stelle die
          Gewichte bereit. Die Roxzone (Wechselweg) zählt zum Lauf.
        </p>

        {update.isError && (
          <p
            role="alert"
            className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm"
          >
            Die Einheit konnte nicht geändert werden. Bitte versuche es erneut.
          </p>
        )}

        {planned && otherDay && (
          <Button
            fullWidth
            className="min-h-14 text-lg"
            disabled={update.isPending}
            onClick={saveToPlan}
          >
            Für {formatLongDay(planned.date)} im Plan speichern
          </Button>
        )}
        <Button
          fullWidth
          variant={otherDay ? 'secondary' : 'primary'}
          className={otherDay ? undefined : 'min-h-14 text-lg'}
          disabled={catalog.isPending || update.isPending}
          onClick={start}
        >
          {otherDay ? 'Stattdessen heute starten' : 'Simulation vorbereiten'}
        </Button>
        {planned && !otherDay && (
          <Button variant="ghost" fullWidth disabled={update.isPending} onClick={saveToPlan}>
            Nur im Plan speichern
          </Button>
        )}
      </div>
    </>
  )
}
