/*
Copyright (C) 2023-2026 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'

import { WebPreview, WebPreviewBody, WebPreviewConsole } from '../web-preview'

afterEach(cleanup)
it('runs preview scripts without granting access to the gateway origin', () => {
  render(
    <WebPreview defaultUrl='https://preview.test'>
      <WebPreviewBody />
    </WebPreview>
  )
  const frame = screen.getByTitle('Preview')
  expect(frame).toHaveAttribute('src', 'https://preview.test')
  expect(frame.getAttribute('sandbox')?.split(' ')).toContain('allow-scripts')
  expect(frame.getAttribute('sandbox')?.split(' ')).not.toContain(
    'allow-same-origin'
  )
})

it('keeps repeated console messages when another entry is removed', () => {
  const error = vi.spyOn(console, 'error').mockImplementation(() => {})
  const repeated = {
    level: 'log' as const,
    message: 'Repeated output',
    timestamp: new Date(0),
  }
  const other = {
    level: 'warn' as const,
    message: 'Other output',
    timestamp: new Date(1),
  }
  const view = render(
    <WebPreview>
      <WebPreviewConsole logs={[repeated, repeated, other]} />
    </WebPreview>
  )
  fireEvent.click(screen.getByRole('button', { name: 'Console' }))
  expect(screen.getAllByText('Repeated output')).toHaveLength(2)
  view.rerender(
    <WebPreview>
      <WebPreviewConsole logs={[repeated, repeated]} />
    </WebPreview>
  )
  expect(screen.getAllByText('Repeated output')).toHaveLength(2)
  expect(screen.queryByText('Other output')).not.toBeInTheDocument()
  expect(error).not.toHaveBeenCalled()
})
