import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { toReadinessInput } from '@/api/readiness'
import type { PlannedWorkout, PlannedWorkoutChange } from '@/api/weekPlans'
import { CalendarIcon, ChevronLeftIcon } from '@/components/icons'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/EmptyState'
import { Spinner } from '@/components/ui/Spinner'
import {
  addSkill,
  proposeSwap,
  removeSkill,
  ruleBasedGenerator,
  swapExercise,
  type GeneratedWorkout,
  type WorkoutRequest,
} from '@/domain/generator'
import { filterPool } from '@/domain/generator/pool'
import { addMovement, removeMovement } from '@/domain/movement/placement'
import { isSimulationWorkout } from '@/domain/simulation/simulation'
import { GeneratorForm } from '@/features/generator/GeneratorForm'
import { newSeed, toGeneratorProfile, toSkillBlockSetting } from '@/features/generator/inputs'
import { skillOptions } from '@/features/generator/skillOptions'
import { INTENSITY_LABELS } from '@/features/generator/labels'
import { WorkoutPreview } from '@/features/generator/WorkoutPreview'
import { TrainerAppointmentDetail } from '@/features/manualEntry/TrainerAppointmentDetail'
import { readActiveSession, useActiveSessionKey } from '@/features/training/useActiveSession'
import { useStartTraining } from '@/features/training/useStartTraining'
import { READINESS } from '@/domain/generator/config'
import { readinessStatus } from '@/domain/readiness/readiness'
import { useTodayCheckin } from '@/features/readiness/useCheckin'
import { toLocalIsoDate } from '@/lib/date'
import { formatLongDay, formatShortDay, plannedTitle } from './format'
import { regeneratePlanned, requestFor, type PlanningData } from './planning'
import {
  useDeletePlannedWorkout,
  usePlannedWorkout,
  useUpdatePlannedWorkout,
} from './usePlannedWorkouts'
import { usePlanningData } from './usePlanningData'
import { PlanActions } from './PlanActions'
import { moveChange, weekStartOf } from './week'

export function PlannedWorkoutPage() {
  const { id = '' } = useParams()
  const planning = usePlanningData()
  const planned = usePlannedWorkout(id)
  const location = useLocation()
  // Zurück an die Stelle im Kalender, von der aus geöffnet wurde (z. B. Monatsansicht)
  const state: unknown = location.state
  const from =
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'string' &&
    state.from.startsWith('/calendar')
      ? state.from
      : undefined

  const backLink = (week?: string) => (
    <Link
      to={from ?? (week ? `/calendar?week=${week}` : '/calendar')}
      className="-ml-2 mb-4 inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm text-fg-muted hover:text-fg"
    >
      <ChevronLeftIcon width={18} height={18} />
      Kalender
    </Link>
  )

  if (planning.status === 'loading' || planned.isPending) {
    return (
      <>
        {backLink()}
        <div role="status" className="flex justify-center py-12">
          <Spinner className="text-accent" />
        </div>
      </>
    )
  }
  if (planning.status === 'error' || planned.isError) {
    return (
      <>
        {backLink()}
        <EmptyState icon={CalendarIcon} title="Daten konnten nicht geladen werden">
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              if (planning.status === 'error') planning.retry()
              void planned.refetch()
            }}
          >
            Erneut versuchen
          </Button>
        </EmptyState>
      </>
    )
  }
  if (!planned.data) {
    return (
      <>
        {backLink()}
        <EmptyState icon={CalendarIcon} title="Einheit nicht gefunden">
          Sie wurde vermutlich entfernt oder durch eine Neuplanung ersetzt.
        </EmptyState>
      </>
    )
  }

  return (
    <>
      {backLink(weekStartOf(planned.data.date))}
      {/* key: nach dem Neuladen (z. B. verschoben) mit frischem Zustand anzeigen */}
      {planned.data.source === 'trainer' ? (
        <TrainerAppointmentDetail key={planned.data.id} planned={planned.data} />
      ) : (
        <PlannedDetail key={planned.data.id} planned={planned.data} data={planning.data} />
      )}
    </>
  )
}

function PlannedDetail({ planned, data }: { planned: PlannedWorkout; data: PlanningData }) {
  const navigate = useNavigate()
  const [today] = useState(() => toLocalIsoDate())
  const checkin = useTodayCheckin(today)
  // Check-in von heute gilt nur für die Einheit am heutigen Tag
  const readiness =
    checkin.data && planned.date === today ? toReadinessInput(checkin.data) : undefined
  const lowReadiness =
    checkin.data && planned.date === today && checkin.data.score < READINESS.reduceBelow
      ? readinessStatus(checkin.data.score)
      : undefined
  const update = useUpdatePlannedWorkout()
  const remove = useDeletePlannedWorkout()
  const startTraining = useStartTraining(data.exercises)
  const activeKey = useActiveSessionKey()
  const [hasActive] = useState(() => readActiveSession(activeKey) !== null)

  // Sofort anzeigen, im Hintergrund speichern (Austausch soll sich nicht träge anfühlen)
  const [localWorkout, setLocalWorkout] = useState<GeneratedWorkout | null>(null)
  const workout = localWorkout ?? planned.workout
  const [editing, setEditing] = useState(false)

  const completed = planned.status === 'completed'
  const skipped = planned.status === 'skipped'
  const isPast = planned.date < today
  const editable = !completed && !isPast
  const profile = toGeneratorProfile(data.details)
  const isSimulation =
    planned.raceSessionType === 'simulation' || (workout !== null && isSimulationWorkout(workout))

  function save(change: PlannedWorkoutChange, onSaved?: () => void) {
    update.mutate({ id: planned.id, change }, { onSuccess: onSaved })
  }

  function regenerate(request: WorkoutRequest) {
    const next = regeneratePlanned(data, planned, request, today, newSeed())
    setLocalWorkout(next.workout)
    setEditing(false)
    save({
      workout: next.workout,
      focus: request.focus,
      intensity: request.intensity,
      durationMin: next.workout.targetDurationMin,
      raceSessionType: next.raceSessionType,
    })
    window.scrollTo({ top: 0 })
  }

  function start(current: GeneratedWorkout) {
    // Eine Einheit von einem anderen Tag wird zuerst auf heute verschoben
    if (planned.date !== today) {
      save(moveChange(planned, today), () => startTraining(current, planned.id))
    } else {
      startTraining(current, planned.id)
    }
  }

  function deletePlanned() {
    if (!window.confirm('Diese Einheit entfernen?')) return
    remove.mutate(planned.id, {
      onSuccess: () => void navigate(`/calendar?week=${weekStartOf(planned.date)}`),
    })
  }

  return (
    <div className="flex flex-col gap-4">
      <header>
        <div className="flex flex-wrap items-center gap-2">
          {completed ? (
            <Badge tone="accent">Erledigt</Badge>
          ) : skipped ? (
            <Badge>Ausgefallen</Badge>
          ) : isPast ? (
            <Badge>Nicht absolviert</Badge>
          ) : (
            <Badge tone="accent">Geplant</Badge>
          )}
          {planned.source === 'manual' && <Badge tone="hyrox">Spontan</Badge>}
          {planned.raceSessionType && <Badge tone="hyrox">Wettkampfplan</Badge>}
        </div>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-wide uppercase">
          {plannedTitle(planned)}
        </h1>
        <p className="text-fg-muted">
          {formatLongDay(planned.date)} · {planned.durationMin} min ·{' '}
          {INTENSITY_LABELS[planned.intensity]}
        </p>
        {planned.originalDate && (
          <p className="text-sm text-fg-muted">
            Verschoben von {formatShortDay(planned.originalDate)}
          </p>
        )}
      </header>

      {(update.isError || remove.isError) && (
        <p
          role="alert"
          className="rounded-xl border border-danger/40 bg-danger/10 px-4 py-3 text-sm"
        >
          Die Änderung konnte nicht gespeichert werden. Bitte versuche es erneut.
        </p>
      )}

      {editable && !skipped && isSimulation && (
        <Link
          to={`/training/simulation?planned=${planned.id}`}
          className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-hyrox/40 bg-hyrox/10 px-4 py-3 text-sm"
        >
          <span>
            <span className="block font-semibold">Mit Rennuhr absolvieren</span>
            <span className="block text-fg-muted">
              Zwischenzeiten je Lauf und Station – die Einheit gilt danach als erledigt
            </span>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      )}

      {completed && (
        <Card className="text-sm text-fg-muted">
          Diese Einheit hast du absolviert. Sie gehört zu deinem Trainingsverlauf und bleibt
          unverändert.
        </Card>
      )}

      {editable && (
        <PlanActions
          planned={planned}
          today={today}
          busy={update.isPending || remove.isPending}
          onMove={(date) => save(moveChange(planned, date))}
          onToggleSkipped={() => save({ status: skipped ? 'planned' : 'skipped' })}
          onDelete={deletePlanned}
        />
      )}

      {editable && !skipped && !isSimulation && (
        <Link
          to={`/training/simulation?planned=${planned.id}`}
          className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line bg-surface-raised px-4 py-3 text-sm transition hover:border-line-strong"
        >
          <span>
            <span className="block font-semibold">Stattdessen HYROX-Simulation</span>
            <span className="block text-fg-muted">
              Im Plan speichern oder gleich mit der Rennuhr starten
            </span>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      )}

      {isPast && !completed && (
        <Card className="flex flex-col gap-3 text-sm text-fg-muted">
          Diese Einheit liegt in der Vergangenheit und kann nicht mehr geändert werden.
          <Button variant="ghost" className="self-start" onClick={deletePlanned}>
            Einheit entfernen
          </Button>
        </Card>
      )}

      {editable && !skipped && workout && !editing && lowReadiness && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-hyrox/40 bg-hyrox/10 px-4 py-3 text-sm"
        >
          <p>
            Deine Tagesform heute: <strong>{lowReadiness.label}</strong>. {lowReadiness.advice}
          </p>
          <Button
            variant="secondary"
            className="self-start"
            onClick={() => regenerate(requestFor(planned, readiness))}
          >
            Einheit an Tagesform anpassen
          </Button>
        </div>
      )}

      {editable && !skipped && (editing || !workout) && (
        <>
          {!workout && (
            <p className="text-sm text-fg-muted">
              Für diese Einheit ist noch kein Workout gespeichert. Erzeuge es jetzt:
            </p>
          )}
          <GeneratorForm
            initial={requestFor(planned, readiness)}
            profileEquipment={profile.availableEquipment}
            onSubmit={regenerate}
            checkin={readiness}
          />
          {workout && (
            <Button variant="ghost" onClick={() => setEditing(false)}>
              Abbrechen
            </Button>
          )}
        </>
      )}

      {workout && !editing && (
        <WorkoutView
          workout={workout}
          interactive={editable && !skipped}
          canStart={editable && !skipped && !hasActive}
          startHint={
            hasActive
              ? 'Es läuft bereits ein Training.'
              : planned.date !== today
                ? 'Die Einheit wird dabei auf heute verschoben.'
                : undefined
          }
          data={data}
          onStart={() => start(workout)}
          onRegenerate={() => regenerate(requestFor(planned, readiness))}
          onEdit={() => setEditing(true)}
          onRecovery={() =>
            regenerate({ ...requestFor(planned, readiness), focus: 'recovery', intensity: 'easy' })
          }
          onChange={(next) => {
            setLocalWorkout(next)
            save({ workout: next })
          }}
        />
      )}
    </div>
  )
}

function WorkoutView({
  workout,
  interactive,
  canStart,
  startHint,
  data,
  onStart,
  onRegenerate,
  onEdit,
  onRecovery,
  onChange,
}: {
  workout: GeneratedWorkout
  interactive: boolean
  canStart: boolean
  startHint: string | undefined
  data: PlanningData
  onStart: () => void
  onRegenerate: () => void
  onEdit: () => void
  onRecovery: () => void
  onChange: (workout: GeneratedWorkout) => void
}) {
  const profile = toGeneratorProfile(data.details)
  const slugsInWorkout = workout.blocks.flatMap((b) => b.items.map((i) => i.exerciseSlug))

  if (!interactive) {
    return (
      <Card>
        <h2 className="mb-2 eyebrow">Geplantes Workout</h2>
        {workout.blocks.map((block) => (
          <p key={block.type} className="text-sm">
            {block.items.map((item) => item.exerciseName).join(' · ')}
          </p>
        ))}
      </Card>
    )
  }

  return (
    <WorkoutPreview
      workout={workout}
      backTo="/calendar"
      startHint={startHint}
      startDisabled={!canStart}
      onStart={onStart}
      onRegenerate={onRegenerate}
      onEdit={onEdit}
      onSwitchToRecovery={onRecovery}
      alternativesFor={(slug) =>
        ruleBasedGenerator.suggestAlternatives({
          exerciseSlug: slug,
          exercises: data.exercises,
          profile,
          excludeSlugs: slugsInWorkout,
          limit: Infinity,
          scope: 'all',
        })
      }
      skills={{
        options: skillOptions(data.skillGoals ?? []),
        onAdd: (practice) =>
          onChange(
            addSkill(workout, practice, toSkillBlockSetting(data.details), {
              exercises: filterPool(data.exercises, profile),
              level: profile.trainingLevel,
              intensity: workout.intensity,
              history: data.history,
            }),
          ),
        onRemove: (skillSlug) => onChange(removeSkill(workout, skillSlug)),
      }}
      movement={{
        exercises: data.exercises,
        onAdd: (exercise, placement) => onChange(addMovement(workout, exercise, placement)),
        onRemove: (slug) => onChange(removeMovement(workout, slug)),
      }}
      proposeFor={(blockIndex, itemIndex, exercise) =>
        proposeSwap(workout, blockIndex, itemIndex, exercise, {
          level: profile.trainingLevel,
          history: data.history,
        }).sets
      }
      onSwap={(blockIndex, itemIndex, suggestion, dose) =>
        onChange(
          swapExercise(
            workout,
            blockIndex,
            itemIndex,
            suggestion.exercise,
            { level: profile.trainingLevel, history: data.history },
            dose,
          ),
        )
      }
    />
  )
}
