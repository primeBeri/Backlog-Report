// FR-8: the short system-prompt section that tells Claude when to report.
// It is the mod's only fixed token cost; drawing the pane costs none.
// TASK-36: it also says how report_progress fits backlog.md 2.0's own agent
// guidance (free-form progress notes, `task ask`, the Done refusal and
// --force) and names the checkDod and project inputs.

export const PROMPT_SECTION_ID = 'backlog-report:guide'

export const PROMPT_SECTION_TEXT = [
  'When you work on a Backlog.md task, keep the Task Report pane current with the report_progress tool: call it when you start a task (state working), each time an acceptance criterion is met (checkAc) or a Definition of Done item is met (checkDod), when you are blocked or need the user\'s approval (state blocked or awaiting-approval, with a note saying what you need), and when you finish (state done).',
  'It replaces free-form progress notes, so do not also append progress to the notes yourself.',
  'Report done only once the move to the final status has been accepted, and never pass --force unless the user asks.',
  'A question you ask with backlog task ask already shows as Needs you: do not report it again.',
  'At a backlog.md workspace root, pass project ("." for the root).',
  'Keep step to a few words; each call adds one dated line to the task\'s implementation notes, so do not call it for every small action.',
].join(' ')
