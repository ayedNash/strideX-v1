export type Sport = 'running' | 'cycling'
export type Session = { seconds: number; athlete: number; pacer: number }
export const sports = {
  running: {
    targets: [270, 300, 330, 360, 390],
    initial: 330,
    min: 180,
    max: 600,
    step: 5,
    unit: 'min/km',
    metric: 'pace',
  },
  cycling: {
    targets: [15, 20, 25, 30, 35],
    initial: 25,
    min: 5,
    max: 60,
    step: 1,
    unit: 'km/h',
    metric: 'speed',
  },
} as const

export function emptySession(): Session {
  return { seconds: 0, athlete: 0, pacer: 0 }
}
export function speed(sport: Sport, value: number) {
  if (!Number.isFinite(value) || value <= 0)
    throw new RangeError('Expected a positive pace or speed.')
  return sport === 'running' ? 1000 / value : value / 3.6
}
export function advance(
  session: Session,
  seconds: number,
  sport: Sport,
  current: number,
  target: number,
): Session {
  if (!Number.isFinite(seconds) || seconds < 0)
    throw new RangeError('Expected a non-negative time interval.')
  return {
    seconds: session.seconds + seconds,
    athlete: session.athlete + seconds * speed(sport, current),
    pacer: session.pacer + seconds * speed(sport, target),
  }
}
export function gap(session: Session) {
  return session.athlete - session.pacer
}
// Sub-metre differences are displayed as on target.
export function status(metres: number) {
  return Math.abs(metres) < 1
    ? 'On target'
    : metres > 0
      ? 'Ahead of target'
      : 'Behind target'
}
export function clock(seconds: number) {
  const total = Math.max(0, Math.floor(seconds))
  return (
    Math.floor(total / 60)
      .toString()
      .padStart(2, '0') +
    ':' +
    String(total % 60).padStart(2, '0')
  )
}
export function metric(sport: Sport, value: number) {
  return sport === 'running' ? clock(value).replace(/^0/, '') : String(value)
}
