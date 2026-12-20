import { useMemo, useState } from 'react'
import { actions, getExercise, newLogged, useStore } from '../store'
import type { SetEntry, Workout } from '../types'
import { computePRs, fmtDate, fmtDateTime, fmtDuration, fmtNum, relativeDate, setLabel, usesMinutes, workoutVolume } from '../utils'
import { ActionSheet, BackButton, Empty, ExerciseAvatar, Header, Icon, Page, useNav } from '../components/ui'
import { BodyMap } from '../components/BodyMap'
import { muscleScores } from '../muscles'
import { ExerciseBlock } from '../components/ExerciseBlock'
import { ExercisePicker } from '../components/ExercisePicker'

export function usePRs() {
  const workouts = useStore((s) => s.workouts)
  return useMemo(() => computePRs(workouts), [workouts])
}

export function Avatar({ size = 44 }: { size?: number }) {
  const name = useStore((s) => s.profileName)
  return (
    <div className="avatar" style={{ width: size, height: size, fontSize: size * 0.42 }}>
      {name.trim()[0]?.toUpperCase() ?? '?'}
    </div>
  )
}

export function WorkoutCard({ w, prs, dateStyle = 'relative' }: { w: Workout; prs: number; dateStyle?: 'relative' | 'full' }) {
  const nav = useNav()
  const name = useStore((s) => s.profileName)
  const shown = w.exercises.slice(0, 3)
  return (
    <article className="wo-card" onClick={() => nav.push({ kind: 'workout', id: w.id })}>
      <div className="wo-card-user">
        <Avatar />
        <div>
          <div className="bold">{name}</div>
          <div className="muted small">{dateStyle === 'relative' ? relativeDate(w.startedAt) : fmtDate(w.startedAt)}</div>
        </div>
      </div>
      <h3 className="wo-card-title">{w.name}</h3>
      <div className="stats-row compact">
        <div>
          <div className="stat-label">Time</div>
          <div className="stat-val">{fmtDuration(w.endedAt - w.startedAt)}</div>
        </div>
        <div>
          <div className="stat-label">Volume</div>
          <div className="stat-val">{fmtNum(workoutVolume(w))} kg</div>
        </div>
        {prs > 0 && (
          <div>
            <div className="stat-label">Records</div>
            <div className="stat-val">
              <span className="pr-dot" /> {prs}
            </div>
          </div>
        )}
      </div>
      <div className="wo-card-exs">
        {shown.map((ex, i) => {
          const info = getExercise(ex.exerciseId)
          return (
            <div className="wo-card-ex" key={i}>
              <ExerciseAvatar name={info.name} muscle={info.muscle} size={40} />
              <span>
                {ex.sets.length} set{ex.sets.length === 1 ? '' : 's'} {info.name}
              </span>
            </div>
          )
        })}
        {w.exercises.length > 3 && (
          <div className="muted center small">
            See {w.exercises.length - 3} more exercise{w.exercises.length - 3 > 1 ? 's' : ''}
          </div>
        )}
      </div>
    </article>
  )
}

export function Home() {
  const workouts = useStore((s) => s.workouts)
  const prs = usePRs()
  const nav = useNav()
  return (
    <Page>
      <Header title="Home" />
      <div className="scroll">
        {workouts.length === 0 ? (
          <Empty title="No workouts logged yet">
            <p className="muted">Your training log will show up here.</p>
            <button className="btn btn-primary mt" onClick={() => nav.push({ kind: 'programs' })}>
              Pick a starter program
            </button>
          </Empty>
        ) : (
          workouts.map((w) => <WorkoutCard key={w.id} w={w} prs={prs.get(w.id)?.size ?? 0} />)
        )}
        <div className="tab-spacer" />
      </div>
    </Page>
  )
}

function toLocalInput(ts: number) {
  const d = new Date(ts)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

const setNum = (s: SetEntry, si: number) =>
  s.type === 'warmup' ? 'W' : s.type === 'drop' ? 'D' : s.type === 'failure' ? 'F' : si + 1

export function WorkoutDetail({ id }: { id: string }) {
  const nav = useNav()
  const w = useStore((s) => s.workouts.find((x) => x.id === id))
  const prs = usePRs().get(id) ?? new Set<string>()
  const [menu, setMenu] = useState(false)
  const [picker, setPicker] = useState<null | { replace?: number }>(null)
  // Edits happen on a draft copy; nothing is saved until "Save".
  const [draft, setDraft] = useState<null | { name: string; notes: string; start: string; minutes: string; exercises: Workout['exercises'] }>(null)

  if (!w) {
    return (
      <Page>
        <Header left={<BackButton />} title="Workout" center />
        <Empty title="Workout not found" />
      </Page>
    )
  }

  const startEdit = () =>
    setDraft({
      name: w.name,
      notes: w.notes,
      start: toLocalInput(w.startedAt),
      minutes: String(Math.max(1, Math.round((w.endedAt - w.startedAt) / 60000))),
      exercises: structuredClone(w.exercises),
    })

  const saveEdit = () => {
    if (!draft) return
    // A set counts if it's ticked or has any value typed in; fully empty sets are dropped.
    const exercises = draft.exercises
      .map((ex) => ({
        ...ex,
        sets: ex.sets
          .filter((st) => st.done || st.weight != null || st.reps != null || st.time != null)
          .map((st) => ({ ...st, done: true })),
      }))
      .filter((ex) => ex.sets.length > 0)
    if (exercises.length === 0) {
      alert('A workout needs at least one set. To remove it completely, use “Delete workout”.')
      return
    }
    const minutes = Number(draft.minutes.replace(',', '.'))
    if (!Number.isFinite(minutes) || minutes <= 0) {
      alert('Enter a duration in minutes.')
      return
    }
    // keep the exact original time unless the user actually changed it
    const startedAt = draft.start === toLocalInput(w.startedAt) ? w.startedAt : new Date(draft.start).getTime() || w.startedAt
    actions.updateWorkout({
      ...w,
      name: draft.name.trim() || w.name,
      notes: draft.notes,
      startedAt,
      endedAt: startedAt + Math.round(minutes * 60000),
      exercises,
    })
    setDraft(null)
  }

  const bump = (m: number) => draft && setDraft({ ...draft, minutes: String(Math.max(1, (Number(draft.minutes) || 0) + m)) })

  return (
    <Page>
      <Header
        left={
          draft ? (
            <button className="text-btn" onClick={() => setDraft(null)}>
              Cancel
            </button>
          ) : (
            <BackButton />
          )
        }
        title={draft ? 'Edit Workout' : 'Workout Detail'}
        center
        right={
          draft ? (
            <button className="btn btn-primary btn-sm" onClick={saveEdit}>
              Save
            </button>
          ) : (
            <button className="icon-btn" onClick={() => setMenu(true)} aria-label="Workout options">
              <Icon.more />
            </button>
          )
        }
      />
      <div className="scroll pad-x">
        {draft ? (
          <>
            <input className="wo-name-input big" value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            <textarea
              className="note-input big"
              rows={2}
              value={draft.notes}
              onChange={(e) => setDraft({ ...draft, notes: e.target.value })}
              placeholder="Notes"
            />
            <label className="list-row">
              <Icon.calendar />
              <span className="grow">Started</span>
              <input type="datetime-local" className="date-input" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} />
            </label>
            <div className="list-row duration-edit">
              <Icon.timer />
              <span className="grow">Duration</span>
              <input
                className="input duration-input"
                inputMode="decimal"
                aria-label="Duration in minutes"
                value={draft.minutes}
                onChange={(e) => setDraft({ ...draft, minutes: e.target.value })}
              />
              <span className="muted">min</span>
            </div>
            <div className="chip-row">
              {[5, 10, 15, 30].map((m) => (
                <button key={m} className="chip" onClick={() => bump(m)}>
                  +{m} min
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <h2 className="detail-title">{w.name}</h2>
            <div className="muted small">{fmtDateTime(w.startedAt)}</div>
            {w.notes && <p className="detail-notes">{w.notes}</p>}
            <div className="stats-row bordered">
              <div>
                <div className="stat-label">Time</div>
                <div className="stat-val">{fmtDuration(w.endedAt - w.startedAt)}</div>
              </div>
              <div>
                <div className="stat-label">Volume</div>
                <div className="stat-val">{fmtNum(workoutVolume(w))} kg</div>
              </div>
              <div>
                <div className="stat-label">Records</div>
                <div className="stat-val">{prs.size}</div>
              </div>
            </div>
            <div className="section-label">Muscles worked</div>
            <BodyMap scores={muscleScores(w.exercises)} />
          </>
        )}
        {draft && (
          <>
            <div className="section-label">Exercises</div>
            <p className="muted small edit-hint">
              Change anything below. Every set with a value is saved, so you don't need to tick them; empty sets are dropped.
            </p>
          </>
        )}
        {draft && (
          <div className="edit-blocks">
            {draft.exercises.map((ex, i) => (
              <ExerciseBlock
                key={i + ex.exerciseId}
                ex={ex}
                mode="plan"
                before={w.startedAt}
                onChange={(e) => setDraft({ ...draft, exercises: draft.exercises.map((x, j) => (j === i ? e : x)) })}
                onRemove={() => setDraft({ ...draft, exercises: draft.exercises.filter((_, j) => j !== i) })}
                onReplace={() => setPicker({ replace: i })}
                onMove={(d) => {
                  const j = i + d
                  if (j < 0 || j >= draft.exercises.length) return
                  const xs = [...draft.exercises]
                  ;[xs[i], xs[j]] = [xs[j], xs[i]]
                  setDraft({ ...draft, exercises: xs })
                }}
              />
            ))}
          </div>
        )}
        {draft && (
          <button className="btn btn-primary btn-block mt" onClick={() => setPicker({})}>
            <Icon.plus size={18} /> Add Exercise
          </button>
        )}
        {!draft && <div className="section-label">Exercises</div>}
        {!draft && w.exercises.map((ex, ei) => {
          const info = getExercise(ex.exerciseId)
          return (
            <div className="detail-ex" key={ei}>
              <button className="ex-title-btn" onClick={() => nav.push({ kind: 'exercise', id: ex.exerciseId })}>
                <ExerciseAvatar name={info.name} muscle={info.muscle} size={40} />
                <span className="ex-title">{info.name}</span>
              </button>
              {ex.notes && <div className="muted small detail-ex-note">{ex.notes}</div>}
              <div className="detail-sets">
                <div className="set-h">SET</div>
                <div className="set-h">{info.kind === 'time' ? 'TIME' : info.kind === 'reps' ? 'REPS' : 'WEIGHT & REPS'}</div>
                {ex.sets.map((s, si) => (
                  <div key={si} style={{ display: 'contents' }}>
                    <div className={'detail-set-num t-' + s.type}>{setNum(s, si)}</div>
                    <div className="detail-set-val">
                      {setLabel(s, info.kind, usesMinutes(info))}
                      {prs.has(`${ei}:${si}`) && <span className="pr-tag">PR</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
        <div className="tab-spacer" />
      </div>
      {picker && draft && (
        <ExercisePicker
          single={picker.replace != null}
          title={picker.replace != null ? 'Replace Exercise' : 'Add Exercise'}
          onClose={() => setPicker(null)}
          onPick={(ids) => {
            if (picker.replace != null) {
              const i = picker.replace
              const old = draft.exercises[i]
              const fresh = { ...newLogged(ids[0], old.restSec), sets: old.sets.map((st) => ({ ...st, weight: null })) }
              setDraft({ ...draft, exercises: draft.exercises.map((x, j) => (j === i ? fresh : x)) })
            } else {
              setDraft({ ...draft, exercises: [...draft.exercises, ...ids.map((id) => newLogged(id))] })
            }
          }}
        />
      )}
      {menu && (
        <ActionSheet
          onClose={() => setMenu(false)}
          actions={[
            { label: 'Edit workout (exercises, sets, time)', icon: <Icon.edit size={18} />, onClick: startEdit },
            {
              label: 'Save as routine',
              icon: <Icon.copy size={18} />,
              onClick: () => {
                actions.routineFromWorkout(w)
                alert(`Saved “${w.name}” to your routines.`)
              },
            },
            {
              label: 'Delete workout',
              danger: true,
              icon: <Icon.trash size={18} />,
              onClick: () => {
                if (confirm('Delete this workout?')) {
                  actions.deleteWorkout(w.id)
                  nav.pop()
                }
              },
            },
          ]}
        />
      )}
    </Page>
  )
}
