// TASK-59: a code block that opens on a list item line, or is never closed, hid every later report.
import { expect, test as plainTest } from 'claude-code/testing'

import { splitNotes } from '../hooks/lib/collapse.ts'
import { allLogEntries, fencedLines } from '../hooks/lib/parse-log.ts'
import { liveTaskJson, ok } from './support/fake-backlog.ts'
import { endSession, forEachCli, paneTarget, startSession, SURFACES, textsOf, world } from './support/session.ts'

const REPORT = '- [2026-12-18 14:55] blocked · After the block — need a key'
const EXAMPLE = '- [2026-12-18 09:00] working · Example only'
const steps = (...lines: string[]) => allLogEntries(lines.join('\n')).map(entry => entry.step)

plainTest('TASK-59 AC 1: reports after a fenced block that opens on a bullet or numbered list line are read', () => {
  const blocks: string[][] = [
    ['- ```sh', '  npm test', '  ```'],
    ['* ~~~', '  npm test', '  ~~~'],
    ['+ ````md', '  ```', '  ````'],
    ['1. ```sh', '   npm test', '   ```'],
    ['12) ```sh', '    npm test', '    ```'],
    ['  - ```sh', '    npm test', '    ```'],
    ['- 1. ```sh', '     npm test', '     ```'],
    ['-   ```sh', '    npm test', '    ```'],
    ['-\t```sh', '\tnpm test', '\t```'],
    ['- Ran this:', '  ```sh', '  npm test', '  ```'],
    // The closing line of a block in a list, written less indented than its text.
    ['1. ```sh', '   npm test', '```'],
  ]
  for (const block of blocks) {
    expect(steps(...block, REPORT)).toEqual(['After the block'])
    expect(steps(...block, '', REPORT)).toEqual(['After the block'])
    // A second block after the first must not pair up with it.
    expect(steps(...block, REPORT, ...block, REPORT)).toEqual(['After the block', 'After the block'])
  }
})

plainTest('TASK-59 AC 2: reports after a fence that is never closed are read', () => {
  expect(steps('```sh', 'npm test', REPORT)).toEqual(['After the block'])
  expect(steps('~~~', '```', REPORT)).toEqual(['After the block'])
  expect(steps('- ```sh', '  npm test', REPORT)).toEqual(['After the block'])
  expect(steps('- ```sh', '  npm test', '', REPORT, '', '- ```sh', '  npm test', '  ```', REPORT)).toEqual(['After the block', 'After the block'])
  expect(steps('```', 'one', '```', '```', REPORT)).toEqual(['After the block'])
})

plainTest('TASK-59 AC 3: log-format lines inside a closed fence are still ignored, in and out of a list', () => {
  expect(steps('```', EXAMPLE, '```', REPORT)).toEqual(['After the block'])
  expect(steps('- ```text', `  ${EXAMPLE}`, '  ```', REPORT)).toEqual(['After the block'])
  expect(steps('- The format:', '  ```text', EXAMPLE, '  ```', REPORT)).toEqual(['After the block'])
  expect(steps('````md', '- ```', EXAMPLE, '  ```', '````', REPORT)).toEqual(['After the block'])
  expect(fencedLines(['- ```sh', '  a', '', '  b', '  ```', 'c'])).toEqual([true, true, true, true, true, false])
})

plainTest('TASK-59: the collapse moves the reports after a block in a list and keeps the block', () => {
  const block = ['- ```sh', '  npm test', '  ```']
  expect(splitNotes([...block, REPORT].join('\n'))).toEqual({ kept: block.join('\n'), entries: allLogEntries(REPORT) })
})

plainTest('TASK-59: thousands of fences that are never closed take no noticeable time', () => {
  const lines = Array.from({ length: 20_000 }, () => '```sh')
  const started = Date.now()
  expect(steps(...lines, REPORT)).toEqual(['After the block'])
  expect(Date.now() - started).toBeLessThan(1_000)
})

forEachCli((_CLI, test) => {
  test('TASK-59 AC 4: a blocked report after a block in a list raises the banner and one toast', async ($, on) => {
    const { fake, seen } = world(on)
    const block = ['backlog', 'task', 'edit', 'BACK-1', '--append-notes', '- ```sh\n  npm test\n  ```']
    fake.route('task BACK-1 --json', () => ok(liveTaskJson('task.BACK-1.json', [block, ...fake.applied()], 'BACK-1')))
    await startSession($)
    const got = (await $.tool.call({ tool: 'mcp__backlog-report__report_progress', taskId: 'BACK-1', state: 'blocked', step: 'Deploying', note: 'renew the key' } as never)) as { result?: string }
    expect(got.result).toContain('Reported on BACK-1.')

    for (const surface of SURFACES) {
      const ui = await $.ui.mount(paneTarget(surface))
      expect((await textsOf(ui)).slice(0, 2)).toEqual(['Needs you · Blocked', 'renew the key'])
      await ui.unmount()
    }
    await $.command.run({ command: 'report', args: '' } as never)
    expect(seen.toasts).toEqual(['BACK-1 needs you: blocked — renew the key'])
    await endSession($)
  })
})
