// TASK-55: the versions that people read must be the versions the mod was
// tested with. hooks/lib/version.ts names those; this check (run by npm test
// and npm run build) fails when the README, plugin.json, the outreach texts or
// the recorded fixtures say something else. The pane's own copy is built from
// version.ts and tested in tests/install-copy.test.tsx.
import { readdirSync, readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const read = path => readFileSync(join(root, path), 'utf8').replace(/\r\n/g, '\n')
const byVersion = (a, b) => a.localeCompare(b, 'en', { numeric: true })
const problems = []
const expect = (isTrue, problem) => {
  if (!isTrue) problems.push(problem)
}

const tested = [...read('hooks/lib/version.ts').matchAll(/= '(\d+\.\d+\.\d+)'/g)].map(match => match[1]).sort(byVersion)
/** The backlog.md lines tested, as the texts name them: `2.0.x`, `2.1.x`; 1.x only ever as its one version. */
const lines = [...new Set(tested.filter(version => !version.startsWith('1.')).map(version => version.replace(/\.\d+$/, '.x')))]
const newest = tested.at(-1)

/** Every `npm install ... backlog.md` names a tested version. */
const checkInstalls = (path, text) => {
  for (const [command, version] of text.matchAll(/npm (?:install|i|add)\b[^\n`]*?\bbacklog\.md(?:@([\w.-]+))?/g)) {
    expect(tested.includes(version), `${path}: "${command}" does not name a tested version (${tested.join(', ')}).`)
  }
}

const recorded = readdirSync(join(root, 'tests', 'fixtures')).flatMap(name => /^backlog-(\d.*)$/.exec(name)?.[1] ?? []).sort(byVersion)
expect(recorded.join() === tested.join(), `tests/fixtures holds ${recorded.join(', ')}, but version.ts names ${tested.join(', ')}.`)

const readme = read('README.md')
checkInstalls('README.md', readme)
const requirements = readme.split(/^## /m).find(part => part.startsWith('Requirements')) ?? ''
for (const name of [...tested, ...lines]) expect(requirements.includes(name), `README.md: Requirements does not name ${name}.`)
expect(requirements.includes(`npm install -g backlog.md@${newest}`), `README.md: Requirements does not say how to install ${newest}.`)

const { description } = JSON.parse(read('.claude-plugin/plugin.json'))
for (const name of lines) expect(description.includes(name), `plugin.json: the description does not name ${name}.`)
expect(!/(?<![\d.])2\.x/.test(description), 'plugin.json: the description says 2.x in general.')

const outreach = readdirSync(join(root, 'backlog', 'docs')).find(name => /outreach/i.test(name))
expect(outreach !== undefined, 'backlog/docs: there is no outreach doc.')
if (outreach) {
  const doc = read(join('backlog', 'docs', outreach))
  checkInstalls(outreach, doc)
  // The texts to paste are the indented or fenced blocks marked ```markdown.
  const texts = [...doc.matchAll(/^( *)```markdown\n([\s\S]*?)\n\1```$/gm)].map(match => match[2])
  expect(texts.length === 2, `${outreach}: expected 2 texts to paste, found ${texts.length}.`)
  for (const [index, text] of texts.entries()) {
    for (const name of lines) expect(text.includes(name), `${outreach}: text ${index + 1} does not name ${name}.`)
    expect(!/(?<![\d.])(?:1\.57|1\.x|2\.x)/.test(text), `${outreach}: text ${index + 1} names 1.x, or 2.x in general.`)
  }
}

if (problems.length > 0) {
  console.error(problems.join('\n'))
  process.exit(1)
}
console.log(`versions agree (${tested.join(', ')})`)
