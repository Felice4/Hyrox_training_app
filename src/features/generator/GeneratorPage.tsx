import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { DumbbellIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import { EmptyState } from '@/components/ui/EmptyState'
import { PageHeader } from '@/components/ui/PageHeader'
import { Spinner } from '@/components/ui/Spinner'
import type { CatalogExercise } from '@/api/exercises'
import type { ProfileDetails } from '@/api/profile'
import { toReadinessInput } from '@/api/readiness'
import {
  addSkill,
  proposeSwap,
  removeSkill,
  ruleBasedGenerator,
  swapExercise,
  type HistorySession,
  type WorkoutRequest,
} from '@/domain/generator'
import { filterPool } from '@/domain/generator/pool'
import { addMovement, removeMovement } from '@/domain/movement/placement'
import type { SkillGoal } from '@/domain/skills/goals'
import { useAuth } from '@/features/auth/authContext'
import { useExerciseCatalog } from '@/features/exercises/useExerciseCatalog'
import { useSkillGoals } from '@/features/goals/useSkillGoals'
import { useTrainingHistory } from '@/features/training/useTrainingHistory'
import { storageKeys } from '@/features/training/storage'
import { readActiveSession, useActiveSessionKey } from '@/features/training/useActiveSession'
import { useStartTraining } from '@/features/training/useStartTraining'
import { useProfileDetails } from '@/features/profile/useProfile'
import { RaceGeneratorHint } from '@/features/race/RaceGeneratorHint'
import { CheckinCard } from '@/features/readiness/CheckinCard'
import { useTodayCheckin } from '@/features/readiness/useCheckin'
import { toLocalIsoDate } from '@/lib/date'
import { clearDraft, loadDraft, saveDraft } from '@/lib/localDraft'
import { GeneratorForm } from './GeneratorForm'
import {
  newSeed,
  restoreStoredWorkout,
  toGeneratorProfile,
  toGoalWeights,
  toSkillBlockSetting,
  toSkillRequest,
  type StoredWorkout,
} from './inputs'
import { skillOptions } from './skillOptions'
import { WorkoutPreview } from './WorkoutPreview'

export function GeneratorPage() {
  const details = useProfileDetails()
  const { catalog } = useExerciseCatalog()
  // Verlauf für Ermüdung, Abwechslung, Belastung und Gewichtsvorschläge
  const history = useTrainingHistory()
  // Skill-Ziele für den Skill-Block; fehlen sie, wird ohne Skills erzeugt
  const skillGoals = useSkillGoals()

  return (
    <>
      <PageHeader title="Training" subtitle="Workout erstellen und starten" />
      {details.isPending || catalog.isPending || history.isPending || skillGoals.isPending ? (
        <div role="status" className="flex justify-center py-12">
          <Spinner className="text-accent" />
        </div>
      ) : details.isError || catalog.isError ? (
        <EmptyState icon={DumbbellIcon} title="Daten konnten nicht geladen werden">
          <Button
            variant="secondary"
            className="mt-4"
            onClick={() => {
              void details.refetch()
              void catalog.refetch()
            }}
          >
            Erneut versuchen
          </Button>
        </EmptyState>
      ) : (
        <>
          {history.isError && (
            <p
              role="status"
              className="mb-4 rounded-xl border border-hyrox/40 bg-hyrox/10 px-4 py-3 text-sm"
            >
              Dein Trainingsverlauf konnte nicht geladen werden. Workouts werden ohne Verlauf
              erstellt (keine Gewichtsvorschläge, keine Ermüdung).
            </p>
          )}
          <Generator
            details={details.data}
            exercises={catalog.data.exercises}
            history={history.data ?? []}
            skillGoals={skillGoals.data?.goals}
          />
        </>
      )}
    </>
  )
}

function Generator({
  details,
  exercises,
  history,
  skillGoals,
}: {
  details: ProfileDetails
  exercises: CatalogExercise[]
  history: readonly HistorySession[]
  skillGoals: readonly SkillGoal[] | undefined
}) {
  const auth = useAuth()
  const startTraining = useStartTraining(exercises)
  const storageKey = storageKeys.generatedWorkout(
    auth.status === 'signedIn' ? auth.session.user.id : 'unbekannt',
  )
  const activeKey = useActiveSessionKey()
  const [hasActive] = useState(() => readActiveSession(activeKey) !== null)
  const profile = toGeneratorProfile(details)
  const goals = toGoalWeights(details)
  const [today] = useState(() => toLocalIsoDate())
  const checkin = useTodayCheckin(today)
  const checkinInput = checkin.data ? toReadinessInput(checkin.data) : undefined

  const [stored, setStored] = useState<StoredWorkout | null>(() =>
    loadDraft(storageKey, null, restoreStoredWorkout),
  )
  const [editing, setEditing] = useState(stored === null)

  useEffect(() => {
    if (stored) saveDraft(storageKey, stored)
    else clearDraft(storageKey)
  }, [storageKey, stored])

  const defaultRequest: WorkoutRequest = {
    durationMin: details.profile?.default_duration_min ?? 60,
    focus: 'hyrox',
    intensity: 'moderate',
    readiness: { kind: 'quick', level: 'normal' },
  }
  const baseRequest = stored?.request ?? defaultRequest
  // Ein Check-in von heute hat Vorrang vor der zuletzt gewählten Schnellauswahl
  const initialRequest: WorkoutRequest = checkinInput
    ? { ...baseRequest, readiness: checkinInput }
    : baseRequest

  function generate(request: WorkoutRequest) {
    const workout = ruleBasedGenerator.generateWorkout({
      request,
      skills: toSkillRequest(details, skillGoals),
      profile,
      goals,
      exercises,
      history,
      now: new Date().toISOString(),
      seed: newSeed(),
    })
    setStored({ request, workout })
    setEditing(false)
    window.scrollTo({ top: 0 })
  }

  const activeBanner = hasActive && (
    <Link
      to="/training/active"
      className="mb-4 flex min-h-14 items-center justify-between rounded-xl border border-accent/40 bg-accent/10 px-4 font-semibold"
    >
      Laufendes Training fortsetzen
      <span aria-hidden="true">→</span>
    </Link>
  )

  if (editing || !stored) {
    return (
      <>
        {activeBanner}
        <div className="mb-4">
          <CheckinCard today={today} />
        </div>
        <RaceGeneratorHint today={today} />
        <Link
          to="/training/simulation"
          className="mb-4 flex min-h-14 items-center justify-between gap-3 rounded-xl border border-hyrox/40 bg-hyrox/10 px-4 py-3"
        >
          <span>
            <span className="block font-semibold">HYROX-Simulation</span>
            <span className="block text-sm text-fg-muted">
              Rennuhr mit Zwischenzeiten für Läufe und Stationen
            </span>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
        <GeneratorForm
          // Neu aufbauen, sobald ein Check-in gespeichert oder geändert wurde
          key={checkin.data ? `${checkin.data.id}-${checkin.data.score}` : 'ohne-checkin'}
          initial={initialRequest}
          profileEquipment={profile.availableEquipment}
          onSubmit={generate}
          checkin={checkinInput}
        />
      </>
    )
  }

  const slugsInWorkout = stored.workout.blocks.flatMap((b) => b.items.map((i) => i.exerciseSlug))

  return (
    <>
      {activeBanner}
      <WorkoutPreview
        workout={stored.workout}
        onStart={() => startTraining(stored.workout)}
        onRegenerate={() => generate(stored.request)}
        onEdit={() => setEditing(true)}
        onSwitchToRecovery={() =>
          generate({ ...stored.request, focus: 'recovery', intensity: 'easy' })
        }
        alternativesFor={(slug) =>
          ruleBasedGenerator.suggestAlternatives({
            exerciseSlug: slug,
            exercises,
            profile,
            unavailableEquipment: stored.request.unavailableEquipment,
            excludeSlugs: slugsInWorkout,
            limit: Infinity,
            scope: 'all',
          })
        }
        skills={{
          options: skillOptions(skillGoals ?? []),
          onAdd: (practice) =>
            setStored({
              ...stored,
              workout: addSkill(stored.workout, practice, toSkillBlockSetting(details), {
                exercises: filterPool(exercises, profile, stored.request.unavailableEquipment),
                level: profile.trainingLevel,
                intensity: stored.workout.intensity,
                history,
              }),
            }),
          onRemove: (skillSlug) =>
            setStored({ ...stored, workout: removeSkill(stored.workout, skillSlug) }),
        }}
        movement={{
          exercises,
          onAdd: (exercise, placement) =>
            setStored({ ...stored, workout: addMovement(stored.workout, exercise, placement) }),
          onRemove: (slug) =>
            setStored({ ...stored, workout: removeMovement(stored.workout, slug) }),
        }}
        proposeFor={(blockIndex, itemIndex, exercise) =>
          proposeSwap(stored.workout, blockIndex, itemIndex, exercise, {
            level: profile.trainingLevel,
            history,
          }).sets
        }
        onSwap={(blockIndex, itemIndex, suggestion, dose) =>
          setStored({
            ...stored,
            workout: swapExercise(
              stored.workout,
              blockIndex,
              itemIndex,
              suggestion.exercise,
              { level: profile.trainingLevel, history },
              dose,
            ),
          })
        }
      />
    </>
  )
}
