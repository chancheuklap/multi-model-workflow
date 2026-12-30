#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export function headingsIn(body) {
  const headings = [];
  let fence;
  const withoutComments = body.replace(/<!--[^]*?(?:-->|$)/g, comment =>
    comment.replace(/[^\r\n]/g, " "));
  for (const line of withoutComments.matchAll(/^.*$/gm)) {
    const fenceLine = line[0].match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (fenceLine && fenceLine[1].startsWith(fence) && !fenceLine[2].trim()) fence = undefined;
      continue;
    }
    if (fenceLine) {
      fence = fenceLine[1];
      continue;
    }
    const heading = line[0].match(/^ {0,3}(#{1,6})[ \t]+(.+?)(?:[ \t]+#+)?[ \t]*$/);
    if (!heading) continue;
    const title = heading[2];
    const anchor = title.toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu, "").replace(/ /g, "-");
    headings.push({ title, anchor, depth: heading[1].length, offset: line.index });
  }
  return headings;
}

function sectionEnd(headings, start) {
  return headings.find(heading => heading.offset > start.offset && heading.depth <= start.depth)?.offset;
}

export function requirementsBody(body) {
  const headings = headingsIn(body);
  for (const heading of headings.filter(heading => heading.depth === 2 && ["Handoff", "Result"].includes(heading.title)).reverse()) {
    const end = sectionEnd(headings, heading);
    body = body.slice(0, heading.offset) + (end === undefined ? "" : body.slice(end));
  }
  return body.trimEnd();
}

export function commandLiterals(requirements) {
  const visible = requirementsBody(requirements).replace(/<!--[^]*?(?:-->|$)/g, " ");
  const literals = [];
  let fence;
  for (const line of visible.split(/\r?\n/)) {
    const delimiter = line.match(/^ {0,3}(`{3,}|~{3,})(.*)$/);
    if (fence) {
      if (delimiter?.[1].startsWith(fence) && !delimiter[2].trim()) fence = undefined;
      else literals.push(line.trim());
    } else if (delimiter) {
      fence = delimiter[1];
    } else {
      for (const [, literal] of line.matchAll(/(?<!`)`([^`]+)`(?!`)/g)) literals.push(literal.trim());
    }
  }
  return [...new Set(literals.filter(literal => literal.length && literal.length <= 300 && !/[\u0000-\u001f\u007f]/.test(literal)))];
}

function fingerprint(body) {
  return createHash("sha256").update(requirementsBody(body)).digest("hex");
}

function resolveSections(url, body, links) {
  const headings = headingsIn(body);
  const sections = [];
  for (const link of links) {
    const [origin, anchor, extra] = link.split("#");
    if (origin !== url || !anchor || extra !== undefined) return { error: "Expected section links on the original issue." };
    const matches = headings.filter(heading => heading.anchor === anchor);
    if (!matches.length) return { error: `No requirements heading has the anchor "${anchor}".` };
    if (matches.length > 1) return { error: `Multiple requirements headings have the anchor "${anchor}".` };
    const start = matches[0];
    sections.push({ title: start.title, link, text: body.slice(start.offset, sectionEnd(headings, start)).trimEnd() });
  }
  return { sections, text: [...new Set(sections.map(section => section.text))].join("\n\n") };
}

function select(issue, expected, links) {
  const contentMatch = /^[a-f0-9]{64}$/.test(expected) && fingerprint(issue.body) === expected;
  const full = reason => ({ text: issue.body, selection: "full", reason });
  if (!links.length) return full("no-section-links");
  if (!contentMatch && issue.updatedAt !== expected) return full(expected ? "parent-changed" : "unconfirmed-selection");
  const body = contentMatch ? requirementsBody(issue.body) : issue.body;
  const { text, error } = resolveSections(issue.url, body, links);
  if (text === undefined) return full(error ?? "missing-section");
  if (Buffer.byteLength(text) >= Buffer.byteLength(issue.body)) return full("full-parent-is-shorter");
  return { text, selection: "sections", links };
}

function source(issue, body = issue.body) {
  return `Source: ${issue.url} (${issue.updatedAt})\n\n${body}`;
}

const issueUrl = /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/[1-9]\d*$/;

function readIssue(url, fields) {
  if (!issueUrl.test(url)) throw new Error("Expected an original GitHub issue URL.");
  const raw = execFileSync("gh", ["issue", "view", url, "--json", fields], {
    encoding: "utf8", timeout: 20_000, maxBuffer: 4 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"],
  });
  const issue = JSON.parse(raw);
  if (issue.url?.toLowerCase() !== url.toLowerCase() || typeof issue.body !== "string" || !issue.updatedAt) {
    throw new Error(`Original issue was not confirmed: ${url}`);
  }
  return issue;
}

function markdownLink(title, url) {
  const label = title.trim().replace(/[\r\n]+/g, " ").replace(/[\\[\]()`~*_<>!&]/g, "\\$&");
  return `[${label}](${url})`;
}

function prepareParent(url, anchors) {
  const useFullParent = "Use the full parent issue instead.";
  if (!url || !anchors.length || anchors.some(anchor => !/^[\p{L}\p{N}_-]+$/u.test(anchor))) {
    throw new Error(`Supply an original GitHub issue URL and one or more heading anchors without #. ${useFullParent}`);
  }
  if (new Set(anchors).size !== anchors.length) {
    throw new Error(`Supply distinct heading anchors. ${useFullParent}`);
  }
  const parent = readIssue(url, "url,updatedAt,body,title");
  if (typeof parent.title !== "string" || !parent.title.trim()) {
    throw new Error(`Parent issue title was not confirmed. ${useFullParent}`);
  }
  const body = requirementsBody(parent.body);
  const links = anchors.map(anchor => `${parent.url}#${anchor}`);
  const { sections, text, error } = resolveSections(parent.url, body, links);
  if (error) throw new Error(`${error} ${useFullParent}`);
  if (Buffer.byteLength(text) >= Buffer.byteLength(body)) {
    throw new Error(`Selected sections are no shorter than the parent requirements. ${useFullParent}`);
  }
  const markdown = [
    "## Parent", "", markdownLink(parent.title, parent.url), "",
    ...sections.map(section => `- ${markdownLink(section.title, section.link)}`), "",
    `Requirements fingerprint: \`${fingerprint(parent.body)}\``,
  ].join("\n");
  return { markdown, preview: `Selected parent originals. Check coverage before pasting the Parent section.\n\n${source(parent, text)}` };
}

export function readOriginals(url) {
  const ticket = readIssue(url, "url,updatedAt,body,parent");
  const headings = headingsIn(ticket.body);
  const parentSections = headings.filter(heading => heading.depth === 2 && heading.title === "Parent");
  const parentText = parentSections.map(heading => ticket.body.slice(heading.offset, sectionEnd(headings, heading))).join("\n");
  const links = [...parentText.matchAll(/\]\((https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/issues\/[1-9]\d*(?:#[^\s)]+)?)\)/g)]
    .map(([, link]) => link);
  const parentUrls = new Set(links.map(link => link.split("#")[0].toLowerCase()));
  if (ticket.parent?.url) parentUrls.add(ticket.parent.url.toLowerCase());
  if (parentUrls.size > 1) throw new Error("Reconcile the ticket's Parent section with its native parent before proceeding: " + [...parentUrls].join(", "));
  const [parentUrl] = parentUrls;
  if (!parentUrl) {
    if (parentSections.length && !/^## Parent\s+(?:None|Standalone)[.\s]*$/i.test(parentText.trim())) {
      throw new Error("Parent section has no confirmed original issue URL.");
    }
    const revision = fingerprint(ticket.body);
    return { text: source(ticket, requirementsBody(ticket.body)), revision,
      origin: { ticket: ticket.url, revision, selection: "standalone" } };
  }
  const parent = readIssue(parentUrl, "url,updatedAt,body");
  const fingerprints = [...parentText.matchAll(/^Requirements fingerprint: `([a-f0-9]{64})`[ \t]*\r?$/gm)];
  const expected = fingerprints.length === 1 && parentSections.length === 1 ? fingerprints[0][1] : undefined;
  const sections = links.filter(link => link.includes("#")).map(link => `${parent.url}#${link.split("#")[1]}`);
  const { text, ...selection } = select(parent, expected, sections);
  const revision = fingerprint(`${fingerprint(ticket.body)}\n${parent.url}\n${fingerprint(parent.body)}`);
  return {
    text: [source(ticket, requirementsBody(ticket.body)), source(parent, requirementsBody(text))].join("\n\n"),
    revision, origin: { ticket: ticket.url, parent: parent.url, revision, ...selection },
  };
}

if (import.meta.main) try {
  const [command, ...args] = process.argv.slice(2);
  if (command === "--help") {
    console.log("Usage: select-spec.mjs --prepare-parent <parent-url> <section-anchor> ... | --requirements <ticket-url> | --fingerprint < parent.json | [fingerprint|updatedAt] [<section-url> ...] < parent.json");
  } else if (command === "--prepare-parent") {
    const [url, ...anchors] = args;
    const { markdown, preview } = prepareParent(url, anchors);
    console.log(markdown);
    console.error(preview);
  } else if (command === "--requirements" && args.length === 1) {
    console.log(readOriginals(args[0]).text);
  } else {
    const issue = JSON.parse(readFileSync(0, "utf8"));
    if (typeof issue.body !== "string" || !issue.url || !issue.updatedAt) {
      throw new Error("Expected the current parent issue's url, updatedAt, and body.");
    }
    if (command === "--fingerprint") console.log(fingerprint(issue.body));
    else console.log(source(issue, select(issue, command, args).text));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
