import { render, screen, fireEvent } from '@testing-library/react'
import { Navbar, FAQ } from '../../src/App'
import { expect, it } from 'vitest'
it('opens navigation, closes on section choice and restores focus after Escape', () => {
  render(<Navbar />)
  const open = screen.getByRole('button', { name: 'Open navigation' })
  fireEvent.click(open)
  expect(open).toHaveAttribute('aria-expanded', 'true')
  fireEvent.click(screen.getByRole('link', { name: 'Features' }))
  expect(open).toHaveAttribute('aria-expanded', 'false')
  fireEvent.click(open)
  fireEvent.keyDown(open, { key: 'Escape' })
  expect(open).toHaveFocus()
})
it('uses native expandable questions', () => {
  render(<FAQ />)
  const question = screen.getByText('Can customers purchase StrideX?')
  fireEvent.click(question)
  expect(question.closest('details')).toHaveAttribute('open')
})
