// TASK-24 (FR-14, decision-11): backlog.md 2.x workspaces. At a workspace
// root, list entries carry the project they belong to, the same id can live in
// several projects, and reading or editing a task needs the global
// `--project <id>` before `task`. A task is therefore named by (project, id).
// On backlog.md 1.x there are no workspaces, and `--project` after `task edit`
// rewrites a task field: the project is dropped there and never sent.
import { clean } from './clean.ts'
import type { CliProfile } from './cli-version.ts'
import type { TaskSummary } from './select-active-task.ts'

/**
 * TASK-61: whether text can name a task: letters, digits, `_`, `.` and `-`,
 * starting with a letter or digit and ending with a digit. backlog init takes
 * only letters as a prefix, and the CLIs also read `back-1`, `1` and `1.2`;
 * the rule is a little wider, for a prefix set by hand.
 */
const TASK_ID = /^(?:[\p{L}\p{N}][\p{L}\p{N}_.-]*)?\d$/u
export const isTaskId = (text: string): boolean => TASK_ID.test(text.trim())

/** A task as the mod names it: its id and, at a 2.x workspace root, its project's id (`.` is the root). */
export type TaskRef = { id: string; project?: string }

const same = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase()

/** `shop/BACK-1` for a task in a project, `BACK-1` without one: how pins, the last active task and the collapse map store a task. */
export const refKey = (ref: TaskRef): string => (ref.project === undefined ? ref.id : `${ref.project}/${ref.id}`)

/** Reads `shop/BACK-1`, `./BACK-1` or `BACK-1` (as /report <project>/<id> takes it); task ids hold no slash. */
export const parseRef = (text: string): TaskRef => {
  const trimmed = text.trim()
  const slash = trimmed.lastIndexOf('/')
  if (slash <= 0 || slash === trimmed.length - 1) return { id: trimmed }

  return { project: trimmed.slice(0, slash), id: trimmed.slice(slash + 1) }
}

/** Whether a list entry is the task a reference names: same id, and same project when the reference names one. */
export const isRef = (task: { id: string; project?: string | null }, ref: TaskRef): boolean =>
  same(task.id, ref.id) && (ref.project === undefined || (typeof task.project === 'string' && same(task.project, ref.project)))

/** A list entry's reference. */
export const refOf = (task: { id: string; project?: string }): TaskRef => (task.project === undefined ? { id: task.id } : { id: task.id, project: task.project })

type ListEntry = { id: string; status: string; updatedAt?: string | null; createdAt?: string | null; project?: unknown; projectName?: unknown }

/**
 * The list entries the mod reads, from `task list --json` output that passed
 * the schema check. Only backlog.md 2.x entries keep a project: 1.57.4's
 * `project` is a task field, not a workspace.
 */
export const summariesOf = (tasks: readonly ListEntry[], cli: CliProfile): TaskSummary[] =>
  tasks.map(task => {
    const project = cli.major === 2 && typeof task.project === 'string' && task.project !== '' ? task.project : undefined
    const projectName = project !== undefined && typeof task.projectName === 'string' && task.projectName.trim() !== '' ? clean(task.projectName).trim() : undefined

    return {
      id: task.id,
      status: task.status,
      updatedAt: task.updatedAt ?? null,
      createdAt: task.createdAt ?? null,
      ...(project === undefined ? {} : { project }),
      ...(projectName === undefined ? {} : { projectName }),
    }
  })

/** The project to send with `--project`: on backlog.md 2.x only, and only when there is one. */
export const projectFor = (cli: CliProfile, project: string | undefined): string | undefined =>
  cli.major === 2 && project !== undefined && project.trim() !== '' ? project.trim() : undefined

/** The global arguments that go before `task`: `--project <id>` on 2.x when the task has a project, else none. */
export const projectArgs = (cli: CliProfile, project: string | undefined): string[] => {
  const sent = projectFor(cli, project)

  return sent === undefined ? [] : ['--project', sent]
}

/** The projects of the list entries with this id, in list order, each once. */
export const projectsWith = (tasks: readonly TaskSummary[], id: string): string[] => [
  ...new Set(tasks.filter(task => same(task.id, id) && task.project !== undefined).map(task => task.project as string)),
]

/**
 * backlog.md 2.x refusing a read or edit at a workspace root that names no
 * project: "Choose a project with --project …" (edit), "Task … exists in
 * multiple projects (…). Pass --project …" (read), and B3's "Cannot read
 * project src. … Pass --project <project> …".
 */
export const NEEDS_PROJECT = /Choose a project with --project|exists in multiple projects|Pass --project <project>/i
