import assert from "node:assert/strict";
import { NO_MODEL_MESSAGE, resolveSpawnOptions, spawnDefaultsFromSettings, spawnSessionName } from "./defaults";

// Missing, empty and non-string values are ignored.
assert.deepEqual(spawnDefaultsFromSettings(undefined), { model: undefined, provider: undefined, thinking: undefined });
assert.deepEqual(spawnDefaultsFromSettings({ piSupervisor: { defaultModel: "  ", defaultThinking: 3 } }), {
  model: undefined,
  provider: undefined,
  thinking: undefined,
});
assert.deepEqual(
  spawnDefaultsFromSettings({ piSupervisor: { defaultModel: " openai/gpt ", defaultProvider: "openai", defaultThinking: "max" } }),
  { model: "openai/gpt", provider: "openai", thinking: "max" },
);

// Pi deep-merges global then project settings: a project can override one key and inherit the others.
const merged = { piSupervisor: { maxSessions: 4, defaultModel: "project/model", defaultThinking: "max" } };
assert.equal(spawnDefaultsFromSettings(merged).model, "project/model");
assert.equal(spawnDefaultsFromSettings(merged).thinking, "max");

// No model anywhere is an error that points at the setting.
assert.throws(() => resolveSpawnOptions({}, {}), { message: NO_MODEL_MESSAGE });
assert.throws(() => resolveSpawnOptions({ model: "  " }, {}), /piSupervisor\.defaultModel/);

// Omitted values come from settings.
assert.deepEqual(resolveSpawnOptions({}, { model: "d/model", provider: "d", thinking: "max" }), {
  model: "d/model",
  provider: "d",
  thinking: "max",
});

// Explicit values win.
assert.deepEqual(
  resolveSpawnOptions({ model: "x/model", provider: "x", thinking: "low" }, { model: "d/model", provider: "d", thinking: "max" }),
  { model: "x/model", provider: "x", thinking: "low" },
);

// An explicit model does not inherit the default provider (it belongs to the default model),
// but still inherits the default thinking level.
assert.deepEqual(resolveSpawnOptions({ model: "x/model" }, { model: "d/model", provider: "d", thinking: "max" }), {
  model: "x/model",
  thinking: "max",
});


// Spawned session names always start with pi-supervisor-.
assert.equal(spawnSessionName(undefined, "openai/gpt-5"), "pi-supervisor-openai-gpt-5");
assert.equal(spawnSessionName("  ", "m"), "pi-supervisor-m");
assert.equal(spawnSessionName("code-review", "m"), "pi-supervisor-code-review");
assert.equal(spawnSessionName("pi-supervisor-code-review", "m"), "pi-supervisor-code-review");

console.log("defaults tests passed");
