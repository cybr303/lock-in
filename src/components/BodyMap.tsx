import type { BodyMuscle } from '../muscles'

/**
 * Front + back body diagram. Each muscle is drawn once for the left half of
 * the figure and mirrored for the right. Colour depth = how much it was worked.
 */

type Part = { m: BodyMuscle | null; d: string }

// Shapes for the half at x < 100 (figure centre line is x = 100).
const FRONT: Part[] = [
  { m: null, d: 'M90 54 L100 54 L100 74 L86 72 Z' }, // neck
  { m: 'Upper Back', d: 'M89 62 C86 68 80 72 72 76 L88 76 C90 72 92 68 92 64 Z' }, // traps (front view)
  { m: 'Shoulders', d: 'M70 78 C60 80 54 90 54 102 C54 110 56 116 59 120 C62 108 68 98 78 90 L86 80 Z' },
  { m: 'Chest', d: 'M99 80 L88 80 C80 86 72 96 70 110 C74 120 86 124 99 121 Z' },
  { m: 'Biceps', d: 'M58 124 C53 138 51 152 52 166 L63 168 C67 154 69 138 68 116 C64 118 61 120 58 124 Z' },
  { m: 'Forearms', d: 'M51 171 C46 188 43 206 42 226 L52 228 C57 210 62 190 64 172 Z' },
  { m: null, d: 'M41 231 C37 240 38 252 44 256 C50 254 54 244 52 232 Z' }, // hand
  { m: 'Abs', d: 'M89 126 L98 126 L98 141 L89 141 Z' },
  { m: 'Abs', d: 'M89 144 L98 144 L98 159 L89 159 Z' },
  { m: 'Abs', d: 'M89 162 L98 162 L98 177 L89 177 Z' },
  { m: 'Abs', d: 'M89 180 L98 180 L98 198 C94 198 90 196 89 194 Z' },
  { m: 'Abs', d: 'M86 128 C80 136 76 150 76 166 C76 178 78 188 82 196 L86 196 Z' }, // obliques
  { m: null, d: 'M80 200 L99 202 L99 216 L92 216 C86 212 81 206 80 200 Z' }, // hip
  { m: 'Quadriceps', d: 'M79 206 C71 226 68 252 70 278 C72 292 78 298 86 298 C91 290 92 270 92 250 C92 236 90 224 88 214 Z' },
  { m: 'Adductors', d: 'M91 218 C96 232 98 250 97 268 C96 280 94 288 91 294 C93 270 93 240 91 218 Z' },
  { m: null, d: 'M74 300 C72 306 72 314 76 318 L90 318 C93 312 92 304 88 300 Z' }, // knee
  { m: 'Calves', d: 'M73 322 C67 340 68 362 73 384 L82 386 C85 366 88 344 88 322 Z' },
  { m: null, d: 'M72 390 C66 396 66 402 72 404 L88 404 C88 398 86 392 83 390 Z' }, // foot
]

const BACK: Part[] = [
  { m: null, d: 'M90 54 L100 54 L100 66 L88 66 Z' }, // neck
  { m: 'Upper Back', d: 'M100 60 L90 62 C84 68 76 72 70 76 L82 86 C88 96 94 110 100 128 Z' }, // traps + rhomboids
  { m: 'Shoulders', d: 'M68 78 C58 80 53 90 53 102 C53 110 55 116 58 120 C62 108 68 98 78 90 Z' }, // rear delt
  { m: 'Lats', d: 'M80 92 C72 102 70 120 74 140 C78 156 88 168 98 174 L98 134 C92 118 86 104 80 92 Z' },
  { m: 'Triceps', d: 'M57 124 C52 138 50 152 51 166 L62 168 C66 154 68 138 69 118 C64 118 60 120 57 124 Z' },
  { m: 'Forearms', d: 'M50 171 C45 188 42 206 41 226 L51 228 C56 210 61 190 63 172 Z' },
  { m: null, d: 'M40 231 C36 240 37 252 43 256 C49 254 53 244 51 232 Z' }, // hand
  { m: 'Lower Back', d: 'M86 172 C90 176 94 178 99 179 L99 200 L84 200 C84 190 85 180 86 172 Z' },
  { m: 'Glutes', d: 'M99 204 L84 203 C76 208 72 218 72 230 C72 244 82 252 99 250 Z' },
  { m: 'Hamstrings', d: 'M73 256 C69 272 70 290 76 306 L88 306 C92 290 94 274 94 256 C88 258 80 258 73 256 Z' },
  { m: 'Adductors', d: 'M96 256 C98 268 98 282 96 296 L92 300 C95 284 96 270 96 256 Z' },
  { m: null, d: 'M75 310 C73 314 74 320 76 322 L90 322 C91 318 91 313 89 310 Z' }, // knee pit
  { m: 'Calves', d: 'M74 326 C66 340 66 358 72 370 C76 378 82 382 87 374 C91 360 91 342 88 326 Z' },
  { m: null, d: 'M74 378 C72 386 74 396 76 402 L86 404 C87 396 86 386 84 380 Z' }, // heel
]

const HEAD = 'M100 8 C88 8 82 18 82 30 C82 42 89 52 100 52 C111 52 118 42 118 30 C118 18 112 8 100 8 Z'

function fillFor(score: number | undefined, max: number) {
  if (!score) return 'var(--body-base)'
  const t = Math.min(1, score / max)
  // light → deep blue as work increases
  const light = 62 - t * 22
  const alpha = 0.45 + t * 0.55
  return `hsl(214 95% ${light}% / ${alpha})`
}

function Figure({ parts, scores, max, label }: { parts: Part[]; scores: Partial<Record<BodyMuscle, number>>; max: number; label: string }) {
  const shapes = parts.map((p, i) => (
    <path key={i} d={p.d} fill={p.m ? fillFor(scores[p.m], max) : 'var(--body-skin)'}>
      {p.m && <title>{`${p.m}: ${Math.round((scores[p.m] ?? 0) * 10) / 10} sets`}</title>}
    </path>
  ))
  return (
    <figure className="body-fig">
      <svg viewBox="30 0 140 410" role="img" aria-label={`${label} muscles`}>
        <path d={HEAD} fill="var(--body-skin)" />
        <g>{shapes}</g>
        <g transform="matrix(-1 0 0 1 200 0)">{shapes}</g>
      </svg>
      <figcaption>{label}</figcaption>
    </figure>
  )
}

export function BodyMap({ scores }: { scores: Partial<Record<BodyMuscle, number>> }) {
  const vals = Object.values(scores).filter((v): v is number => !!v)
  const max = Math.max(1, ...vals)
  const ranked = (Object.entries(scores) as [BodyMuscle, number][]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1])
  return (
    <div className="body-map">
      <div className="body-figs">
        <Figure parts={FRONT} scores={scores} max={max} label="Front" />
        <Figure parts={BACK} scores={scores} max={max} label="Back" />
      </div>
      {ranked.length === 0 ? (
        <div className="muted small center">No muscles worked yet.</div>
      ) : (
        <div className="body-legend">
          {ranked.map(([m, v]) => (
            <span key={m} className="body-chip">
              <span className="body-dot" style={{ background: fillFor(v, max) }} />
              {m} <span className="muted">{Math.round(v * 10) / 10}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
