/**
 * Optional spawn defaults, used when `/pi-spawn` or the `spawn` tool action
 * omits a value. Explicit arguments always win.
 *
 * Set `piSupervisor.defaultModel`, `defaultProvider` and `defaultThinking` in
 * `~/.pi/agent/settings.json` (global) or `.pi/settings.json` (this project).
 * Pi deep-merges the two, so a project can override one key and inherit the rest.
 */
export interface SpawnDefaults {
  model?: string;
  provider?: string;
  thinking?: string;
}

export interface SpawnOptions {
  model: string;
  provider?: string;
  thinking?: string;
}

function nonEmpty(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}

export function spawnDefaultsFromSettings(settings: unknown): SpawnDefaults {
  const section = (settings as { piSupervisor?: Record<string, unknown> } | undefined)?.piSupervisor;
  return {
    model: nonEmpty(section?.defaultModel),
    provider: nonEmpty(section?.defaultProvider),
    thinking: nonEmpty(section?.defaultThinking),
  };
}

export const NO_MODEL_MESSAGE =
  "A model is required: pass -m <model> (e.g. -m provider/id) or set piSupervisor.defaultModel " +
  "in ~/.pi/agent/settings.json or this project's .pi/settings.json.";

/**
 * Fill omitted spawn options from settings. The default provider belongs to the
 * default model, so it only applies when the model also comes from settings;
 * the default thinking level applies whenever thinking is omitted.
 */
export function resolveSpawnOptions(
  explicit: { model?: string; provider?: string; thinking?: string },
  defaults: SpawnDefaults,
): SpawnOptions {
  const explicitModel = nonEmpty(explicit.model);
  const model = explicitModel ?? defaults.model;
  if (!model) throw new Error(NO_MODEL_MESSAGE);
  const provider = nonEmpty(explicit.provider) ?? (explicitModel ? undefined : defaults.provider);
  const thinking = nonEmpty(explicit.thinking) ?? defaults.thinking;
  return { model, ...(provider ? { provider } : {}), ...(thinking ? { thinking } : {}) };
}

export const SESSION_PREFIX = "pi-supervisor-";

/**
 * tmux session name for a spawned agent. Every spawned session starts with
 * `pi-supervisor-`: an explicit name gets the prefix unless it already has it,
 * and an omitted name becomes `pi-supervisor-<model>`.
 */
export function spawnSessionName(name: string | undefined, model: string): string {
  const base = (name?.trim() || model).replace(/[^a-zA-Z0-9._-]/g, "-");
  return base.startsWith(SESSION_PREFIX) ? base : `${SESSION_PREFIX}${base}`;
}
