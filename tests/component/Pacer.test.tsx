// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import Pacer from '../../src/Pacer'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

describe('Virtual Pacer controls', () => {
  it('shows running and cycling targets and switches the HUD', () => {
    render(<Pacer />)
    expect(screen.getByRole('combobox', { name: 'Target pace' })).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: 'Cycling' }))
    const target = screen.getByLabelText('Target speed') as HTMLSelectElement
    expect(target.options.length).toBe(5)
    fireEvent.change(target, { target: { value: '30' } })
    expect(target.value).toBe('30')
    expect(screen.getByText('Target 30 km/h')).toBeTruthy()
    const toggle = screen.getByRole('switch', { name: 'Show HUD' })
    fireEvent.click(toggle)
    expect(toggle.getAttribute('aria-checked')).toBe('false')
    expect(screen.queryByText('Target 30 km/h')).toBeNull()
    fireEvent.click(toggle)
    expect(screen.getByText('Target 30 km/h')).toBeTruthy()
  })
  it('applies speed changes, pauses and resets with a monotonic clock', () => {
    vi.useFakeTimers({
      toFake: ['setInterval', 'clearInterval', 'performance'],
    })
    render(<Pacer />)
    fireEvent.click(screen.getByRole('button', { name: 'Start simulation' }))
    fireEvent.change(screen.getByRole('slider'), { target: { value: '180' } })
    act(() => {
      vi.advanceTimersByTime(2000)
    })
    expect(screen.getByRole('status').textContent).toContain('Ahead of target')
    fireEvent.click(screen.getByRole('button', { name: 'Pause simulation' }))
    act(() => {
      vi.advanceTimersByTime(10000)
    })
    expect(screen.getAllByText('00:02').length).toBe(2)
    fireEvent.click(screen.getByRole('button', { name: 'Resume simulation' }))
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getAllByText('00:03').length).toBe(2)
    fireEvent.click(screen.getByRole('button', { name: 'Reset simulation' }))
    expect(
      screen.getByRole('button', { name: 'Start simulation' }),
    ).toBeTruthy()
    expect(screen.getByRole('status').textContent).toContain('On target')
    expect(screen.getAllByText('00:00').length).toBe(2)
  })
})
