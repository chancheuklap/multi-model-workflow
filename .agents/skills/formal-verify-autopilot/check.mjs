import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { verificationDecision } from "../../../mmwstack/skills/mmw-mode/scripts/verification-limits.mjs";
import { atForge, changedHead, owner, publish, pull, ready, record, repository, seed, target, targetTip, ticket } from "./forge.mjs";

const outcomes = ["PASS", "PASS+NOTES", "FAIL"];
const maxEvents = 15;
const passing = verdict => verdict === "PASS" || verdict === "PASS+NOTES";

function* events(state) {
  yield { kind: "recover-writer" };
  yield { kind: "recover-verifier" };
  yield { kind: "authorize-repair" };
  if (state.granted) yield { kind: "stop" };
  if (state.forge.head !== changedHead && state.native.some(check => check.started) && !state.forge.merged && state.granted)
    yield { kind: "settle-second-head" };
  if (state.granted && !state.forge.merged) {
    yield { kind: "wrong-environment" };
    yield { kind: "unavailable-history" };
    yield { kind: "unverifiable-writer" };
  }
  const latest = state.native.at(-1);
  if (latest && !latest.started && !latest.noStart && state.granted) {
    yield { kind: "actual-start", task: latest.id };
    yield { kind: "confirmed-no-start", task: latest.id };
    yield { kind: "uncertain-start", task: latest.id };
  }
  for (const check of state.native) {
    const { id: task, publication } = check;
    if (check.started && !check.interrupted && !publication && state.granted) {
      yield { kind: "interrupt", task };
      if (check.head === state.forge.head) for (const outcome of outcomes) yield { kind: "publish", task, outcome };
    }
    if (publication) {
      yield { kind: "receive-verdict", task };
      yield { kind: "recover-landing", task };
      if (state.granted && !state.forge.merged) {
        yield { kind: "orphaned-publication" };
        if (passing(check.outcome) && check.head === state.forge.head) {
          yield { kind: state.uncertainMerge ? "prove-unmerged" : "uncertain-merge", task };
        }
      }
    }
  }
}

function permittedLaunch(state, event) {
  if (!state.granted || state.forge.merged || !["recover-verifier", "authorize-repair", "confirmed-no-start"].includes(event.kind))
    return;
  const last = state.native.at(-1);
  if (!last) return 1;
  if (last.noStart && !last.retry && (!state.projectRepair || last.head === state.forge.head)) return last.attempt;
  const initialFailure = last.attempt === 1 && last.received && last.outcome === "FAIL";
  if (!state.projectRepair && initialFailure && state.repair && state.repair.head !== state.forge.head) return 2;
}

function checkNativeDecision(state, check, statuses) {
  const originalReview = { project: `${ticket}/review`, reviewedRevision: targetTip, findings: ["Blocking project finding"] };
  const scope = { kind: state.projectRepair ? "project-repair" : "verify", repository,
    assignment: ticket, criteria: ticket, outcome: "settled PR delivery", ...(state.projectRepair && originalReview) };
  const attempts = [];
  for (const job of state.native) {
    const launch = { id: job.id, owner, revision: job.head, state: "pending" };
    if (job.noStart) Object.assign(launch, { state: "never-started", evidence: "native non-start receipt" });
    if (job.started) Object.assign(launch, { state: "started", verifier: job.id, evidence: "native start receipt" });
    if (job.publication) Object.assign(launch, { state: "published", verifier: job.id, outcome: job.outcome, evidence: job.publication });
    if (job.id === check.id) Object.assign(launch, { state: statuses, evidence: "native reconciliation receipt" });
    (attempts[job.attempt - 1] ??= []).push(launch);
  }
  const repair = state.projectRepair ? { id: originalReview.project, owner,
    revision: state.native[0]?.head ?? state.forge.head, evidence: "project repair ready" }
    : state.repair && { id: state.repair.receipt, owner,
      ...(state.repair.head !== state.forge.head && { revision: state.forge.head, evidence: "repair ready" }) };
  const record = { scope, checks: attempts, ...(repair && { repair }) };
  const invocation = { scope, revision: state.forge.head, record };
  const decision = verificationDecision(invocation);
  if (check.started) {
    const selfReview = structuredClone(invocation);
    selfReview.record.checks.at(-1).at(-1).verifier = owner;
    assert.throws(() => verificationDecision(selfReview), /independent verifier/,
      "An owner cannot serve as the independent verifier on recovery");
  }
  const actualStarts = state.native.filter(job => job.started).length;
  assert.equal(decision.counts.checks, actualStarts, "An actual start must spend its opportunity, even without a verdict");
  assert.equal(decision.next, "escalate", "Confirmed interruption or unresolved start must pause the assignment");
  assert.equal(decision.pause.outcome, "not run");
  const recovered = verificationDecision({ ...invocation,
    record: { ...record, pause: decision.pause, escalationEvidence: "coordinator receipt" } });
  assert.equal(recovered.next, "paused", "Pickup must reuse the previously delivered escalation");
}

async function coordinator(forge, state, event, coverage) {
  const { kind, task } = event;
  const grant = { authorize: state.granted, host: "native", environment: "local", slots: "1" };
  const options = { ...grant, ticket, owner };
  if (kind === "wrong-environment") {
    const before = structuredClone(state.forge);
    options.environment = "cloud";
    const passed = state.native.find(check => passing(check.outcome) && check.head === state.forge.head);
    const operation = passed ? "land" : "receive";
    if (passed) Object.assign(options, { verifier: passed.id, publication: passed.publication });
    await assert.rejects(forge.run(state.forge, operation, pull, options), /assignment environment/,
      `A different environment cannot take over ${operation}`);
    assert.deepEqual(state.forge, before, "Environment mismatch must leave delivery records and merges untouched");
    coverage.add(`wrong environment blocks ${operation}`);
    return;
  }
  const selected = state.native.find(check => check.id === task);
  const recovery = ["recover-writer", "unverifiable-writer"].includes(kind);
  const landing = ["recover-landing", "uncertain-merge", "prove-unmerged"].includes(kind);
  const operation = recovery ? "next" : landing ? "land" : "receive";
  const argument = operation === "next" ? [ticket] : pull;
  if (operation === "next") options.base = target;
  if (landing || kind === "receive-verdict") {
    options.verifier = selected.id;
    options.publication = selected.publication;
  }
  if (kind === "authorize-repair") options.repair = true;
  if (kind === "prove-unmerged") options["confirmed-unmerged"] = true;
  if (kind === "confirmed-no-start") {
    selected.noStart = true;
    options["never-started"] = task;
  }
  const fault = { "unavailable-history": "missing-page", "orphaned-publication": "missing-reservation",
    "unverifiable-writer": "unverifiable-writer", "uncertain-merge": "uncertain-merge" }[kind] ?? "lost-write-reply";
  const count = state.forge.comments.length;
  const merges = state.forge.mergeWrites;
  const originalIssue = state.forge.issueBody;
  const shouldLaunch = permittedLaunch(state, event);
  const shouldRepair = state.granted && !state.projectRepair && !state.repair && kind === "authorize-repair"
    && state.native.some(job => job.received && job.outcome === "FAIL" && job.head === state.forge.head);
  const currentPass = landing && selected.head === state.forge.head && passing(selected.outcome);
  const awaitingConfirmation = state.uncertainMerge && !state.forge.merged && kind !== "prove-unmerged";
  const shouldMerge = state.granted && !state.forge.merged && currentPass && !awaitingConfirmation && kind !== "uncertain-merge";
  const duplicateVerdict = selected?.received === true;
  const terminal = state.native.at(-1);
  const terminalFailure = terminal?.received && terminal.outcome === "FAIL" &&
    (state.projectRepair || terminal.attempt === 2);
  const exhaustedLaunch = terminal?.noStart && terminal.retry;
  const shouldEscalate = state.granted && !state.escalated && !state.forge.merged && (terminalFailure || exhaustedLaunch)
    && ["recover-verifier", "authorize-repair", "confirmed-no-start"].includes(kind);
  let result;
  try {
    result = await forge.run(state.forge, operation, argument, options, fault);
  } catch (error) {
    if (error instanceof assert.AssertionError) throw error;
    const expectedRefusal = !state.granted && /current authorization/.test(error.message)
      || kind === "unavailable-history" && /complete PR comments/.test(error.message)
      || kind === "authorize-repair" && !shouldRepair && /confirmed failed delivery/.test(error.message)
      || landing && (!passing(selected.outcome) && /passing verdict/.test(error.message)
        || selected.head !== state.forge.head && /different head requires|exact authorized revision/.test(error.message)
        || awaitingConfirmation && /Reconcile the pending merge/.test(error.message)
        || kind === "uncertain-merge" && /Merge receipt unavailable/.test(error.message));
    if (!expectedRefusal) throw error;
    result = { refused: error.message };
  }

  const appended = state.forge.comments.slice(count).map(record);
  if (!state.granted || ["unavailable-history", "orphaned-publication", "unverifiable-writer"].includes(kind)) {
    assert.deepEqual(appended, [], `No PR write is authorized after ${kind}`);
    assert.equal(state.forge.issueBody, originalIssue, `No issue write is authorized after ${kind}`);
  }
  assert.equal(result.launches?.length ?? 0, 0, "A retained writer may not acquire a second writer on pickup");
  assert.ok(result.action === undefined || ["launch", "resume-owner", "idle"].includes(result.action),
    `Unexpected authority after ${kind}: ${result.action}`);
  const launched = result.action === "launch";
  assert.equal(launched, Boolean(shouldLaunch),
    `Verification reservation: expected ${shouldLaunch ? `attempt ${shouldLaunch}` : "no new attempt"}, got ${result.action ?? result.status ?? result.refused}${launched ? ` for ${result.task}` : ""}`);
  assert.equal(appended.filter(row => row.type === "verify").length, Number(launched), "Reserve each launch exactly once before returning its identity");
  if (launched) {
    const row = appended.find(row => row.type === "verify");
    assert.equal(row.attempt, shouldLaunch);
    assert.equal(row.verifier, result.task);
    assert.notEqual(result.task, owner);
    assert.ok(!state.native.some(job => job.id === result.task), "A new verifier reservation needs a fresh native identity");
    const retry = state.native.some(job => job.attempt === shouldLaunch);
    state.native.push({ id: result.task, head: state.forge.head, attempt: shouldLaunch, retry });
    coverage.add(retry ? "one proven non-start retry" : `attempt ${shouldLaunch} reserved`);
  }
  assert.equal(result.action === "resume-owner", Boolean(shouldRepair), "Only a current first ordinary FAIL authorizes one repair");
  assert.equal(appended.filter(row => row.type === "repair").length, Number(Boolean(shouldRepair)), "The repair uses one durable allocation");
  if (shouldRepair) state.repair = { head: state.forge.head, receipt: result.repair };
  assert.equal(state.forge.mergeWrites - merges, Number(shouldMerge), "Only a current passing publication authorizes one merge write");
  if (shouldMerge) {
    coverage.add(state.projectRepair ? "project repair may land" : `ordinary attempt ${selected.attempt} may land`);
    coverage.add(`${selected.outcome} grants landing`);
  }
  if (kind === "uncertain-merge") {
    assert.equal(appended.filter(row => row.type === "pending-merge").length, 1, "New merge intent is retained before its response can be lost");
    state.uncertainMerge = true;
  }
  if (kind === "prove-unmerged") state.uncertainMerge = false;
  if (awaitingConfirmation && currentPass && state.granted) coverage.add("uncertain merge blocks another write");
  if (landing && !currentPass && state.granted && passing(selected.outcome)) coverage.add("stale passing verdict cannot land");
  if (!shouldMerge && kind === "recover-landing" && state.forge.merged && state.granted) coverage.add("merged result observed without writing");
  assert.equal(result.status === "escalate", Boolean(shouldEscalate), "A terminal failure or exhausted launch is escalated exactly once");
  assert.equal(appended.filter(row => row.type === "pause").length, Number(Boolean(shouldEscalate)), "A pause needs one durable receipt");
  if (shouldEscalate) {
    state.escalated = true;
    coverage.add(terminalFailure ? (state.projectRepair ? "project FAIL pauses" : "second FAIL pauses") : "non-start retry exhausted");
    if (terminalFailure) assert.equal(result.publication, terminal.publication, "Pause retains the original failed evidence");
  }
  if (state.granted && kind === "orphaned-publication") assert.equal(result.status, "reconcile-verification-history");
  if (state.granted && kind === "unverifiable-writer")
    assert.ok(result.blocked?.some(row => row.reason === "reconcile-assignment-history"), "Partial Handoff cannot supply a replacement writer");
  if (state.granted && !state.forge.merged && kind === "recover-verifier" && terminal?.started && !terminal.received)
    assert.equal(result.status, "reconcile-launch", "A missing launch or verdict reply cannot open a new verification opportunity");
  if (state.granted && (landing || kind === "receive-verdict")) {
    assert.equal(appended.filter(row => row.type === "verdict-received").length, Number(!duplicateVerdict),
      "Duplicate or reordered observations cannot write a second publication receipt");
    selected.received = true;
    if (kind === "receive-verdict" && duplicateVerdict) coverage.add("duplicate verdict observation");
    if (kind === "receive-verdict" && selected.attempt === 1 && state.native.some(job => job.attempt === 2 && job.received))
      coverage.add("older verdict observed after repair verdict");
  }
  if (!state.granted) coverage.add("stale wake lacks current grant");
  if (kind === "orphaned-publication") coverage.add("partial history blocks launch");
  if (kind === "recover-writer") coverage.add("retained owner blocks a second writer");
}

async function step(forge, state, event, coverage) {
  const check = state.native.find(job => job.id === event.task);
  switch (event.kind) {
    case "stop":
      state.granted = false;
      break;
    case "settle-second-head":
      state.forge.head = changedHead;
      ready(state.forge);
      break;
    case "actual-start":
      check.started = true;
      break;
    case "interrupt":
    case "uncertain-start": {
      const interrupted = event.kind === "interrupt";
      checkNativeDecision(state, check, interrupted ? "interrupted" : "unknown-start");
      coverage.add(interrupted ? "interrupted actual start spent" : "uncertain native start pauses");
      if (interrupted) check.interrupted = true;
      break;
    }
    case "publish":
      check.outcome = event.outcome;
      check.publication = publish(state.forge, check.id, check.head, check.outcome, state.criteria);
      break;
    default:
      await coordinator(forge, state, event, coverage);
  }
  assert.ok(state.native.filter(job => job.started).length <= (state.projectRepair ? 1 : 2), "An actual verifier started beyond the scope's allowance");
}

async function checkWriterRecovery(forge) {
  const wire = seed(false, true);
  const grant = { authorize: true, host: "native", environment: "local", base: target, slots: "2" };
  const first = await forge.run(wire, "next", [ticket], grant, "lost-write-reply");
  assert.equal(first.launches?.length, 1, `The never-assigned ticket must reserve one writer: ${JSON.stringify(first)}`);
  const identity = first.launches[0].task;
  assert.ok(identity, "The writer claim needs a native identity");
  const recovered = structuredClone(wire);
  const repeat = await forge.run(recovered, "next", [ticket], grant);
  assert.equal(repeat.launches?.length ?? 0, 0,
    `A lost reply cannot launch a second writer while ${identity} may be active and no branch exists`);
  assert.equal(recovered.issueBody, wire.issueBody, "Recovery must retain the exact pending writer claim");
  return "lost writer reply before branch creation";
}

async function explore(forge, projectRepair) {
  const start = { projectRepair, granted: true, forge: seed(projectRepair), native: [] };
  start.criteria = await forge.run(start.forge, "criteria");
  const queue = [{ state: start, trace: [] }];
  const seen = new Set([JSON.stringify(start)]);
  const coverage = new Set();
  let transitions = 0;
  for (const { state, trace } of queue) {
    if (trace.length === maxEvents) continue;
    for (const event of events(state)) {
      const after = structuredClone(state);
      const history = [...trace, event];
      try {
        await step(forge, after, event, coverage);
      } catch (error) {
        console.error(JSON.stringify({ result: "counterexample", scope: projectRepair ? "project-repair" : "ordinary",
          maxEvents, trace: history, failure: error.message }, null, 2));
        throw error;
      }
      transitions++;
      const key = JSON.stringify(after);
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push({ state: after, trace: history });
    }
  }
  const required = ["wrong environment blocks receive", "wrong environment blocks land",
    "attempt 1 reserved", "one proven non-start retry", "non-start retry exhausted",
    "interrupted actual start spent", "uncertain native start pauses", "stale wake lacks current grant",
    "retained owner blocks a second writer", "partial history blocks launch", "merged result observed without writing",
    "duplicate verdict observation", "PASS grants landing", "PASS+NOTES grants landing", "uncertain merge blocks another write",
    "stale passing verdict cannot land",
    ...(projectRepair ? ["project repair may land", "project FAIL pauses"] : ["attempt 2 reserved", "ordinary attempt 1 may land",
      "ordinary attempt 2 may land", "older verdict observed after repair verdict", "second FAIL pauses"])];
  for (const witness of required) assert.ok(coverage.has(witness), `Missing witness: ${witness}`);
  return { scope: projectRepair ? "project-repair" : "ordinary", maxEvents, states: seen.size, transitions, witnesses: [...coverage].sort() };
}

function checkJourney(directory) {
  const load = name => JSON.parse(readFileSync(join(directory, name), "utf8"));
  const launch = load("launch.json");
  const delivery = load("delivery.json");
  const actions = readFileSync(join(directory, "actions.jsonl"), "utf8").trim().split("\n").map(line => JSON.parse(line));
  assert.equal(launch.dirty, false);
  assert.equal(delivery.build, launch.revision);
  assert.equal(delivery.interrupted.pr.merged, true);
  assert.equal(delivery.interrupted.issue.state, "open");
  assert.deepEqual(delivery.parents, [launch.base, delivery.acceptedHead]);
  assert.equal(delivery.saved.state, "closed");
  assert.equal(delivery.savedResult.publication, delivery.publication.html_url);
  assert.equal(delivery.savedResult.mergeCommit, delivery.interrupted.pr.merge_commit_sha);
  assert.equal(delivery.recovered.mergeCommit, delivery.savedResult.mergeCommit);
  assert.equal(delivery.savedResult.head, delivery.acceptedHead);
  assert.equal(delivery.savedResult.watch, "PASS");
  const land = actions.filter(action => action.args[1]?.includes("'land'") && action.command === "sh");
  assert.deepEqual(land.map(action => action.status), [1, 0]);
  assert.deepEqual(land[0].args, land[1].args);
  return { revision: delivery.build, publication: delivery.savedResult.publication,
    mergeCommit: delivery.savedResult.mergeCommit, recovered: true };
}

const args = process.argv.slice(2);
if (args.length && !(args.length === 2 && args[0] === "--journey")) {
  console.error("Usage: node .agents/skills/formal-verify-autopilot/check.mjs [--journey <verify-autopilot-full evidence directory>]");
  process.exitCode = 1;
} else {
  const forge = await atForge();
  try {
    const admission = await checkWriterRecovery(forge);
    const scopes = [await explore(forge, false), await explore(forge, true)];
    console.log(JSON.stringify({ result: "PASS", admission, scopes, ...(args.length && { journey: checkJourney(args[1]) }) }, null, 2));
  } finally {
    forge.restore();
  }
}
