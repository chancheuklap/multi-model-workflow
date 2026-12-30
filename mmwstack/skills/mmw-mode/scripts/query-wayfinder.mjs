#!/usr/bin/env node
import { parseArgs } from "node:util";
import { gh, readIssue, ref } from "./delivery-github.mjs";
import { issueUrl } from "./ticket-frontier.mjs";

const pause = "execution-paused";
const decisionTypes = new Set(["wayfinder:research", "wayfinder:prototype", "wayfinder:grilling", "wayfinder:task"]);
const otherIssueTypes = new Set(["mmw:problem", "mmw:spec", "mmw:ticket", "mmw:map"]);
const help = `Usage: node query-wayfinder.mjs ISSUE [--ticket DECISION_TICKET] [--repo OWNER/REPO]
ISSUE can be a Wayfinder map or a decision ticket. Supply a github.com issue URL or issue number.
Numbers use the current GitHub repository or --repo. A --ticket number uses the map's repository.
With a map alone, select the first available decision ticket in map order. With a named decision ticket,
check that ticket against its map and direct blockers. This command never claims or edits an issue.
Standard output contains one JSON report with status available, unavailable, no-candidate, map-paused,
or map-closed. Failed reads and invalid scope exit nonzero with a diagnostic on standard error.`;

function read(label, request) {
  try {
    return request();
  } catch (error) {
    const detail = error.stderr?.trim() || error.message;
    throw new Error(`Could not read ${label}. ${detail}`);
  }
}

const isIssue = row => typeof row?.html_url === "string" && issueUrl.test(row.html_url) && !row.pull_request
  && (row.state === "open" || row.state === "closed");
const names = issue => issue.labels.map(label => label.name);
const link = issue => ({ url: issue.html_url, title: issue.title });

function checkIssue(row) {
  if (!isIssue(row) || typeof row.title !== "string"
      || !Array.isArray(row.labels) || !row.labels.every(label => typeof label?.name === "string")
      || !Array.isArray(row.assignees) || !row.assignees.every(assignee => typeof assignee?.login === "string")) {
    throw new Error("GitHub returned incomplete issue state.");
  }
  return row;
}

function readDecisionIssue(url) {
  return read(url, () => checkIssue(readIssue(url)));
}

function readParent(ticket) {
  const { root, number } = ref(ticket.html_url, issueUrl);
  return read(`the parent of ${ticket.html_url}`, () => checkIssue(JSON.parse(gh("api", "--method", "GET", `${root}/issues/${number}/parent`))));
}

function readPages(issue, resource, check) {
  const { root, number } = ref(issue.html_url, issueUrl);
  return read(`${resource} for ${issue.html_url}`, () => {
    const pages = JSON.parse(gh("api", "--paginate", "--slurp", "--method", "GET", `${root}/issues/${number}/${resource}?per_page=100`));
    if (!Array.isArray(pages) || !pages.length || pages.some(page => !Array.isArray(page))) {
      throw new Error("GitHub returned incomplete issue pages.");
    }
    return pages.flat().map(check);
  });
}

function decisionTicket(issue) {
  const types = names(issue).filter(label => decisionTypes.has(label));
  return { ...link(issue), type: types.length === 1 ? types[0].slice("wayfinder:".length) : "grilling" };
}

function unavailable(issue) {
  if (issue.state === "closed") return { reason: "ticket-closed" };
  if (names(issue).includes(pause)) return { reason: "ticket-paused" };
  if (issue.assignees.length) return { reason: "claimed", assignees: issue.assignees.map(assignee => assignee.login) };
  const openBlockerCount = issue.issue_dependencies_summary?.blocked_by;
  if (openBlockerCount === 0) return;
  const blockers = readPages(issue, "dependencies/blocked_by", row => {
    if (!isIssue(row)) throw new Error("GitHub returned incomplete blocker state.");
    return row;
  }).filter(row => row.state === "open").map(row => row.html_url);
  if (blockers.length) return { reason: "blocked", blockers };
  if (openBlockerCount > 0) {
    throw new Error(`Could not confirm open blockers for ${issue.html_url}. The issue summary and the blocker listing disagree.`);
  }
}

function choose(map) {
  const waiting = [];
  for (const issue of readPages(map, "sub_issues", checkIssue)) {
    const labels = names(issue);
    if (issue.state === "closed" || labels.some(label => otherIssueTypes.has(label))
        || !labels.some(label => decisionTypes.has(label))) continue;
    const ticket = decisionTicket(issue);
    const obstacle = unavailable(issue);
    if (!obstacle) return { status: "available", map: link(map), ticket };
    waiting.push({ ticket, ...obstacle });
  }
  return { status: "no-candidate", map: link(map), unavailable: waiting };
}

function query(source, requested) {
  const primary = readDecisionIssue(source);
  const primaryIsMap = names(primary).includes("mmw:map");
  if (!primaryIsMap && requested) throw new Error("Provide the map as ISSUE when using --ticket.");
  const map = primaryIsMap ? primary : readParent(primary);
  if (!names(map).includes("mmw:map")) throw new Error(`Expected a Wayfinder map with label mmw:map at ${map.html_url}.`);
  if (names(map).includes(pause)) return { status: "map-paused", map: link(map) };
  if (map.state === "closed") return { status: "map-closed", map: link(map) };
  if (primaryIsMap && !requested) return choose(map);
  const issue = requested ? readDecisionIssue(requested) : primary;
  if (names(issue).some(label => otherIssueTypes.has(label))) throw new Error(`${issue.html_url} is not a Wayfinder decision ticket.`);
  if (requested && readParent(issue).html_url.toLowerCase() !== map.html_url.toLowerCase()) {
    throw new Error(`${issue.html_url} does not belong to Wayfinder map ${map.html_url}.`);
  }
  const ticket = decisionTicket(issue);
  const obstacle = unavailable(issue);
  return obstacle ? { status: "unavailable", map: link(map), ticket, ...obstacle }
    : { status: "available", map: link(map), ticket };
}

function issueReference(value, repository) {
  if (issueUrl.test(value)) return value;
  if (!/^#?[1-9]\d*$/.test(value)) throw new Error("Provide a github.com issue URL or a positive issue number. See --help.");
  const slug = repository ?? read("the current repository (supply --repo OWNER/REPO or an issue URL)",
    () => gh("repo", "view", "--json", "nameWithOwner", "--jq", ".nameWithOwner"));
  if (!/^[\w.-]+\/[\w.-]+$/.test(slug)) throw new Error("Provide --repo OWNER/REPO for numeric issue references.");
  return `https://github.com/${slug}/issues/${value.replace(/^#/, "")}`;
}

try {
  const { values, positionals } = parseArgs({ allowPositionals: true, options: {
    help: { type: "boolean" },
    ticket: { type: "string" },
    repo: { type: "string" },
  } });
  if (values.help) {
    console.log(help);
  } else {
    if (positionals.length !== 1) throw new Error(help);
    const source = issueReference(positionals[0], values.repo);
    const ticket = values.ticket === undefined ? undefined : issueReference(values.ticket, ref(source, issueUrl).repository);
    console.log(JSON.stringify(query(source, ticket)));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
