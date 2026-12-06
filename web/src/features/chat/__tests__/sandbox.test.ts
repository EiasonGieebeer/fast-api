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
import { describe, expect, it } from 'vitest'

import { chatFrameSandbox } from '../lib/chat-links'

describe('chat frame sandbox', () => {
  it.each([
    '/chat',
    'https://gateway.test/chat',
    'data:text/html,test',
    'javascript:alert(1)',
    'blob:https://gateway.test/id',
    'file:///tmp/test',
  ])('keeps %s isolated from gateway origin access', (src) => {
    const permissions = chatFrameSandbox(src, 'https://gateway.test').split(' ')
    expect(permissions).toContain('allow-scripts')
    expect(permissions).not.toContain('allow-same-origin')
    expect(permissions).not.toContain('allow-top-navigation')
  })
  it('lets an external chat keep its own storage while preventing top navigation', () => {
    const permissions = chatFrameSandbox(
      'https://chat.test/app',
      'https://gateway.test'
    ).split(' ')
    expect(permissions).toContain('allow-same-origin')
    expect(permissions).toContain('allow-forms')
    expect(permissions).not.toContain('allow-top-navigation')
  })
})
