import { validateTicket } from "./check-output.mjs";

export const issueUrl = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/issues\/([1-9]\d*)$/;
export const pullUrl = /^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)\/pull\/([1-9]\d*)$/;

const kinds = new Set(["code", "read-only", "human"]);
const shows = (connection) => Array.isArray(connection?.items) && connection.complete === true;
const id = url => url.toLowerCase();
const sameUrl = (left, right) => typeof left === "string" && id(left) === id(right);
const urlEntries = records => Object.entries(records ?? {}).map(([url, value]) => [id(url), value]);
const repository = (url, pattern) => url.match(pattern)?.slice(1, 3).join("/").toLowerCase();
const assignedRepository = (ticket, description) => description.repository?.toLowerCase() ?? repository(ticket, issueUrl);
const onAssignedBase = (pr, ticket, description) => pr.base === description.base
  && repository(pr.url, pullUrl) === assignedRepository(ticket, description);
const problem = (code, ticket, reference) => ({ code, ticket, ...(reference && { reference }) });
const result = (ticket, status, action, reasons = [], references = {}) => ({
  ticket, status, action, reasons, ...references,
});

function scopeEntries(tickets) {
  return Object.fromEntries(Object.entries(tickets ?? {}).map(([url, ticket]) => {
    if (!issueUrl.test(url) || !ticket || typeof ticket !== "object" || Array.isArray(ticket)) {
      throw new Error("Each scope entry needs a GitHub issue URL and an assignment record");
    }
    return [id(url), ticket];
  }));
}

function cycleFrom(root, facts) {
  const visiting = new Set();
  const visited = new Set();
  function visit(ticket) {
    if (visiting.has(ticket)) return ticket;
    if (visited.has(ticket)) return;
    visiting.add(ticket);
    for (const blocker of facts[ticket]?.blockers?.items ?? []) {
      const cycle = visit(id(blocker));
      if (cycle) return cycle;
    }
    visiting.delete(ticket);
    visited.add(ticket);
  }
  return visit(root);
}

async function collect(roots, scope, facts, readIssues) {
  const seen = new Set();
  let pending = roots;
  while (pending.length) {
    const tickets = [...new Set(pending)].filter(ticket => !seen.has(ticket));
    tickets.forEach(ticket => seen.add(ticket));
    const missing = tickets.filter(ticket => {
      const fact = facts[ticket];
      return !fact || !shows(fact.blockers) || (fact.state === "OPEN" && !Array.isArray(fact.labels))
        || (scope[ticket]?.kind === "code" && !shows(fact.pulls));
    });
    if (missing.length && readIssues) {
      const values = await readIssues(missing);
      for (const ticket of missing) {
        if (values?.[ticket]) facts[ticket] = values[ticket];
      }
    }
    pending = tickets.flatMap(ticket => (facts[ticket]?.blockers?.items ?? []).map(id));
  }
  return seen;
}

function descriptionFor(ticket, scope, fact) {
  if (scope[ticket]) return scope[ticket];
  if (fact?.kind === "read-only") return { kind: "read-only" };
  const delivery = fact?.delivery;
  if (delivery?.type === "landing" && sameUrl(delivery.ticket, ticket)
    && pullUrl.test(delivery.pr) && delivery.target) {
    return { kind: "code", base: delivery.target, repository: repository(delivery.pr, pullUrl) };
  }
}

function landingFor(pr, fact) {
  const delivery = fact?.delivery;
  if (delivery?.type === "landing" && sameUrl(delivery.pr, pr.url)) return delivery;
}

function proofFor(pr, fact, verification) {
  return landingFor(pr, fact) ?? verification[id(pr.url)];
}

function deploymentProblem(ticket, description, fact, pr) {
  const saved = fact.delivery?.type === "landing" ? fact.delivery : undefined;
  const delivery = landingFor(pr, fact);
  const reference = {
    ...problem("deployment-pending", ticket, pr.url), mergeCommit: pr.mergeCommit,
  };
  for (const requirement of [description, saved]) {
    if (!requirement) continue;
    const { deployment, watchRequired } = requirement;
    if ((deployment !== undefined && (typeof deployment !== "string" || !deployment.trim()))
      || (watchRequired !== undefined && typeof watchRequired !== "boolean")) {
      return { ...reference, code: "deployment-requirement-unknown" };
    }
  }
  const deployment = description.deployment ?? saved?.deployment;
  if (deployment !== undefined) {
    const comment = typeof delivery?.deploymentEvidence === "string" ? delivery.deploymentEvidence : "";
    const anchor = "#issuecomment-";
    const [url, number, extra] = comment.split(anchor);
    if (delivery?.deployment !== deployment || delivery.deploymentSuccess !== true
      || !sameUrl(url, pr.url) || !/^[1-9]\d*$/.test(number ?? "") || extra !== undefined
      || [delivery.publication, delivery.resolution].includes(comment)) {
      return { ...reference, deployment };
    }
    return;
  }
  if ((description.watchRequired || saved?.watchRequired)
    && (delivery?.deploymentSuccess !== true || (delivery.watch !== undefined && delivery.watch !== "PASS"))) {
    return { ...reference, code: "required-watch-pending" };
  }
}

function resolvedByOwner(proof, pr, fact) {
  if (proof !== fact.delivery || proof.verdict !== "REPAIRED"
    || !proof.owner || !proof.reviewedHead || proof.reviewedHead === pr.head
    || !proof.resolution?.startsWith(`${pr.url}#issuecomment-`) || proof.publication === proof.resolution) return false;
  if (proof.originalOutcome === "FAIL") return proof.publication?.startsWith(`${pr.url}#issuecomment-`);
  return proof.originalOutcome === "PROJECT_REVIEW" && /^https:\/\/\S+$/.test(proof.publication);
}

function completeCode(ticket, description, fact, verification, onBase) {
  if (!description.base) return problem("missing-assigned-base", ticket);
  if (!shows(fact.pulls)) return problem("incomplete-pull-requests", ticket);
  const merged = fact.pulls.items.filter(pr => pr.state === "MERGED");
  if (!merged.length) return problem("undelivered", ticket);
  const candidates = merged.filter(pr => onAssignedBase(pr, ticket, description));
  if (!candidates.length) return problem("wrong-base", ticket, merged[0].url);
  const proven = candidates.filter(pr => {
    const proof = proofFor(pr, fact, verification);
    if (proof && proof === fact.delivery
      && (!sameUrl(proof.ticket, ticket) || proof.target !== pr.base)) return false;
    return pr.head && pr.mergeCommit && proof?.head === pr.head && proof.mergeCommit === pr.mergeCommit
      && (["PASS", "PASS+NOTES"].includes(proof.verdict) || resolvedByOwner(proof, pr, fact));
  });
  if (!proven.length) return problem("missing-merge-verification", ticket, candidates[0].url);
  const landed = proven.filter(pr => onBase[id(pr.url)] === true);
  if (landed.length) {
    if (fact.result !== true) return problem("missing-recorded-result", ticket);
    const gates = landed.map(pr => deploymentProblem(ticket, description, fact, pr));
    return gates.every(Boolean) ? gates[0] : undefined;
  }
  return problem(proven.every(pr => onBase[id(pr.url)] === false) ? "merge-outside-trunk" : "missing-git-evidence", ticket, proven[0].url);
}

function completion(ticket, scope, facts, completions, verification, onBase) {
  const fact = facts[ticket];
  if (!["OPEN", "CLOSED"].includes(fact?.state)) return problem("missing-issue", ticket);
  if (!shows(fact.blockers)) return problem("incomplete-blockers", ticket);
  if (fact.state === "OPEN") {
    const merged = fact.pulls?.items.find(pr => pr.state === "MERGED");
    if (merged) return problem("merged-issue-open", ticket, merged.url);
    return problem("prerequisite-open", ticket);
  }
  if (fact.resultUnconfirmed) return problem("unconfirmed-result", ticket);
  const description = descriptionFor(ticket, scope, fact);
  if (!kinds.has(description?.kind)) return problem("missing-assignment-kind", ticket);
  if (description.kind === "code") return completeCode(ticket, description, fact, verification, onBase);
  const confirmed = completions[ticket] ?? (description.kind === "read-only" && fact.readOnlyCompleted);
  if (fact.result !== true || confirmed !== true) return problem("missing-recorded-result", ticket);
}

function assess(ticket, scope, facts, records, onBase) {
  const { completions, verification, assignments } = records;
  const description = scope[ticket];
  const fact = facts[ticket];
  const owner = assignments[ticket];
  const row = (status, action, reasons, references) => result(
    ticket, status, action, reasons, { ...(owner && { owner }), ...references },
  );
  if (!["OPEN", "CLOSED"].includes(fact?.state)) return row("waiting", "read-issue", [problem("missing-issue", ticket)]);
  if (fact.state === "CLOSED") {
    const reason = completion(ticket, scope, facts, completions, verification, onBase);
    return reason ? row("waiting", "reconcile-completion", [reason]) : row("complete", "none");
  }
  if (description.reserved || description.kind === "human") {
    return row("excluded", "operator-action", [problem("reserved", ticket)]);
  }
  if (!kinds.has(description.kind)) return row("waiting", "confirm-assignment-kind", [problem("missing-assignment-kind", ticket)]);
  if (!Array.isArray(fact.labels)) return row("waiting", "read-labels", [problem("incomplete-labels", ticket)]);
  if (!fact.labels.includes("ready-for-agent") || validateTicket({ labels: fact.labels }).length) {
    return row("excluded", "reconcile-labels", [problem("not-ready", ticket)]);
  }
  if (!shows(fact.blockers)) return row("waiting", "read-blockers", [problem("incomplete-blockers", ticket)]);
  if (description.kind === "code") {
    if (!shows(fact.pulls)) return row("waiting", "read-pull-requests", [problem("incomplete-pull-requests", ticket)]);
    const merged = fact.pulls.items.find(pr => pr.state === "MERGED");
    if (merged) return row("waiting", "reconcile-completion", [problem("merged-issue-open", ticket, merged.url)]);
  }
  const cycle = cycleFrom(ticket, facts);
  if (cycle) return row("waiting", "resolve-dependency", [problem("dependency-cycle", cycle)]);
  const blockers = [...new Set(fact.blockers.items.map(id))]
    .map(blocker => completion(blocker, scope, facts, completions, verification, onBase))
    .filter(Boolean);
  if (blockers.length) return row("waiting", "complete-prerequisites", blockers);
  if (description.kind === "code" && !description.base) {
    return row("waiting", "confirm-base", [problem("missing-assigned-base", ticket)]);
  }
  const open = description.kind === "code" ? fact.pulls.items.filter(pr => pr.state === "OPEN") : [];
  if (open.length > 1 || open.some(pr => !onAssignedBase(pr, ticket, description))) {
    return row("waiting", "reconcile-pull-requests", [problem("conflicting-pull-requests", ticket)]);
  }
  const references = open.length ? { pr: open[0].url } : {};
  if (owner) return row("assigned", "retain-owner", [], references);
  return row("eligible", description.kind === "code" ? "check-admission" : "assign-read-only", [], references);
}


function scopeKey(scope) {
  return JSON.stringify(Object.entries(scope).sort(([a], [b]) => a.localeCompare(b))
    .map(([url, { kind, base, repository, authorized, reserved, deployment, watchRequired }]) => [
      url, kind, base, repository, authorized === true, reserved === true,
      ...(deployment !== undefined || watchRequired !== undefined ? [{ deployment, watchRequired }] : []),
    ]));
}

function eventTargets(event, tickets, facts, seen, revisions, stale = []) {
  if (!event?.id || !Array.isArray(event.tickets)) throw new Error("A routine event needs an ID and changed tickets");
  const superseded = new Set();
  if (seen.includes(event.id)) return { selected: [], changed: [], superseded };
  seen.push(event.id);
  const keys = new Set();
  for (const ticket of new Set(event.tickets.map(id))) {
    if (Number.isSafeInteger(event.serial)) {
      if (revisions[ticket] !== undefined && revisions[ticket] >= event.serial) {
        superseded.add(ticket);
        continue;
      }
      revisions[ticket] = event.serial;
    }
    keys.add(ticket);
  }
  for (const ticket of stale) {
    if (!superseded.has(ticket)) keys.add(ticket);
  }
  const selected = tickets.filter(ticket => keys.has(ticket)
    || facts[ticket]?.blockers?.items.some(blocker => keys.has(id(blocker))));
  return { selected, changed: [...keys], superseded };
}

export async function queryFrontier(input, reader = {}) {
  const { previous = {}, facts: supplied } = input;
  const records = {
    completions: Object.fromEntries(urlEntries(input.completions)),
    verification: Object.fromEntries(urlEntries(input.verification)),
    assignments: Object.fromEntries(urlEntries(input.assignments)),
  };
  let mode = input.mode ?? "reconcile";
  if (!["known", "event", "reconcile"].includes(mode)) throw new Error("Expected known, event or reconcile mode");
  const scope = scopeEntries(input.tickets);
  const signature = scopeKey(scope);
  const tickets = Object.keys(scope).filter(ticket => scope[ticket].authorized === true);
  if (mode === "event" && (previous.scope !== signature || !previous.reconciled || input.event?.gap)) mode = "reconcile";
  const reuse = mode !== "reconcile";
  const facts = reuse ? Object.fromEntries(urlEntries(previous.facts)) : {};
  const outcomes = { ...(reuse && previous.outcomes) };
  const onBase = reuse ? Object.fromEntries(urlEntries(previous.onBase)) : {};
  const seen = reuse ? [...(previous.seen ?? [])] : [];
  const revisions = { ...(reuse && previous.revisions) };
  let targets = tickets;
  let stale = (input.stale ?? []).map(id);
  let superseded = new Set();
  if (mode === "known") {
    const ticket = input.ticket && id(input.ticket);
    if (!tickets.includes(ticket)) throw new Error("Known ticket must be authorized");
    targets = [ticket];
  }
  if (mode === "event") {
    const event = eventTargets(input.event, tickets, facts, seen, revisions, stale);
    const { selected, changed } = event;
    if (changed.length === 0) return { report: { changes: [] }, eligible: [], snapshot: { ...previous, seen, revisions } };
    targets = selected;
    superseded = event.superseded;
    stale = changed;
  }
  if (mode === "reconcile" && input.event?.id) {
    eventTargets(input.event, [], facts, seen, revisions);
  }
  for (const ticket of stale) {
    for (const pr of facts[ticket]?.pulls?.items ?? []) delete onBase[id(pr.url)];
    delete facts[ticket];
  }
  const ignoredPulls = new Set();
  for (const [ticket, fact] of urlEntries(supplied)) {
    if (superseded.has(ticket)) {
      for (const pr of fact.pulls?.items ?? []) ignoredPulls.add(id(pr.url));
      continue;
    }
    for (const pr of facts[ticket]?.pulls?.items ?? []) delete onBase[id(pr.url)];
    facts[ticket] = fact;
  }
  for (const [pr, present] of urlEntries(input.onBase)) {
    if (!ignoredPulls.has(pr) && typeof present === "boolean") onBase[pr] = present;
  }
  const reached = await collect(targets, scope, facts, reader.issues);
  const candidatePulls = [...new Map([...reached].flatMap(ticket => {
    const fact = facts[ticket];
    const description = descriptionFor(ticket, scope, fact);
    if (fact?.state !== "CLOSED" || description?.kind !== "code") return [];
    return fact.pulls?.items.filter(pr => onBase[id(pr.url)] === undefined && pr.state === "MERGED"
      && onAssignedBase(pr, ticket, description) && proofFor(pr, fact, records.verification)?.mergeCommit === pr.mergeCommit)
      .map(pr => [id(pr.url), pr]) ?? [];
  })).values()];
  if (reader.mergeOnBase) {
    await Promise.all(candidatePulls.map(async pr => {
      const present = await reader.mergeOnBase(pr);
      if (typeof present === "boolean") onBase[id(pr.url)] = present;
    }));
  }
  const rows = targets.map(ticket => assess(ticket, scope, facts, records, onBase));
  const changes = mode === "event" ? rows.filter(row => JSON.stringify(row) !== JSON.stringify(outcomes[row.ticket])) : rows;
  for (const row of rows) outcomes[row.ticket] = row;
  return {
    report: { changes },
    eligible: rows.filter(row => row.status === "eligible"),
    snapshot: { scope: signature, reconciled: mode === "reconcile" || previous.reconciled === true, facts, outcomes, onBase, seen, revisions },
  };
}
