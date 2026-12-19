// FR-8: the short system-prompt section that tells Claude when to report.
// It is the mod's only fixed token cost; drawing the pane costs none.

export const PROMPT_SECTION_ID = 'backlog-report:guide'

export const PROMPT_SECTION_TEXT = [
  'When you work on a Backlog.md task, keep the Task Report pane current with the report_progress tool: call it when you start a task (state working), each time an acceptance criterion is met (put its number in checkAc), when you are blocked or need the user\'s approval (state blocked or awaiting-approval, with a note saying what you need), and when you finish (state done).',
  'Keep step to a few words; each call adds one dated line to the task\'s implementation notes, so do not call it for every small action.',
].join(' ')
