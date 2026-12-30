#!/usr/bin/env bash
# Human-in-the-loop reproduction loop.
# Agent: make a working copy, replace the example steps and output fields,
# check it with bash -n, and run the editable flow with safe inputs in a
# disposable environment before using it to reproduce the issue.
# The agent runs the working copy when it can reach the target environment.
# Otherwise, give the person who can reach it the checked working copy and
# ask them to return the captured observations. The user only performs
# actions that require a person. Do not ask them to run this template.
#
# Usage:
#   bash reproduce-issue.sh
#
# Two helpers:
#   step "<instruction>"          → show instruction, wait for Enter
#   capture VAR "<question>"      → show question, read response into VAR
#
# At the end, captured values are printed as KEY=VALUE for the agent to parse.
#
# Terminal input may be visible and the values are recorded in the output.
# Keep credentials, personal data and other sensitive values out of prompts,
# captured responses and records. Use `step` for a person to sign in directly
# on the application's login screen. Only capture safe observations.

set -euo pipefail

if [[ ${0##*/} == hitl-loop.template.sh ]]; then
  printf '%s\n' 'Prepare and check a working copy before running this template.' >&2
  exit 64
fi

step() {
  printf '\n>>> %s\n' "$1"
  read -r -p "    [Enter when done] " _
}

capture() {
  local var="$1" question="$2" answer
  printf '\n>>> %s\n' "$question"
  read -r -p "    > " answer
  printf -v "$var" '%s' "$answer"
}

# --- edit below ---------------------------------------------------------

step "Open the app at http://localhost:3000 and sign in."

capture ERRORED "Click the 'Export' button. Did it throw an error? (y/n)"

capture ERROR_KIND "Which safe outcome did you see? (timeout / other error / none)"

# --- edit above ---------------------------------------------------------

printf '\n--- Captured ---\n'
printf 'ERRORED=%s\n' "$ERRORED"
printf 'ERROR_KIND=%s\n' "$ERROR_KIND"
