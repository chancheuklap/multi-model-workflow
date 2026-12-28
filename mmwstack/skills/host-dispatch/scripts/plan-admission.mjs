#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { planAdmission } from "./admission.mjs";

try {
  if (process.argv.at(-1) === "--help") {
    console.log("Usage: node plan-admission.mjs < request.json\nReturn one next action from the current host observations. See host-dispatch's admission reference for the request contract.");
  } else {
    console.log(JSON.stringify(planAdmission(JSON.parse(readFileSync(0, "utf8")))));
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
