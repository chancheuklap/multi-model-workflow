const scalar = (expected, accepts) => ({ expected, accepts });
const isObject = value => value !== null && typeof value === "object" && !Array.isArray(value);
const object = fields => ({
  expected: "object", accepts: isObject,
  fields: Object.entries(fields).map(([name, shape]) => {
    const optional = name.endsWith("?");
    return { key: optional ? name.slice(0, -1) : name, optional, shape };
  }),
});
const list = item => ({ expected: "array", accepts: Array.isArray, item });
const map = entry => ({ expected: "object keyed by ID", accepts: isObject, entry });
const oneOf = (...values) => scalar(values.join(" | "), value => values.includes(value));
const nullable = shape => scalar(`${shape.expected} or null`, value => value === null || shape.accepts(value));

const string = scalar("string", value => typeof value === "string");
const nonEmpty = scalar("non-empty string", value => string.accepts(value) && value.trim().length > 0);
const boolean = scalar("boolean", value => typeof value === "boolean");
const slotCount = scalar("non-negative safe integer", value => Number.isSafeInteger(value) && value >= 0);
const capability = oneOf("supported", "unsupported", "unknown");
const environment = oneOf("local", "cloud");
const refStatus = oneOf("current", "absent", "unknown", "stale");
const branchScope = { "repository?": string, "branch?": string };
const deliveryScope = { ...branchScope, "base?": string };
const shutdown = { "writerStopped?": boolean, "descendantsStopped?": boolean, "reconciled?": boolean };

const route = object({
  "status?": oneOf("ready", "unavailable-model", "unsupported", "unknown"),
  "role?": nonEmpty, "environment?": environment, "model?": string, "effort?": string,
});
const job = object({
  id: nonEmpty, kind: oneOf("code", "read-only", "verification", "nested"),
  role: nonEmpty, environment,
  "route?": route, "launchKey?": string, "neededBy?": string, ...deliveryScope,
  "frontier?": object({ "ticket?": string, "status?": string, "action?": string, "pr?": string }),
});
const slot = object({
  id: nonEmpty, "state?": string, "occupies?": boolean, "released?": boolean,
  "pinned?": boolean, "releasePending?": boolean, "resultCollected?": boolean, "safeToClose?": boolean,
  "needsDelegate?": boolean, "canFinishWithoutLaunch?": boolean,
  "checkpoint?": object({ "verified?": boolean, "releasesSlot?": boolean, "reference?": string }),
  ...shutdown, ...branchScope, "workspace?": string,
});
const identity = object({
  "status?": oneOf("clear", "pending", "active", "unknown", "stopped"),
  "assignmentId?": string, "launchKey?": string, "checkpoint?": string,
  "role?": string, "environment?": string, "workspace?": string, ...deliveryScope, ...shutdown,
  "handoff?": object({
    "environment?": environment, "headSha?": string, "branchSha?": nullable(string), "authorization?": string,
  }),
});
const observedPull = object({
  state: oneOf("OPEN", "CLOSED", "MERGED"), "url?": string, "base?": string, "headBranch?": string, "headSha?": string,
});
const record = object({
  "identity?": identity,
  "trunk?": object({ "status?": refStatus, "base?": string, "sha?": string }),
  "branch?": object({ "status?": refStatus, "sha?": string }),
  "workspace?": object({
    "status?": refStatus, "id?": string, "environment?": string, "headSha?": string, ...deliveryScope,
  }),
  "pulls?": object({ "complete?": boolean, "items?": list(observedPull) }),
});
const request = object({
  jobs: list(job),
  capacity: object({
    "free?": nullable(slotCount), "close?": capability, "checkpoint?": capability, "canObserve?": boolean, "tryUnknown?": boolean,
  }),
  "active?": list(slot), "records?": map(record), "reportedBlock?": string,
});

const child = (parent, key) => parent ? `${parent}.${key}` : key;
function validate(shape, value, path = "") {
  const invalid = (at, expected) => { throw new TypeError(`${at || "request"}: expected ${expected}`); };
  if (!shape.accepts(value)) invalid(path, shape.expected);
  for (const { key, optional, shape: field } of shape.fields ?? []) {
    const at = child(path, key);
    if (Object.hasOwn(value, key)) validate(field, value[key], at);
    else if (!optional) invalid(at, field.expected);
  }
  if (shape.item) value.forEach((item, index) => validate(shape.item, item, `${path}[${index}]`));
  if (shape.entry) {
    for (const [key, entry] of Object.entries(value)) validate(shape.entry, entry, `${path}[${JSON.stringify(key)}]`);
  }
}

function describe(shape, path = "", optional = false) {
  const lines = path ? [`  ${path}${optional ? "?" : ""}: ${shape.expected}`] : [];
  for (const { key, optional, shape: field } of shape.fields ?? []) {
    lines.push(...describe(field, child(path, key), optional));
  }
  if (shape.item) lines.push(...describe(shape.item, `${path}[]`));
  if (shape.entry) lines.push(...describe(shape.entry, `${path}[id]`));
  return lines;
}

export function validateAdmissionRequest(value) {
  validate(request, value);
  return value;
}

export function admissionRequestHelp() {
  return [
    "Request fields (? means optional, [] means each array item, [id] means a job or assignment ID):",
    ...describe(request),
    "",
    "Omit unavailable observations. Use capacity.free = null for an unknown free-slot count.",
    "Additional fields are accepted. Supply only reconciled observations.",
  ].join("\n");
}
