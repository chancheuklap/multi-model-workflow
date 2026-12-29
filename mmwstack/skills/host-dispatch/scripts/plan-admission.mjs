#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { planAdmission } from "./admission.mjs";
import { admissionRequestHelp, validateAdmissionRequest } from "./admission-request.mjs";

try {
  if (process.argv.at(-1) === "--help") {
    console.log("Usage: node plan-admission.mjs < request.json\nReturn one next action from the current host observations.\n");
    console.log(admissionRequestHelp());
  } else {
    const request = validateAdmissionRequest(JSON.parse(readFileSync(0, "utf8")));
    console.log(JSON.stringify(planAdmission(request)));
  }
} catch (error) {
  console.error(error.message);
  console.error("Run node plan-admission.mjs --help for the request contract.");
  process.exitCode = 1;
}
