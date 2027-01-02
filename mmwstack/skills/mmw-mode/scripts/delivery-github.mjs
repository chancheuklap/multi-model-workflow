import { execFileSync } from "node:child_process";
import { issueUrl, pullUrl } from "./ticket-frontier.mjs";
import { isProjectBranch, projectTicketLink, ticketReferences } from "./pr-ticket-reference.mjs";

export const oid = value => typeof value === "string" && /^[a-f0-9]{40}$/.test(value);

export function run(command, args, options = {}) {
  return execFileSync(command, args, {
    encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], timeout: 20_000, maxBuffer: 8 * 1024 * 1024, ...options,
  }).trimEnd();
}

export const gh = (...args) => run("gh", args);
const api = (...args) => JSON.parse(gh("api", ...args));

export function ref(url, pattern) {
  const match = url?.match(pattern);
  if (!match) throw new Error(pattern === issueUrl ? "Expected a GitHub issue URL." : "Expected a GitHub PR URL.");
  const [, owner, name, number] = match;
  const repository = `${owner}/${name}`;
  return { url, repository, name, number, root: `repos/${repository}` };
}

export function readIssue(url) {
  const scope = ref(url, issueUrl);
  const issue = api(`${scope.root}/issues/${scope.number}`);
  if (issue.html_url?.toLowerCase() !== url.toLowerCase() || typeof issue.body !== "string"
      || !["open", "closed"].includes(issue.state) || issue.pull_request) {
    throw new Error(`Could not confirm issue ${url}.`);
  }
  return { ...issue, ...scope };
}

export function readPR(url) {
  const scope = ref(url, pullUrl);
  const endpoint = `${scope.root}/pulls/${scope.number}`;
  const pr = api(endpoint);
  if (pr.html_url?.toLowerCase() !== url.toLowerCase() || !oid(pr.head?.sha) || !pr.base?.ref) {
    throw new Error(`Could not confirm PR ${url}.`);
  }
  return { ...pr, ...scope, endpoint };
}

export function linked(pr, ticket) {
  const scope = ref(ticket, issueUrl);
  const references = ticketReferences(pr.body ?? "");
  if (scope.repository.toLowerCase() !== pr.repository.toLowerCase()) return false;
  const sameRepo = slug => !slug || slug === scope.repository.toLowerCase();
  if (isProjectBranch(pr.base.ref)) return projectTicketLink(references, Number(scope.number), sameRepo) === "linked";
  return references.some(item => item.number === Number(scope.number) && sameRepo(item.slug) && (item.partial || item.closing));
}

const marker = value => `<!-- mmw-delivery ${Buffer.from(JSON.stringify(value)).toString("base64url")} -->`;

function records(body) {
  return [...(body ?? "").matchAll(/^<!-- mmw-delivery ([\w-]+) -->$/gm)].map(match => {
    const value = JSON.parse(Buffer.from(match[1], "base64url").toString("utf8"));
    if (typeof value?.type !== "string") throw new Error("Invalid delivery record.");
    return value;
  });
}

const section = name => new RegExp(`^## ${name}[ \\t]*\\r?$\\n([\\s\\S]*?)(?=^#{1,2} |$(?![\\s\\S]))`, "gm");

export function retainedHandoff(issue) {
  return [...issue.body.matchAll(section("Handoff"))].some(match => match[1].trim());
}

export function issueRecord(issue, title) {
  const matches = [...issue.body.matchAll(section(title))];
  if (matches.length > 1) throw new Error(`Resolve duplicate ${title} sections on ${issue.url}.`);
  const values = records(matches[0]?.[1]);
  if (values.length > 1) throw new Error(`Resolve conflicting delivery records on ${issue.url}.`);
  return values[0];
}

export const transientLabels = new Set(["ready-for-agent", "ready-for-human", "needs-triage", "execution-paused"]);

export function saveIssueRecord(issue, title, value, line = "", close = false) {
  const current = readIssue(issue.url);
  const saved = issueRecord(current, title);
  const labels = close ? current.labels.map(label => label.name) : [];
  const retainedLabels = labels.filter(name => !transientLabels.has(name));
  const closureConfirmed = actual => {
    if (!close) return true;
    if (actual.state !== "closed" || !Array.isArray(actual.labels)) return false;
    const names = new Set(actual.labels.map(label => label.name));
    return [...names].every(name => !transientLabels.has(name)) && retainedLabels.every(name => names.has(name));
  };
  if (JSON.stringify(saved) === JSON.stringify(value) && closureConfirmed(current)) return current;
  if (JSON.stringify(saved) !== JSON.stringify(issueRecord(issue, title))) {
    throw new Error(`Issue ${title} changed. Read the current assignment before retrying.`);
  }
  const [match] = current.body.matchAll(section(title));
  const retained = match?.[1].replace(/^<!-- mmw-delivery [\w-]+ -->\r?$/gm, "").trim();
  const next = [`## ${title}`, "", ...new Set([retained, line].filter(Boolean)), marker(value), "", ""].join("\n");
  const body = match ? current.body.slice(0, match.index) + next + current.body.slice(match.index + match[0].length)
    : `${current.body.trimEnd()}\n\n${next}`;
  const labelFields = [];
  if (labels.length !== retainedLabels.length) {
    for (const name of retainedLabels) labelFields.push("-f", `labels[]=${name}`);
    if (!retainedLabels.length) labelFields.push("-F", "labels[]");
  }
  try {
    const receipt = api(`${issue.root}/issues/${issue.number}`, "--method", "PATCH", "-f", `body=${body}`,
      ...(close ? ["-f", "state=closed", "-f", "state_reason=completed", ...labelFields] : []));
    if (receipt.html_url !== current.html_url || receipt.body !== body || !closureConfirmed(receipt)) {
      throw new Error("Issue update receipt did not confirm the saved record.");
    }
    return { ...current, body, state: receipt.state, labels: receipt.labels };
  } catch (error) {
    const actual = readIssue(issue.url);
    if (JSON.stringify(issueRecord(actual, title)) === JSON.stringify(value) && closureConfirmed(actual)) return actual;
    throw error;
  }
}

export function comments(pr) {
  const pages = api("--paginate", "--slurp", `${pr.root}/issues/${pr.number}/comments?per_page=100`);
  if (!Array.isArray(pages) || pages.some(page => !Array.isArray(page))) throw new Error("Could not confirm complete PR comments.");
  return pages.flatMap(page => page.flatMap(comment => records(comment.body)
    .map(record => ({ ...record, link: comment.html_url, comment: comment.body }))));
}

export function note(pr, record, body, existing = comments(pr)) {
  const match = rows => rows.find(note => note.type === record.type && note.key === record.key);
  const saved = match(existing);
  if (saved) {
    if (Object.entries(record).some(([field, value]) => saved[field] !== value)) throw new Error(`Conflicting ${record.type} record.`);
    return saved.link;
  }
  try {
    const text = `${body}\n\n${marker(record)}`;
    const comment = api(`${pr.root}/issues/${pr.number}/comments`, "--method", "POST", "-f", `body=${text}`);
    if (comment.body !== text || !comment.html_url?.startsWith(`${pr.url}#issuecomment-`)) throw new Error("PR comment receipt did not confirm the saved record.");
    return comment.html_url;
  } catch (error) {
    const actual = match(comments(pr));
    if (!actual || Object.entries(record).some(([field, value]) => actual[field] !== value)) throw error;
    return actual.link;
  }
}

export function issuePRs(issue, branch, base) {
  const items = JSON.parse(gh("pr", "list", "--repo", issue.repository, "--state", "open", "--head", branch,
    "--limit", "100", "--json", "url,headRefName,baseRefName,headRepository,isCrossRepository"));
  if (!Array.isArray(items) || items.length >= 100) throw new Error("Could not confirm all PRs on this branch.");
  const candidates = items.filter(pr => pr.headRefName === branch && pr.isCrossRepository === false);
  if (candidates.length > 1 || candidates.some(pr => pr.baseRefName !== base)) {
    throw new Error("Resolve conflicting open delivery PRs first.");
  }
  return candidates[0]?.url;
}

export function directDependents(issue, scopeURL) {
  const scope = ref(scopeURL, issueUrl);
  const pages = api("--paginate", "--slurp", `${issue.root}/issues/${issue.number}/dependencies/blocking?per_page=100`);
  if (!Array.isArray(pages) || pages.some(page => !Array.isArray(page))) throw new Error("Could not confirm the dependent issue listing.");
  const candidates = [];
  for (const row of pages.flat()) {
    if (row.state !== "open" || !issueUrl.test(row.html_url)) continue;
    const candidate = ref(row.html_url, issueUrl);
    if (candidate.repository.toLowerCase() !== issue.repository.toLowerCase()) continue;
    const original = JSON.parse(gh("issue", "view", candidate.url, "--json", "url,parent"));
    if (original.url === candidate.url && original.parent?.url?.toLowerCase() === scope.url.toLowerCase()) {
      candidates.push(candidate.url);
    }
  }
  return candidates;
}
