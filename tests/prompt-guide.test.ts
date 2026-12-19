import { expect, test, type Engine } from 'claude-code/testing'

import { startSession, world } from './support/session.ts'

const compose = async ($: Engine) =>
  (await $.prompt.compose({ model: 'm', promptModel: 'm', surfaces: ['terminal'], tools: [], outputStyle: null, traits: [] } as never)) as {
    sections: { id: string; text: string; scope: string }[]
  }

test('the prompt guidance section is added through prompt.compose, after the others', async ($, on) => {
  world(on)
  on('prompt.compose', () => ({ sections: [{ id: 'intro', text: 'You are Claude.', scope: 'shared' }] }))
  await startSession($)

  const { sections } = await compose($)

  expect(sections.map(s => s.id)).toEqual(['intro', 'backlog-report:guide'])
  expect(sections[1]?.scope).toBe('session')
})

test('it tells Claude to call report_progress at the start, at each AC met, when blocked or awaiting approval, and at the finish', async ($, on) => {
  world(on)
  on('prompt.compose', () => ({ sections: [] }))
  await startSession($)

  const text = (await compose($)).sections.find(s => s.id === 'backlog-report:guide')?.text ?? ''

  expect(text).toContain('report_progress')
  expect(text).toMatch(/when you start a task/i)
  expect(text).toMatch(/each time an acceptance criterion is met/i)
  expect(text).toMatch(/blocked/)
  expect(text).toMatch(/awaiting-approval/)
  expect(text).toMatch(/when you finish/i)
})

test('it is short and never mentions /backlog', async ($, on) => {
  world(on)
  on('prompt.compose', () => ({ sections: [] }))
  await startSession($)

  const text = (await compose($)).sections.find(s => s.id === 'backlog-report:guide')?.text ?? ''

  expect(text.length).toBeGreaterThan(0)
  expect(text.length).toBeLessThan(700)
  expect(text.split(/(?<=\.)\s+/).length).toBeLessThanOrEqual(5)
  expect(text).not.toContain('/backlog')
})
