#!/usr/bin/env node
import { readFileSync } from "node:fs";

function headingsIn(body) {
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
    const anchor = heading[2].toLowerCase().replace(/[^\p{L}\p{N}_\s-]/gu, "").replace(/ /g, "-");
    headings.push({ anchor, depth: heading[1].length, offset: line.index });
  }
  return headings;
}

function select(issue, expectedUpdate, links) {
  if (!links.length || !expectedUpdate || issue.updatedAt !== expectedUpdate) return issue.body;
  const headings = headingsIn(issue.body);
  const sections = new Set();
  for (const link of links) {
    const [origin, anchor, extra] = link.split("#");
    if (origin !== issue.url || !anchor || extra !== undefined) return issue.body;
    const matches = headings.filter(heading => heading.anchor === anchor);
    if (matches.length !== 1) return issue.body;
    const start = matches[0];
    const end = headings.find(heading => heading.offset > start.offset && heading.depth <= start.depth);
    sections.add(issue.body.slice(start.offset, end?.offset).trimEnd());
  }
  const selected = [...sections].join("\n\n");
  return Buffer.byteLength(selected) < Buffer.byteLength(issue.body) ? selected : issue.body;
}

try {
  const issue = JSON.parse(readFileSync(0, "utf8"));
  if (typeof issue.body !== "string" || !issue.url || !issue.updatedAt) {
    throw new Error("Expected the current parent issue's url, updatedAt, and body.");
  }
  console.log(`Source: ${issue.url} (${issue.updatedAt})\n\n${select(issue, process.argv[2], process.argv.slice(3))}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
