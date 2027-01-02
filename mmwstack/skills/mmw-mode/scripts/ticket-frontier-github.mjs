import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { issueUrl, pullUrl } from "./ticket-frontier.mjs";
import { issueRecord, oid, retainedHandoff } from "./delivery-github.mjs";
import { branchTicket, isProjectBranch, projectTicketLink, ticketReferences } from "./pr-ticket-reference.mjs";

const exec = promisify(execFile);
const batchSize = 20;
const pageSize = 50;
const pageInfo = "pageInfo { hasNextPage endCursor }";
const prFields = "url state baseRefName headRefOid mergeCommit { oid }";
const connections = {
  labels: { selection: "nodes { name }", parse: node => typeof node?.name === "string" ? node.name : undefined },
  blockedBy: { selection: "nodes { url }", parse: node => issueUrl.test(node?.url) ? node.url : undefined },
  closedByPullRequestsReferences: { selection: `nodes { ${prFields} }`, parse: parsePull },
};

async function gh(args) {
  let text;
  try {
    ({ stdout: text } = await exec("gh", args, { timeout: 20_000, maxBuffer: 4 * 1024 * 1024 }));
  } catch (error) {
    text = error.stdout;
  }
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

function parsePull(pr) {
  if (!pullUrl.test(pr?.url) || !["OPEN", "CLOSED", "MERGED"].includes(pr.state) || !pr.baseRefName) return;
  return { url: pr.url, state: pr.state, base: pr.baseRefName, head: pr.headRefOid, mergeCommit: pr.mergeCommit?.oid };
}

function repositoryField(pattern, url, numberField, selection) {
  const match = url.match(pattern);
  if (!match) throw new Error("Expected a GitHub issue or pull request URL");
  const [, owner, name, number] = match;
  return `repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
    ${numberField}(number: ${number}) { ${selection} }
  }`;
}

function connectionField(field, cursor) {
  const closed = field === "closedByPullRequestsReferences" ? ", includeClosedPrs: true" : "";
  const after = cursor === undefined ? "" : `, after: ${JSON.stringify(cursor)}`;
  return `${field}(first: ${pageSize}${closed}${after}) { ${connections[field].selection} ${pageInfo} }`;
}

function readPage(page, parse, cursors) {
  if (!Array.isArray(page?.nodes) || typeof page.pageInfo?.hasNextPage !== "boolean") return { items: [], complete: false };
  const entries = page.nodes.map(parse);
  const items = entries.filter(entry => entry !== undefined);
  if (entries.length !== items.length) return { items, complete: false };
  if (!page.pageInfo.hasNextPage) return { items, complete: true };
  const cursor = page.pageInfo.endCursor;
  return typeof cursor === "string" && cursor.length && !cursors.has(cursor)
    ? { items, complete: false, cursor }
    : { items, complete: false };
}

async function batches(request, entries, field, failOnError = false) {
  const output = [];
  for (let offset = 0; offset < entries.length; offset += batchSize) {
    const chunk = entries.slice(offset, offset + batchSize);
    const query = `query { ${chunk.map((entry, index) => `i${index}: ${field(entry)}`).join("\n")} }`;
    const response = await request(["api", "graphql", "-f", `query=${query}`]);
    chunk.forEach((_, index) => {
      const alias = `i${index}`;
      const failed = failOnError && response?.errors?.some(error => !error.path || error.path[0] === alias);
      output.push(failed ? undefined : response?.data?.[alias]);
    });
  }
  return output;
}

function recordedSections(body) {
  const headings = /^## (Handoff|Result|Owner)[ \t]*$([\s\S]*?)(?=^#{1,2} |$(?![\s\S]))/gm;
  const sections = Object.fromEntries([...body.matchAll(headings)].map(([, title, content]) => [title, content.trim()]));
  const references = [sections.Handoff, sections.Result].filter(Boolean)
    .flatMap(text => text.match(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/[1-9]\d*/g) ?? []);
  const owner = sections.Owner ?? body.match(/^\*\*Owner\*\*[ \t]*\r?\n([^\r\n]+)/m)?.[1]?.trim();
  return { result: sections.Result, references, kind: /^Read-only(?:\s|$)/i.test(owner ?? "") ? "read-only" : undefined };
}

function deliveryRecords(url, body) {
  let delivery;
  let resultUnconfirmed = false;
  let handoff;
  let handoffUnconfirmed = false;
  try {
    delivery = issueRecord({ url, body }, "Result");
  } catch {
    resultUnconfirmed = true;
  }
  try {
    handoff = issueRecord({ url, body }, "Handoff");
  } catch {
    handoffUnconfirmed = true;
  }
  if (["owner", "reader"].includes(handoff?.type) && typeof handoff.owner === "string" && handoff.owner) {
    return { delivery, resultUnconfirmed, assignment: {
      owner: handoff.owner, kind: handoff.type === "owner" ? "code" : "read-only", base: handoff.base,
    } };
  }
  return { delivery, resultUnconfirmed,
    handoffUnconfirmed: handoffUnconfirmed || retainedHandoff({ body }) };
}

function referencesTicket(pr, ticket) {
  const [, owner, repository] = pr.url.match(pullUrl);
  if (isProjectBranch(pr.baseRefName)) {
    const [, ticketOwner, ticketRepo, issueNumber] = ticket.match(issueUrl);
    const ticketNumber = Number(issueNumber);
    const branchNumber = branchTicket(pr.headRefName);
    if (branchNumber !== null && branchNumber !== ticketNumber) return false;
    const slug = `${ticketOwner}/${ticketRepo}`;
    const prSlug = `${owner}/${repository}`.toLowerCase();
    return projectTicketLink(ticketReferences(pr.body), ticketNumber, reference => (reference ?? prSlug) === slug) === "linked";
  }
  return [...pr.body.matchAll(/^(?:Refs|Closes)[ \t]+([\w.-]+\/[\w.-]+)?#([1-9]\d*)[ \t]*\r?$/gim)]
    .some(([, target, number]) => `https://github.com/${target ?? `${owner}/${repository}`}/issues/${number}`.toLowerCase() === ticket);
}

async function historicalDelivery(request, issue, ticket, linkedPulls) {
  if (!issue.result || issue.state !== "CLOSED" || issue.delivery || issue.resultUnconfirmed) return issue.delivery;
  const publications = [...new Set(issue.result.match(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/[1-9]\d*#issuecomment-[1-9]\d*/g) ?? [])];
  const confirmed = [];
  for (const publication of publications) {
    const [url, number] = publication.split("#issuecomment-");
    const pr = linkedPulls.get(url);
    if (pr?.state !== "MERGED" || !oid(pr.head) || !oid(pr.mergeCommit) || !issue.result.includes(pr.mergeCommit)) continue;
    const targets = [...issue.result.matchAll(/\bmerged into `?([^ `\n]+)`? at\b/gi)];
    if (!targets.some(([, target]) => target === pr.base)) continue;
    const [, owner, repository, pullNumber] = url.match(pullUrl);
    const root = `repos/${owner}/${repository}`;
    const note = await request(["api", `${root}/issues/comments/${number}`]);
    if (note?.html_url !== publication || note.issue_url !== `https://api.github.com/${root}/issues/${pullNumber}`
        || !["OWNER", "MEMBER", "COLLABORATOR"].includes(note.author_association)) continue;
    const [heading, ...body] = (note.body ?? "").trim().split(/\r?\n/);
    const verdict = heading.match(/^#{2,3} Independent verification (?:—|–|-|·|:) (PASS(?:\+NOTES)?)[ \t]*$/i)?.[1]?.toUpperCase();
    const identity = body.join("\n").trim().split(/\n\s*\n/)[0];
    const ticketLinks = identity.match(/https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/[1-9]\d*/g) ?? [];
    if (!verdict || !/^Native (?:assignment|verifier) `[\w/.-]+`/i.test(identity)
        || !ticketLinks.some(link => link.toLowerCase() === ticket)
        || !body.some(line => /^[-*] (?:Clean pushed head|Exact head|Head)\b/i.test(line) && line.includes(pr.head))) continue;
    confirmed.push({ type: "landing", ticket, pr: pr.url, target: pr.base, head: pr.head, mergeCommit: pr.mergeCommit,
      publication, verdict });
  }
  return confirmed.length === 1 ? confirmed[0] : undefined;
}

function deliverySelection({ repository, base, branch, cursor }) {
  const [owner, name] = repository.split("/");
  const ref = name => JSON.stringify(`refs/heads/${name}`);
  const after = cursor === undefined ? "" : `, after: ${JSON.stringify(cursor)}`;
  return `repository(owner: ${JSON.stringify(owner)}, name: ${JSON.stringify(name)}) {
    trunk: ref(qualifiedName: ${ref(base)}) { target { oid } }
    branch: ref(qualifiedName: ${ref(branch)}) { target { oid } }
    pullRequests(first: ${pageSize}${after}, headRefName: ${JSON.stringify(branch)}, states: [OPEN, MERGED]) {
      nodes { ${prFields} headRefName headRepository { nameWithOwner } }
      ${pageInfo}
    }
  }`;
}

function deliveryRef(response) {
  const sha = response?.target?.oid;
  if (/^[a-f0-9]{40}$/i.test(sha)) return { status: "current", sha };
  return { status: response === null ? "absent" : "unknown" };
}

async function deliveryFacts(request, jobs) {
  const records = Object.fromEntries(jobs.map(job => [job.id, { pulls: { items: [], complete: false } }]));
  let pending = jobs.map(job => ({ ...job, cursors: new Set() }));
  while (pending.length) {
    const pages = await batches(request, pending, deliverySelection, true);
    pending = pending.flatMap((job, index) => {
      const page = pages[index];
      const record = records[job.id];
      if (job.cursor === undefined) {
        record.trunk = { ...deliveryRef(page?.trunk), base: job.base };
        record.branch = deliveryRef(page?.branch);
      }
      const result = readPage(page?.pullRequests, node => {
        const pr = parsePull(node);
        if (!pr || !node.headRefName) return;
        if (node.headRepository?.nameWithOwner?.toLowerCase() !== job.repository.toLowerCase()) {
          if (!node.headRepository && node.state === "OPEN") return;
          return null;
        }
        return { ...pr, headBranch: node.headRefName, headSha: pr.head };
      }, job.cursors);
      record.pulls.items.push(...result.items.filter(Boolean));
      record.pulls.complete = result.complete;
      if (result.cursor === undefined) return [];
      job.cursors.add(result.cursor);
      return [{ ...job, cursor: result.cursor }];
    });
  }
  return records;
}

async function readiness(request, url) {
  const threads = cursor => `reviewThreads(first: ${pageSize}${cursor ? `, after: ${JSON.stringify(cursor)}` : ""}) {
    nodes { id isResolved } ${pageInfo}
  }`;
  const [repo] = await batches(request, [url], url => repositoryField(pullUrl, url, "pullRequest",
    `url state isDraft mergeable mergeStateStatus reviewDecision headRefOid baseRefName baseRef { target { oid } }
      commits(last: 1) { nodes { commit { oid statusCheckRollup { state } } } }
      ${threads()}`), true);
  const pr = repo?.pullRequest;
  if (pr?.url !== url) return;
  const unresolved = [];
  const cursors = new Set();
  const parse = node => typeof node?.isResolved === "boolean" && typeof node.id === "string"
    ? (node.isResolved ? null : node.id) : undefined;
  let page = readPage(pr.reviewThreads, parse, cursors);
  while (true) {
    unresolved.push(...page.items.filter(Boolean));
    if (!page.cursor) break;
    cursors.add(page.cursor);
    const [next] = await batches(request, [url], url => repositoryField(pullUrl, url, "pullRequest",
      `headRefOid ${threads(page.cursor)}`), true);
    if (next?.pullRequest?.headRefOid !== pr.headRefOid) return;
    page = readPage(next.pullRequest.reviewThreads, parse, cursors);
  }
  const commit = pr.commits?.nodes?.[0]?.commit;
  return {
    pr: pr.url, head: pr.headRefOid, base: pr.baseRefName, targetTip: pr.baseRef?.target?.oid,
    state: pr.state, draft: pr.isDraft, mergeable: pr.mergeable, mergeState: pr.mergeStateStatus,
    review: pr.reviewDecision, checks: commit?.oid === pr.headRefOid
      ? (commit.statusCheckRollup === null ? null : commit.statusCheckRollup?.state) : undefined,
    threads: { unresolved, complete: page.complete },
  };
}

export function readinessBlocker(gate, url, target, head) {
  if (!gate || gate.pr !== url || gate.head !== head || gate.state !== "OPEN" || gate.base !== target
      || !oid(gate.targetTip) || gate.draft !== false) {
    return { code: "draft-or-unconfirmed-PR", reason: "could not confirm the open PR at the prepared target and head" };
  }
  if (!gate.threads?.complete) return { code: "unresolved-review", reason: "could not confirm all review discussions" };
  if (gate.threads.unresolved.length) return { code: "unresolved-review", reason: "unresolved review discussions" };
  if (gate.review === "CHANGES_REQUESTED") return { code: "unresolved-review", reason: "changes requested" };
  if (gate.review === "REVIEW_REQUIRED") return { code: "required-review", reason: "required approval is missing" };
  if (gate.review !== null && gate.review !== "APPROVED") return { code: "unresolved-review", reason: "approval status unknown" };
  if (gate.checks === undefined) return { code: "checks-unconfirmed", reason: "checks could not be confirmed for the prepared head" };
  if (gate.checks !== null && !["SUCCESS", "NEUTRAL", "SKIPPED"].includes(gate.checks)) {
    const status = gate.checks.toLowerCase();
    return { code: "checks-" + status, reason: "checks are " + status };
  }
  if (gate.mergeable !== "MERGEABLE" || !["CLEAN", "HAS_HOOKS"].includes(gate.mergeState)) {
    return { code: "merge-protection", reason: "GitHub merge protection or mergeability is unresolved" };
  }
}

export function githubReader(request = gh) {
  return {
    deliveryFacts: jobs => deliveryFacts(request, jobs),
    readiness: url => readiness(request, url),

    async issues(urls) {
      const fields = Object.keys(connections);
      const first = await batches(request, urls, url => repositoryField(issueUrl, url, "issue",
        `url state stateReason body ${fields.map(field => connectionField(field)).join(" ")}`));
      const issues = {};
      let pending = [];
      first.forEach((repo, index) => {
        const node = repo?.issue;
        const url = urls[index];
        if (node?.url?.toLowerCase() !== url || !["OPEN", "CLOSED"].includes(node.state)) return;
        const body = node.body ?? "";
        const record = recordedSections(body);
        issues[url] = { ...deliveryRecords(url, body), state: node.state, kind: record.kind,
          readOnlyCompleted: node.state === "CLOSED" && node.stateReason === "COMPLETED" && record.kind === "read-only" && Boolean(record.result),
          result: node.stateReason === "NOT_PLANNED" ? undefined : record.result, refs: record.references };
        pending.push(...fields.map(field => ({ url, field, page: node[field], cursors: new Set() })));
      });
      while (pending.length) {
        const next = [];
        for (const { url, field, page, cursors } of pending) {
          const issue = issues[url];
          const list = readPage(page, connections[field].parse, cursors);
          const previous = issue[field]?.items ?? [];
          issue[field] = { items: [...previous, ...list.items], complete: list.complete };
          if (list.cursor) {
            cursors.add(list.cursor);
            next.push({ url, field, cursors, cursor: list.cursor });
          }
        }
        const pages = await batches(request, next, ({ url, field, cursor }) =>
          repositoryField(issueUrl, url, "issue", connectionField(field, cursor)));
        pending = next.map((entry, index) => ({ ...entry, page: pages[index]?.issue?.[entry.field] }));
      }
      const missing = [...new Set(Object.values(issues).flatMap(issue => issue.refs
        .filter(url => (issue.state === "CLOSED" && issue.result && !issue.delivery)
          || !issue.closedByPullRequestsReferences.items.some(pr => pr.url === url))))];
      const referenced = await batches(request, missing, url => repositoryField(pullUrl, url, "pullRequest", `${prFields} body headRefName`));
      const pullsByUrl = new Map(missing.map((url, index) => [url, referenced[index]?.pullRequest]));
      return Object.fromEntries(await Promise.all(Object.entries(issues).map(async ([url, issue]) => {
        const closedBy = issue.closedByPullRequestsReferences;
        const pulls = new Map(closedBy.items.map(pr => [pr.url, pr]));
        let complete = closedBy.complete;
        const linkedPulls = new Map();
        for (const reference of issue.refs) {
          const node = pullsByUrl.get(reference);
          if (!node && pulls.has(reference)) continue;
          const pr = parsePull(node);
          if (pr?.url !== reference || typeof node.body !== "string") complete = false;
          else if (referencesTicket(node, url)) {
            pulls.set(reference, pr);
            linkedPulls.set(reference, pr);
          }
        }
        return [url, {
          state: issue.state,
          delivery: await historicalDelivery(request, issue, url, linkedPulls),
          ...(issue.resultUnconfirmed && { resultUnconfirmed: true }),
          ...(issue.assignment && { assignment: issue.assignment }),
          ...(issue.handoffUnconfirmed && { handoffUnconfirmed: true }),
          kind: issue.kind,
          readOnlyCompleted: issue.readOnlyCompleted,
          result: Boolean(issue.result),
          labels: issue.labels.complete ? issue.labels.items : undefined,
          blockers: issue.blockedBy,
          pulls: { items: [...pulls.values()], complete },
        }];
      })));
    },

    async mergeOnBase(pr) {
      const match = pr.url.match(pullUrl);
      if (!match || !/^[a-f0-9]{40}$/i.test(pr.mergeCommit)) return;
      const [, owner, repo] = match;
      const ref = encodeURIComponent(pr.base);
      const comparison = await request(["api", "--method", "GET",
        `repos/${owner}/${repo}/compare/${pr.mergeCommit}...${ref}?per_page=1`]);
      if (comparison?.base_commit?.sha !== pr.mergeCommit) return;
      if (["identical", "ahead"].includes(comparison.status)) {
        return comparison.merge_base_commit?.sha === pr.mergeCommit ? true : undefined;
      }
      if (["diverged", "behind"].includes(comparison.status)) return false;
    },
  };
}
