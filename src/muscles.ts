import { getExercise } from './store'
import type { Exercise, LoggedExercise, Muscle } from './types'

/** Muscles that can be drawn on the body map. */
export type BodyMuscle = Exclude<Muscle, 'Cardio' | 'Full Body' | 'Mobility' | 'Other'>

const DRAWABLE = new Set<Muscle>([
  'Chest', 'Upper Back', 'Lats', 'Lower Back', 'Shoulders', 'Biceps', 'Triceps', 'Forearms',
  'Quadriceps', 'Hamstrings', 'Glutes', 'Adductors', 'Calves', 'Abs',
])

const has = (name: string, ...words: string[]) => words.some((w) => name.includes(w))

/**
 * How much one set of an exercise counts for each muscle: 1 for the primary
 * muscle, 0.5 for the usual helpers. Secondary muscles are a rule-of-thumb
 * guess from the exercise type, not a measurement.
 */
export function muscleWeights(ex: Exercise): Partial<Record<BodyMuscle, number>> {
  const out: Partial<Record<BodyMuscle, number>> = {}
  const add = (m: Muscle, w: number) => {
    if (DRAWABLE.has(m)) out[m as BodyMuscle] = Math.max(out[m as BodyMuscle] ?? 0, w)
  }
  add(ex.muscle, 1)
  const n = ex.name.toLowerCase()
  const isolation = has(n, 'fly', 'pec deck', 'extension', 'curl', 'raise', 'kickback', 'abduction', 'adduction', 'shrug', 'crunch', 'pushdown')

  switch (ex.muscle) {
    case 'Chest':
      if (!isolation) add('Triceps', 0.5), add('Shoulders', 0.5)
      break
    case 'Shoulders':
      if (has(n, 'press')) add('Triceps', 0.5)
      if (has(n, 'face pull', 'reverse fly', 'pull apart')) add('Upper Back', 0.5)
      break
    case 'Lats':
    case 'Upper Back':
      if (!has(n, 'shrug', 'straight arm', 'pull apart', 'rotation')) {
        add('Biceps', 0.5)
        add(ex.muscle === 'Lats' ? 'Upper Back' : 'Lats', 0.5)
      }
      break
    case 'Quadriceps':
      if (!isolation) add('Glutes', 0.5), add('Adductors', 0.5)
      break
    case 'Hamstrings':
      if (has(n, 'deadlift')) add('Glutes', 0.5), add('Lower Back', 0.5)
      break
    case 'Glutes':
      if (has(n, 'deadlift')) add('Hamstrings', 0.5), add('Lower Back', 0.5)
      else if (has(n, 'thrust', 'bridge')) add('Hamstrings', 0.5)
      break
    case 'Lower Back':
      if (has(n, 'deadlift')) add('Glutes', 0.5), add('Hamstrings', 0.5), add('Upper Back', 0.5), add('Forearms', 0.5)
      break
    case 'Triceps':
      if (has(n, 'bench', 'dip')) add('Chest', 0.5)
      break
    case 'Forearms':
      if (has(n, 'curl')) add('Biceps', 0.5)
      break
    case 'Biceps':
      if (has(n, 'hammer')) add('Forearms', 0.5)
      break
    case 'Full Body':
      if (has(n, 'swing')) add('Glutes', 1), add('Hamstrings', 0.5), add('Lower Back', 0.5)
      break
  }
  return out
}

/** Weighted set count per muscle over a list of logged exercises (warm-ups skipped). */
export function muscleScores(exercises: LoggedExercise[]): Partial<Record<BodyMuscle, number>> {
  const scores: Partial<Record<BodyMuscle, number>> = {}
  for (const ex of exercises) {
    const sets = ex.sets.filter((s) => s.done && s.type !== 'warmup').length
    if (!sets) continue
    for (const [m, w] of Object.entries(muscleWeights(getExercise(ex.exerciseId)))) {
      scores[m as BodyMuscle] = (scores[m as BodyMuscle] ?? 0) + sets * (w ?? 0)
    }
  }
  return scores
}

// ---------- Protein ----------

/**
 * Daily protein for building muscle. Research reviews put the useful range at
 * about 1.6–2.2 g per kg of body weight per day, with ~0.4 g/kg per meal.
 */
export function proteinEstimate(weightKg: number, meals: number) {
  return {
    low: Math.round(weightKg * 1.6),
    target: Math.round(weightKg * 1.8),
    high: Math.round(weightKg * 2.2),
    perMeal: Math.round((weightKg * 1.8) / Math.max(1, meals)),
  }
}
