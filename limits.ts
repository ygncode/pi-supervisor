/**
 * Optional cap on how many Pi sessions one supervisor spawns.
 *
 * Set `piSupervisor.maxSessions` in `~/.pi/agent/settings.json` (global) or
 * `.pi/settings.json` (this project; overrides global). Unset, 0 or anything
 * other than a positive whole number means unlimited.
 */
export function maxSessionsFromSettings(settings: unknown): number | undefined {
  const value = (settings as { piSupervisor?: { maxSessions?: unknown } } | undefined)?.piSupervisor?.maxSessions;
  return typeof value === "number" && Number.isInteger(value) && value > 0 ? value : undefined;
}

/** Why a new spawn is refused, or undefined when it may go ahead. */
export function spawnLimitReason(limit: number | undefined, running: string[]): string | undefined {
  if (limit === undefined || running.length < limit) return undefined;
  return (
    `Pi Supervisor has reached its limit of ${limit} spawned session${limit === 1 ? "" : "s"} ` +
    `(running: ${running.join(", ")}). Close one first, or raise piSupervisor.maxSessions ` +
    "in ~/.pi/agent/settings.json or this project's .pi/settings.json."
  );
}

/**
 * Optional global cap shared by the Pi, Claude Code, Codex and Antigravity
 * supervisors. Set `supervisors.maxSessions` in `~/.pi/agent/settings.json`
 * (or a project's `.pi/settings.json`). It counts every supervisor-spawned
 * session still running in tmux on this machine, whichever supervisor or Pi
 * session spawned it, and applies on top of the per-supervisor limit.
 * Defaults to 6; set 0 to turn it off.
 * Keep this block identical in all four supervisors.
 */
export const DEFAULT_GLOBAL_MAX_SESSIONS = 6;

/** The global cap: 6 when unset or invalid, unlimited when set to 0 or a negative number. */
export function globalMaxSessionsFromSettings(settings: unknown): number | undefined {
  const value = (settings as { supervisors?: { maxSessions?: unknown } } | undefined)?.supervisors?.maxSessions;
  if (typeof value !== "number" || !Number.isInteger(value)) return DEFAULT_GLOBAL_MAX_SESSIONS;
  return value > 0 ? value : undefined;
}

/** tmux options each supervisor sets on the sessions it spawns. */
export const MANAGED_SESSION_OPTIONS = [
  "@pi_supervisor_managed",
  "@claude_supervisor_managed",
  "@codex_supervisor_managed",
  "@agy_supervisor_managed",
] as const;

/** `tmux list-sessions -F` format read by `managedSessionsFromList`. */
export const MANAGED_SESSIONS_FORMAT = ["#{session_name}", ...MANAGED_SESSION_OPTIONS.map((option) => `#{${option}}`)].join("\t");

/** Names of sessions any supervisor spawned, from `list-sessions` output in MANAGED_SESSIONS_FORMAT. */
export function managedSessionsFromList(output: string): string[] {
  return output
    .split("\n")
    .map((line) => line.split("\t"))
    .filter(([name, ...flags]) => name?.trim() && flags.some((flag) => flag.trim() === "1"))
    .map(([name]) => name!.trim());
}

/** Why a new spawn is refused by the global cap, or undefined when it may go ahead. */
export function globalSpawnLimitReason(limit: number | undefined, running: string[]): string | undefined {
  if (limit === undefined || running.length < limit) return undefined;
  return (
    `The global limit of ${limit} supervised session${limit === 1 ? "" : "s"} across Pi, Claude Code, Codex ` +
    `and Antigravity is reached (running: ${running.join(", ")}). Close one first, or raise ` +
    "supervisors.maxSessions in ~/.pi/agent/settings.json or this project's .pi/settings.json."
  );
}
