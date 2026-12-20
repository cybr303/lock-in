import type { Routine, SetEntry } from '../types'

/**
 * Compact template definition: [exerciseId, sets, reps, restSec?, note?, seconds?]
 * reps = 0 means a timed set (uses `seconds`, default 45).
 */
type Line = [string, number, number, number?, string?, number?]

interface Program {
  id: string
  name: string
  description: string
  routines: { name: string; lines: Line[] }[]
}

const set = (reps: number): SetEntry => ({ weight: null, reps, time: null, type: 'normal', done: false })

export const PROGRAMS: Program[] = [
  {
    id: 'toji-home',
    name: "Toji's Workout (Home)",
    description: 'Your 6-day home plan from Notion: dumbbells + bands. Rep ranges are in each exercise note.',
    routines: [
      {
        name: 'Mon · Leg Day',
        lines: [
          ['leg-ext-band', 3, 15, 60, 'Band or dumbbell · 3×15–25'],
          ['seated-curl-band', 3, 15, 60, '3×15–25'],
          ['goblet-heel', 3, 8, 120, '3×8–15'],
          ['rdl-db', 3, 8, 120, '3×8–12'],
          ['bulgarian', 3, 8, 90, '3×8–12 per leg'],
          ['calf-db', 3, 10, 60, '3×10–20'],
          ['hip-abduct-band', 2, 20, 60, '2×20–30'],
        ],
      },
      {
        name: 'Tue · Chest, Shoulders & Tris',
        lines: [
          ['bench-db', 3, 6, 120, '3×6–12'],
          ['db-fly', 3, 10, 90, '3×10–15'],
          ['ohp-db', 3, 8, 120, '3×8–12'],
          ['lat-raise-db', 3, 12, 60, '3×12–20'],
          ['tri-pushdown-band', 3, 12, 60, '3×12–20'],
        ],
      },
      {
        name: 'Wed · Back & Biceps',
        lines: [
          ['chest-row-db', 3, 8, 120, '3×8–12'],
          ['lat-pulldown-band', 3, 12, 90, '3×12–20'],
          ['preacher-db', 3, 8, 90, 'On the incline bench · 3×8–12'],
          ['hammer-curl', 3, 10, 0, 'Superset with reverse curls · 2–3×10–15'],
          ['reverse-curl-db', 3, 10, 90, 'Superset with hammer curls · 2–3×10–15'],
        ],
      },
      {
        name: 'Thu · Active Rest',
        lines: [
          ['warmup', 1, 0, 0, 'See the Warm Up routines', 300],
          ['mobility', 1, 0, 0, 'See the Mobility routine', 600],
          ['stretching', 1, 0, 0, 'See the Stretching routine', 600],
          ['plank', 3, 0, 60, 'Ab exercises: pick 2–3', 45],
          ['lying-leg-raise', 3, 15, 60],
          ['russian-twist', 3, 20, 60],
        ],
      },
      {
        name: 'Fri · Lower',
        lines: [
          ['hip-thrust-db', 3, 10, 90, '3×10–20'],
          ['deadlift-db', 3, 8, 120, '3×8–15'],
          ['calf-db', 3, 10, 60, '3×10–20'],
          ['leg-ext-band', 3, 15, 60, '3×15–25'],
          ['hip-abduct-band', 3, 20, 60, '3×20–30'],
          ['hip-adduct-band', 3, 15, 60, '3×15–25 per leg'],
        ],
      },
      {
        name: 'Sat · Upper',
        lines: [
          ['incline-db', 3, 6, 120, '3×6–12'],
          ['ohp-db', 3, 6, 120, '3×6–10'],
          ['pullup', 3, 6, 120, '3×6–12 · use Lat Pulldown (Band) until you have a bar'],
          ['tri-overhead-db', 3, 10, 60, '3×10–15'],
          ['curl-db', 3, 8, 60, '3×8–12'],
          ['lat-raise-db', 3, 12, 60, '3×12–20'],
        ],
      },
      {
        name: 'Sun · Home Abs',
        lines: [
          ['plank', 3, 0, 60, 'Full rest day — abs only', 45],
          ['lying-leg-raise', 3, 15, 60],
          ['russian-twist', 3, 20, 60],
        ],
      },
    ],
  },
  {
    id: 'stretch-mobility',
    name: 'Stretching & Mobility',
    description: 'Your warm ups, stretches and mobility drills from Notion. Timed holds default to 30s.',
    routines: [
      {
        name: 'Warm Up · Lower',
        lines: [
          ['leg-swings', 1, 10, 0],
          ['gate-openers', 1, 10, 0],
          ['ham-to-squat', 1, 8, 0],
          ['ninety-ninety', 1, 10, 0],
          ['cossack-rotation', 1, 8, 0],
        ],
      },
      {
        name: 'Warm Up · Upper',
        lines: [
          ['wrist-stretch', 1, 0, 0, '', 30],
          ['neck-stretch', 1, 0, 0, '', 30],
          ['arm-swings', 1, 15, 0],
          ['shoulder-dislocates', 1, 10, 0],
          ['around-world', 1, 10, 0],
          ['band-pull-apart', 1, 15, 0],
          ['er-ir', 1, 12, 0],
        ],
      },
      {
        name: 'Stretching',
        lines: [
          ['knee-sits', 1, 0, 0, '', 30],
          ['pigeon', 2, 0, 0, 'Each side', 30],
          ['child-seal', 1, 0, 0, '', 30],
          ['thread-needle', 2, 0, 0, 'Each side', 30],
          ['forward-fold', 2, 0, 0, 'Each leg', 30],
          ['butterfly', 1, 0, 0, '', 30],
          ['lying-ham', 2, 0, 0, 'Each leg', 30],
          ['calf-stretch', 2, 0, 0, 'Each leg', 30],
          ['wall-arm', 2, 0, 0, 'Each arm', 30],
          ['cross-shoulder', 2, 0, 0, 'Each arm', 30],
          ['cossack', 1, 8, 0],
          ['knee-hug', 1, 0, 0, '', 30],
        ],
      },
      {
        name: 'Mobility',
        lines: [
          ['wrist-rocks', 1, 10, 0],
          ['elbow-stretch', 1, 0, 0, '', 30],
          ['elbow-band', 1, 10, 0],
          ['cat-cow', 1, 10, 0],
          ['thread-needle', 2, 0, 0, 'Each side', 30],
          ['wall-slides', 1, 10, 0],
          ['worlds-greatest', 1, 6, 0, 'Each side'],
          ['knee-over-toe', 1, 10, 0],
          ['ninety-adv', 1, 8, 0],
          ['ankle-rocks', 1, 10, 0],
          ['tib-raise', 1, 15, 0],
          ['foam-roll', 1, 0, 0, 'Optional', 120],
        ],
      },
      {
        name: 'Hip Flexors',
        lines: [
          ['kb-leg-raise', 2, 10, 30],
          ['seated-leg-raise', 2, 10, 30],
          ['hip-flexor-wall', 2, 0, 0, 'Each side', 30],
        ],
      },
    ],
  },
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    description: '3–6 days a week. Classic hypertrophy split.',
    routines: [
      {
        name: 'Push',
        lines: [
          ['bench-bb', 3, 8, 180],
          ['incline-db', 3, 10, 120],
          ['pec-deck', 3, 12, 90],
          ['ohp-db', 3, 10, 120],
          ['lat-raise-db', 3, 15, 60],
          ['tri-pushdown', 3, 12, 60],
        ],
      },
      {
        name: 'Pull',
        lines: [
          ['lat-pulldown', 3, 10, 120],
          ['tbar-row', 3, 8, 120],
          ['seated-row', 3, 12, 90],
          ['face-pull', 3, 15, 60],
          ['preacher-m', 3, 12, 60],
          ['hammer-curl', 3, 12, 60],
        ],
      },
      {
        name: 'Legs',
        lines: [
          ['squat-bb', 3, 6, 180],
          ['rdl-bb', 3, 8, 150],
          ['leg-press', 3, 12, 120],
          ['lying-curl', 3, 12, 90],
          ['leg-ext', 3, 15, 90],
          ['calf-standing', 4, 12, 60],
        ],
      },
    ],
  },
  {
    id: 'ul',
    name: 'Upper / Lower',
    description: '4 days a week. Strength + size balance.',
    routines: [
      {
        name: 'Upper',
        lines: [
          ['bench-bb', 4, 6, 180],
          ['row-bb', 4, 8, 150],
          ['ohp-db', 3, 10, 120],
          ['pullup', 3, 8, 120],
          ['curl-db', 3, 12, 60],
          ['tri-overhead', 3, 12, 60],
        ],
      },
      {
        name: 'Lower',
        lines: [
          ['deadlift-bb', 3, 5, 180],
          ['hack-squat', 3, 10, 150],
          ['hip-thrust', 3, 10, 120],
          ['seated-curl', 3, 12, 90],
          ['leg-ext', 3, 15, 90],
          ['calf-db', 4, 15, 60],
        ],
      },
    ],
  },
  {
    id: 'fb',
    name: 'Full Body',
    description: '2–3 days a week. Great for beginners or busy weeks.',
    routines: [
      {
        name: 'Full Body A',
        lines: [
          ['squat-bb', 3, 8, 180],
          ['bench-bb', 3, 8, 150],
          ['row-db', 3, 10, 90],
          ['lat-raise-db', 2, 15, 60],
          ['plank', 3, 0, 60],
        ],
      },
      {
        name: 'Full Body B',
        lines: [
          ['deadlift-bb', 3, 5, 180],
          ['ohp-bb', 3, 8, 150],
          ['lat-pulldown', 3, 10, 90],
          ['bulgarian', 3, 10, 90],
          ['hanging-leg', 3, 12, 60],
        ],
      },
    ],
  },
  {
    id: 'home',
    name: 'No Gym (Bodyweight)',
    description: 'Anywhere, no equipment.',
    routines: [
      {
        name: 'Bodyweight Circuit',
        lines: [
          ['pushup', 4, 15, 60],
          ['pullup', 4, 6, 90],
          ['dips', 3, 10, 60],
          ['back-ext', 3, 15, 60],
          ['russian-twist', 3, 20, 45],
          ['plank', 3, 0, 45],
        ],
      },
    ],
  },
]

export function programToRoutines(p: Program, newId: () => string): Routine[] {
  return p.routines.map((r) => ({
    id: newId(),
    name: r.name,
    notes: '',
    folder: p.name,
    updatedAt: Date.now(),
    exercises: r.lines.map(([exerciseId, sets, reps, rest, note, seconds]) => ({
      exerciseId,
      restSec: rest ?? 90,
      notes: note ?? '',
      sets: Array.from({ length: sets }, () =>
        reps > 0 ? set(reps) : { weight: null, reps: null, time: seconds ?? 45, type: 'normal' as const, done: false },
      ),
    })),
  }))
}
