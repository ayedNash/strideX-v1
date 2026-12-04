import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Viewer from '../../src/Viewer'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('product showroom', () => {
  it('offers the concept illustration and component descriptions before 3D starts', () => {
    render(<Viewer />)
    expect(
      screen.getByAltText('Concept illustration of wraparound sports glasses'),
    ).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'AR display' }))
    expect(
      screen.getByText(/optical layout is to be confirmed/i),
    ).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'AR display' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('preserves the component guide and offers a retry without WebGL', () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null)
    render(<Viewer />)
    fireEvent.click(screen.getByRole('button', { name: 'Launch 3D viewer' }))
    expect(screen.getByRole('status')).toHaveTextContent('3D is unavailable')
    fireEvent.click(screen.getByRole('button', { name: 'Retry 3D viewer' }))
    expect(
      screen.getByRole('heading', { name: 'Component guide' }),
    ).toBeInTheDocument()
  })
})
