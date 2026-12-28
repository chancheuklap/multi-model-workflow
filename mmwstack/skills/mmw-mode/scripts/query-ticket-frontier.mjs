#!/usr/bin/env node
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { githubReader } from "./ticket-frontier-github.mjs";
import { queryFrontier } from "./ticket-frontier.mjs";

const help = `Usage: node query-ticket-frontier.mjs [--github] [--previous FILE] [--save FILE] < request.json
Query authorized tickets from normalized request facts. --github fills missing facts with read-only GitHub queries.
--previous and --save read and write an optional disposable snapshot. Standard output contains only the report.
See the Autopilot-full ticket frontier reference for the request contract and event examples.`;

try {
  const { values } = parseArgs({ options: {
    github: { type: "boolean" },
    previous: { type: "string" },
    save: { type: "string" },
    help: { type: "boolean" },
  } });
  if (values.help) {
    console.log(help);
  } else {
    const request = JSON.parse(readFileSync(0, "utf8"));
    if (values.previous) request.previous = JSON.parse(readFileSync(values.previous, "utf8"));
    const { report, snapshot } = await queryFrontier(request, values.github ? githubReader() : undefined);
    if (values.save) writeFileSync(values.save, JSON.stringify(snapshot), { mode: 0o600 });
    console.log(JSON.stringify(report));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
