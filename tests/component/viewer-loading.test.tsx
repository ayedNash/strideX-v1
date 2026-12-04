import { fireEvent, render, screen } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import Viewer from '../../src/Viewer'

vi.mock('../../src/three/Scene', () => new Promise(() => {}))

it('keeps the component guide available while the rendering module loads', () => {
  const context = vi.spyOn(HTMLCanvasElement.prototype, 'getContext')
  context.mockReturnValue({ getExtension: () => null } as unknown as WebGL2RenderingContext)
  try {
    render(<Viewer />)
    fireEvent.click(screen.getByRole('button', { name: 'Launch 3D viewer' }))
    expect(screen.getByRole('status')).toHaveTextContent('Opening 3D viewer')
    expect(screen.getByRole('heading', { name: 'Component guide' })).toBeVisible()
  } finally {
    context.mockRestore()
  }
})
