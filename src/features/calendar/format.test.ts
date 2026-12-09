import { describe, expect, it } from 'vitest'
import { buildSimulationWorkout } from '@/domain/simulation/simulation'
import { formatLongDay, formatWeek, isoWeekNumber, plannedTitle } from './format'

describe('Kalenderformate', () => {
  it('berechnet die ISO-Kalenderwoche, auch am Jahreswechsel', () => {
    expect(isoWeekNumber('2026-10-26')).toBe(44)
    expect(isoWeekNumber('2026-01-01')).toBe(1)
    expect(isoWeekNumber('2027-01-01')).toBe(53)
    expect(isoWeekNumber('2024-12-30')).toBe(1)
  })

  it('formatiert Woche und Tag auf Deutsch', () => {
    expect(formatWeek('2026-10-26')).toBe('KW 44 · 26.10. – 1.11.')
    expect(formatLongDay('2026-10-26')).toBe('Montag, 26. Oktober')
  })

  it('benennt eine im Plan gespeicherte Simulation', () => {
    const base = { title: null, raceSessionType: null, focus: 'hyrox' as const }
    expect(plannedTitle(base)).toBe('HYROX')
    expect(plannedTitle({ ...base, workout: buildSimulationWorkout('full', 'open_men') })).toBe(
      'HYROX-Simulation',
    )
    expect(
      plannedTitle({
        ...base,
        raceSessionType: 'simulation',
        workout: buildSimulationWorkout('short', 'open_men'),
      }),
    ).toBe('Simulation')
  })
})
