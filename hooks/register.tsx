// The adapter: the only module that imports the Claude Code mods API or calls
// `$`. Everything it draws or sends is computed by the pure modules in ./lib.
import type { Register } from 'claude-code'

export const register: Register = on => {
  on('session.start', async ($, e, next) => next(e))
}
