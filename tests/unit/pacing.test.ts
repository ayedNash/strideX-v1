import { describe, expect, it } from 'vitest'
import {
  advance,
  clock,
  emptySession,
  gap,
  metric,
  speed,
  status,
} from '../../src/simulation/pacing'

describe('Virtual Pacer calculations', () => {
  it('converts seconds per kilometre and kilometres per hour to metres per second', () => {
    expect(speed('running', 250)).toBe(4)
    expect(speed('cycling', 36)).toBe(10)
  })
  it('integrates different speeds without changing earlier distance', () => {
    const first = advance(emptySession(), 300, 'running', 300, 300)
    const second = advance(first, 150, 'running', 250, 300)
    expect(second.seconds).toBe(450)
    expect(second.athlete).toBe(1600)
    expect(second.pacer).toBe(1500)
    expect(gap(second)).toBe(100)
    expect(first.athlete).toBe(1000)
  })
  it('tracks slower cyclists and handles a zero interval', () => {
    const ride = advance(emptySession(), 10, 'cycling', 18, 36)
    expect(gap(ride)).toBe(-50)
    expect(advance(ride, 0, 'cycling', 60, 60)).toEqual(ride)
  })
  it.each([0, -3, NaN, Infinity])(
    'rejects invalid pace or speed %s',
    (value) => {
      expect(() => speed('running', value)).toThrow(RangeError)
      expect(() => speed('cycling', value)).toThrow(RangeError)
    },
  )
  it.each([-1, NaN, Infinity])('rejects invalid time intervals %s', (value) => {
    expect(() => advance(emptySession(), value, 'running', 300, 300)).toThrow(
      RangeError,
    )
  })
  it('formats pace, speed and elapsed duration', () => {
    expect(metric('running', 270)).toBe('4:30')
    expect(metric('cycling', 35)).toBe('35')
    expect(clock(65.98)).toBe('01:05')
    expect(clock(3600)).toBe('60:00')
  })
  it('applies a one-metre tolerance', () => {
    expect(status(-0.99)).toBe('On target')
    expect(status(0.99)).toBe('On target')
    expect(status(-1)).toBe('Behind target')
    expect(status(1)).toBe('Ahead of target')
  })
  it('initializes independent reset states', () => {
    expect(emptySession()).toEqual({ seconds: 0, athlete: 0, pacer: 0 })
    expect(emptySession()).not.toBe(emptySession())
  })
})
