import { describe, expect, it } from "bun:test";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  ChecksUnavailable,
  WatcherQueryError,
  buildReviewThreads,
  mapRollupNode,
  orderStack,
  parseFastCheck,
  parsePullRequest,
  parseReviewThreadPage,
  resolveChecks,
  resolveContext,
  resolveReviewThreads,
} from "./github.ts";
import {
  fakeReader,
  failedCheck,
  passingCheck,
  pendingCheck,
} from "./fakes.test-helper.ts";
import { renderPretty } from "./render.ts";
import { parsePrNumber } from "./types.ts";
import type * as T from "./types.ts";
import { readSnapshot, runSimple } from "./policy.ts";

const context = {
  owner: "owner",
  repo: "repo",
  number: parsePrNumber(42),
};

const emptyChecks = { kind: "checks", checks: [] } satisfies T.ChecksFastPath;
const noChecksOptions = {
  interval: 1,
  timeout: 1000,
  maxQueryErrors: 5,
  allowDraft: false,
} satisfies T.PollingOptions;

const BASE_OBSERVED_MS = Date.parse("2026-07-26T00:05:00.000Z");

function noChecksRun(reader: T.GitHubReader, options = noChecksOptions) {
  let now = 0;
  const events: T.ProgressVerdict[] = [];
  const sleeps: number[] = [];
  const dependencies = {
    reader,
    emit: (event: T.ProgressVerdict) => events.push(event),
    clock: {
      now: () => now,
      observedAt: () => new Date(BASE_OBSERVED_MS + now * 1000).toISOString(),
      async sleep(seconds: number) {
        sleeps.push(seconds);
        now += seconds;
      },
    },
  };
  return {
    events,
    sleeps,
    simple(
      contexts: T.NonEmpty<T.PrContext> = [context],
      mode: T.WatchMode = "single",
      statusOnly = false
    ) {
      return runSimple({ dependencies, contexts, mode, statusOnly, options });
    },
  };
}

describe("empty-checks handling", () => {
  const freshCommittedAt = new Date(BASE_OBSERVED_MS - 5_000).toISOString();
  const staleCommittedAt = new Date(BASE_OBSERVED_MS - 30_000).toISOString();

  for (const mergeStateStatus of ["CLEAN", "BEHIND", "BLOCKED"] as const) {
    it(`returns STATUS immediately with zero sleep in --status-only for ${mergeStateStatus}`, async () => {
      const reader = fakeReader({
        fastPath: emptyChecks,
        facts: { mergeStateStatus },
        activePrWorkflows: true,
        commitRollups: [
          { oid: "head", state: null, committedAt: freshCommittedAt },
        ],
      });
      const run = noChecksRun(reader);
      const verdict = await run.simple([context], "single", true);
      expect(verdict).toMatchObject({
        kind: "STATUS",
        exitCode: 0,
        rows: [
          {
            kind: "open",
            ci: {
              kind: "ci-clean",
              source: "no-checks",
              all: [],
              failed: [],
              pending: [],
              github: { kind: "allowed", mergeStateStatus },
            },
          },
        ],
      });
      expect(run.sleeps).toEqual([]);
      expect(run.events).toEqual([]);
      expect(renderPretty(verdict)).toContain("| No checks |");
    });
  }

  for (const state of ["FAILURE", "ERROR"] as const) {
    it(`reports ci-github-rejected in --status-only for BLOCKED + ${state} with zero sleep`, async () => {
      const reader = fakeReader({
        fastPath: emptyChecks,
        facts: { mergeStateStatus: "BLOCKED" },
        commitRollups: [
          { oid: "head", state, committedAt: freshCommittedAt },
        ],
      });
      const run = noChecksRun(reader);
      const verdict = await run.simple([context], "single", true);
      expect(verdict).toMatchObject({
        kind: "STATUS",
        exitCode: 0,
        rows: [
          {
            kind: "open",
            ci: {
              kind: "ci-github-rejected",
              source: "no-checks",
              github: {
                kind: "refused",
                mergeStateStatus: "BLOCKED",
                headRollupState: state,
              },
            },
          },
        ],
      });
      expect(run.sleeps).toEqual([]);
      expect(run.events).toEqual([]);
    });

    it(`emits BLOCKER failing-checks (exit 4) in drive mode for BLOCKED + ${state}`, async () => {
      const reader = fakeReader({
        fastPath: emptyChecks,
        facts: { mergeStateStatus: "BLOCKED" },
        commitRollups: [
          { oid: "head", state, committedAt: freshCommittedAt },
        ],
      });
      const run = noChecksRun(reader);
      const verdict = await run.simple();
      expect(verdict).toMatchObject({
        kind: "BLOCKER",
        exitCode: 4,
        blocker: {
          kind: "failing-checks",
          ci: {
            kind: "ci-github-rejected",
            source: "no-checks",
            github: { kind: "refused", headRollupState: state },
          },
        },
      });
      expect(run.sleeps).toEqual([]);
      expect(run.events).toEqual([]);
    });
  }

  for (const mergeStateStatus of ["CLEAN", "BEHIND"] as const) {
    it(`accepts ${mergeStateStatus} immediately with zero sleep when repo has no active workflows`, async () => {
      const reader = fakeReader({
        fastPath: emptyChecks,
        facts: { mergeStateStatus },
        activePrWorkflows: false,
        commitRollups: [
          { oid: "head", state: null, committedAt: freshCommittedAt },
        ],
      });
      const run = noChecksRun(reader);
      const verdict = await run.simple();
      expect(verdict).toMatchObject({
        kind: "READY",
        exitCode: 0,
        scope: {
          pr: {
            proof: {
              ci: {
                kind: "ci-clean",
                source: "no-checks",
                github: { kind: "allowed", mergeStateStatus },
              },
            },
          },
        },
      });
      expect(run.sleeps).toEqual([]);
      expect(run.events).toEqual([]);
    });

    it(`accepts ${mergeStateStatus} immediately with zero sleep when commit is >= 30s old`, async () => {
      const reader = fakeReader({
        fastPath: emptyChecks,
        facts: { mergeStateStatus },
        activePrWorkflows: true,
        commitRollups: [
          { oid: "head", state: null, committedAt: staleCommittedAt },
        ],
      });
      const run = noChecksRun(reader);
      const verdict = await run.simple();
      expect(verdict).toMatchObject({
        kind: "READY",
        exitCode: 0,
        scope: {
          pr: {
            proof: {
              ci: {
                kind: "ci-clean",
                source: "no-checks",
                github: { kind: "allowed", mergeStateStatus },
              },
            },
          },
        },
      });
      expect(run.sleeps).toEqual([]);
      expect(run.events).toEqual([]);
    });
  }

  it("waits once for 15s when active workflows exist and commit is < 30s old, then accepts READY", async () => {
    const reader = fakeReader({
      fastPath: emptyChecks,
      facts: { mergeStateStatus: "BEHIND" },
      activePrWorkflows: true,
      commitRollups: [
        { oid: "head", state: null, committedAt: freshCommittedAt },
      ],
    });
    const run = noChecksRun(reader, { ...noChecksOptions, maxQueryErrors: 1 });
    const verdict = await run.simple();
    expect(verdict).toMatchObject({
      kind: "READY",
      exitCode: 0,
      scope: {
        pr: {
          proof: {
            ci: {
              kind: "ci-clean",
              source: "no-checks",
              github: { kind: "allowed", mergeStateStatus: "BEHIND" },
            },
          },
        },
      },
    });
    expect(run.sleeps).toEqual([15]);
    expect(run.events).toEqual([]);
    expect(reader.calls.filter((call) => call === "pullRequest")).toHaveLength(2);
    expect(
      reader.calls.filter((call) => call === "hasActivePrWorkflows")
    ).toHaveLength(1);
  });

  it("caps the 15s grace wait at the configured --timeout deadline", async () => {
    const reader = fakeReader({
      fastPath: emptyChecks,
      activePrWorkflows: true,
      commitRollups: [
        { oid: "head", state: null, committedAt: freshCommittedAt },
      ],
    });
    const run = noChecksRun(reader, { ...noChecksOptions, timeout: 5 });
    const verdict = await run.simple();
    expect(verdict).toMatchObject({ kind: "READY", exitCode: 0 });
    expect(run.sleeps).toEqual([5]);
  });

  it("waits on checks that appear during the 15s grace window", async () => {
    const reader = fakeReader({
      fastPath: emptyChecks,
      activePrWorkflows: true,
      commitRollups: [
        { oid: "head", state: null, committedAt: freshCommittedAt },
      ],
      observe: (_context, read) =>
        read === 1
          ? {}
          : { fastPath: { kind: "checks", checks: [pendingCheck()] } },
    });
    const run = noChecksRun(reader, { ...noChecksOptions, timeout: 16 });
    expect(await run.simple()).toMatchObject({
      kind: "TIMEOUT",
      reason: { kind: "pending-checks" },
    });
    expect(run.sleeps).toEqual([15, 1]);
    expect(run.events.map((event) => event.kind)).toEqual([
      "WAITING",
      "WAITING",
    ]);
  });

  it("caches hasActivePrWorkflows once per repository across a stack", async () => {
    const contexts: T.NonEmpty<T.PrContext> = [
      context,
      { ...context, number: parsePrNumber(43) },
      { owner: "other", repo: "repo", number: parsePrNumber(44) },
    ];
    const reader = fakeReader({
      fastPath: emptyChecks,
      activePrWorkflows: true,
      commitRollups: [
        { oid: "head", state: null, committedAt: freshCommittedAt },
      ],
    });
    const run = noChecksRun(reader);
    expect(await run.simple(contexts, "stack")).toMatchObject({
      kind: "READY",
      exitCode: 0,
    });
    expect(run.sleeps).toEqual([15]);
    expect(
      reader.calls.filter((call) => call === "hasActivePrWorkflows")
    ).toHaveLength(2);
  });

  it("returns ci-clean directly from one-shot readSnapshot without throwing", async () => {
    const reader = fakeReader({
      fastPath: emptyChecks,
      facts: { mergeStateStatus: "BEHIND" },
    });
    const snapshot = await readSnapshot({
      reader,
      context,
      pendingHistory: "include",
      allowDraft: false,
    });
    expect(snapshot).toMatchObject({
      kind: "open",
      ci: {
        kind: "ci-clean",
        source: "no-checks",
        github: { kind: "allowed", mergeStateStatus: "BEHIND" },
      },
    });
  });

  it("keeps resolveChecks errors unavailable at policy level despite explicit null head evidence", async () => {
    const reader = fakeReader({
      fastPath: {
        kind: "unusable",
        exitCode: 1,
        stderr: "authentication failed",
      },
      rollupPages: [{ checks: [], endCursor: null }],
      commitRollups: [{ oid: "head", state: null, committedAt: null }],
    });
    const run = noChecksRun(reader, { ...noChecksOptions, maxQueryErrors: 2 });
    expect(await run.simple()).toMatchObject({
      kind: "BLOCKER",
      blocker: {
        kind: "status-query",
        failures: 2,
        failure: {
          kind: "checks-unavailable",
          detail: expect.stringContaining("fast path exit=1"),
        },
      },
    });
    expect(run.events.map((event) => event.kind)).toEqual(["RETRY"]);
    expect(reader.calls.filter((call) => call === "pullRequest")).toHaveLength(2);
  });
});

describe("GhGitHubReader workflow and commit metadata", () => {
  function runGhScript(ghBody: string, program: string) {
    const directory = mkdtempSync(join(tmpdir(), "watch-pr-gh-"));
    try {
      writeFileSync(join(directory, "gh"), `#!${process.execPath}\n${ghBody}`, {
        mode: 0o755,
      });
      const child = spawnSync(process.execPath, ["-e", program], {
        encoding: "utf8",
        timeout: 4000,
        env: { ...process.env, PATH: directory + ":" + process.env.PATH },
      });
      expect(child.error).toBeUndefined();
      expect(child.status).toBe(0);
      return JSON.parse(child.stdout);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  }

  it("parses committedDate into CommitRollup.committedAt", () => {
    const response = {
      data: {
        repository: {
          pullRequest: {
            commits: {
              nodes: [
                {
                  commit: {
                    oid: "abc",
                    committedDate: "2026-07-26T00:00:00Z",
                    statusCheckRollup: null,
                  },
                },
              ],
            },
          },
        },
      },
    };
    const result = runGhScript(
      `process.stdout.write(${JSON.stringify(JSON.stringify(response))});`,
      `import { GhGitHubReader } from ${JSON.stringify(import.meta.dir + "/github.ts")};
       console.log(JSON.stringify(await new GhGitHubReader().commitRollups(${JSON.stringify(context)})));`
    );
    expect(result).toEqual([
      { oid: "abc", state: null, committedAt: "2026-07-26T00:00:00Z" },
    ]);
  });

  it("detects active workflows, fails open on error, and caches per repository", () => {
    const countFile = join(tmpdir(), `watch-pr-wf-${Date.now()}.txt`);
    try {
      const active = runGhScript(
        `const fs = require("node:fs");
         const countFile = ${JSON.stringify(countFile)};
         const n = fs.existsSync(countFile) ? Number(fs.readFileSync(countFile, "utf8")) + 1 : 1;
         fs.writeFileSync(countFile, String(n));
         if (process.argv[3] === "repos/owner/repo/actions/workflows") {
           process.stdout.write(JSON.stringify({ workflows: [{ state: "disabled_manually" }, { state: "active" }] }));
           process.exit(0);
         }
         if (process.argv[3] === "repos/owner/inactive/actions/workflows") {
           process.stdout.write(JSON.stringify({ workflows: [{ state: "disabled_manually" }] }));
           process.exit(0);
         }
         process.exit(1);`,
        `import { GhGitHubReader } from ${JSON.stringify(import.meta.dir + "/github.ts")};
         const r = new GhGitHubReader();
         const a1 = await r.hasActivePrWorkflows({ owner: "owner", repo: "repo" });
         const a2 = await r.hasActivePrWorkflows({ owner: "owner", repo: "repo" });
         const inactive = await r.hasActivePrWorkflows({ owner: "owner", repo: "inactive" });
         const failed = await r.hasActivePrWorkflows({ owner: "owner", repo: "errored" });
         console.log(JSON.stringify({ a1, a2, inactive, failed }));`
      );
      expect(active).toEqual({
        a1: true,
        a2: true,
        inactive: false,
        failed: false,
      });
      expect(Number(readFileSync(countFile, "utf8"))).toBe(3);
    } finally {
      rmSync(countFile, { force: true });
    }
  });
});

function noChecksAdapter(args: {
  code: number;
  stdout: string;
  stderr: string;
  nodes?: readonly unknown[];
  operation?: "page";
}) {
  const directory = mkdtempSync(join(tmpdir(), "watch-pr-empty-"));
  try {
    const response = {
      data: { repository: { pullRequest: { commits: { nodes: [{
        commit: { statusCheckRollup: { contexts: {
          nodes: args.nodes ?? [],
          pageInfo: { hasNextPage: false, endCursor: null },
        } } },
      }] } } } },
    };
    writeFileSync(join(directory, "gh"), `#!${process.execPath}
if (process.argv[2] === "pr" && process.argv[3] === "checks") {
  process.stdout.write(${JSON.stringify(args.stdout)});
  process.stderr.write(${JSON.stringify(args.stderr)});
  process.exit(${args.code});
}
if (process.argv[2] !== "api") process.exit(2);
process.stdout.write(${JSON.stringify(JSON.stringify(response))});
`, { mode: 0o755 });
    const program = `import { GhGitHubReader, resolveChecks } from ${JSON.stringify(import.meta.dir + "/github.ts")};
      const reader = new GhGitHubReader();
      const context = ${JSON.stringify(context)};
      try {
        if (${args.operation === "page"}) {
          console.log(JSON.stringify({ ok: true, page: await reader.checkRollupPage(context, null) }));
          process.exit(0);
        }
        const fast = await reader.checksFastPath(context);
        console.log(JSON.stringify({ ok: true, fast, read: await resolveChecks(reader, context) }));
      } catch (error) {
        console.log(JSON.stringify({ ok: false, name: error.name, failure: error.failure }));
      }`;
    const child = spawnSync(process.execPath, ["-e", program], {
      encoding: "utf8", timeout: 4000,
      env: { ...process.env, PATH: directory + ":" + process.env.PATH },
    });
    expect(child.error).toBeUndefined();
    expect(child.status).toBe(0);
    return JSON.parse(child.stdout);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
}

describe("no-checks transport evidence", () => {
  const diagnostic = "no checks reported on the 'fix/1533-pr-links-real-body' branch\n";
  it("normalizes the captured gh exit-1 diagnostic and explicit JSON emptiness", () => {
    for (const stdout of ["", " \n", "[]"])
      expect(noChecksAdapter({ code: 1, stdout, stderr: diagnostic })).toMatchObject({
        ok: true, fast: { kind: "checks", checks: [] },
        read: { source: "empty", checks: [] },
      });
  });

  it("rejects arbitrary failures rather than treating an empty rollup as proof", () => {
    for (const args of [
      { code: 1, stdout: "", stderr: "authentication failed" },
      { code: 1, stdout: "", stderr: "" },
      { code: 8, stdout: "", stderr: diagnostic },
      { code: 0, stdout: "", stderr: diagnostic },
      { code: 1, stdout: "not JSON", stderr: diagnostic },
      { code: 1, stdout: "", stderr: diagnostic + "authentication failed\n" },
    ])
      expect(noChecksAdapter(args)).toMatchObject({
        ok: false, failure: { kind: "checks-unavailable" },
      });
  });

  it("still uses nonempty GraphQL fallback after explicit emptiness or CLI errors", () => {
    for (const stderr of [diagnostic, "authentication failed"])
      expect(noChecksAdapter({
        code: 1, stdout: "", stderr,
        nodes: [{ __typename: "StatusContext", context: "ci", state: "PENDING" }],
      })).toMatchObject({
        ok: true, read: { source: "graphql-rollup", checks: [{ kind: "pending" }] },
      });
  });

  it("rejects unknown raw rollup nodes instead of claiming empty checks", () => {
    expect(noChecksAdapter({
      code: 1, stdout: "[]", stderr: "",
      nodes: [{ __typename: "FutureNode" }],
      operation: "page",
    })).toMatchObject({ ok: false });
    expect(mapRollupNode({ __typename: "FutureNode" })).toBeNull();
  });
});

describe("checks fallback chain", () => {
  it("uses a non-empty fast-path result without a rollup query", async () => {
    const reader = fakeReader({
      fastPath: { kind: "checks", checks: [passingCheck("fast")] },
    });
    const read = await resolveChecks(reader, context);
    expect(read.source).toBe("gh-pr-checks");
    expect(read.checks.map((check) => check.name)).toEqual(["fast"]);
    expect(reader.calls).toEqual(["checksFastPath"]);
  });

  it("paginates GraphQL when the fast path is unusable", async () => {
    const reader = fakeReader({
      fastPath: { kind: "unusable", exitCode: 8, stderr: "" },
      rollupPages: [
        { checks: [passingCheck("first")], endCursor: "next" },
        { checks: [failedCheck("second")], endCursor: null },
      ],
    });
    const read = await resolveChecks(reader, context);
    expect(read.source).toBe("graphql-rollup");
    expect(read.checks.map((check) => check.name)).toEqual(["first", "second"]);
    expect(reader.calls).toEqual([
      "checksFastPath",
      "checkRollupPage:null",
      "checkRollupPage:next",
    ]);
  });

  it("falls back when valid fast-path JSON represented an empty list", async () => {
    const reader = fakeReader({
      fastPath: { kind: "checks", checks: [] },
      rollupPages: [{ checks: [pendingCheck("fallback")], endCursor: null }],
    });
    expect((await resolveChecks(reader, context)).checks.map((check) => check.name))
      .toEqual(["fallback"]);
    expect(reader.calls).toEqual(["checksFastPath", "checkRollupPage:null"]);
  });

  it("fails closed when both paths are empty", async () => {
    const reader = fakeReader({
      fastPath: {
        kind: "unusable",
        exitCode: 8,
        stderr: "credential cannot read checks",
      },
    });
    await expect(resolveChecks(reader, context)).rejects.toBeInstanceOf(
      ChecksUnavailable
    );
    expect(reader.calls).toEqual(["checksFastPath", "checkRollupPage:null"]);
  });
});

describe("rollup node mapping", () => {
  it("maps terminal and non-terminal CheckRun states fail closed", () => {
    const cases = [
      ["IN_PROGRESS", null, "pending", "PENDING"],
      ["COMPLETED", "SUCCESS", "passed", "SUCCESS"],
      ["COMPLETED", "NEUTRAL", "skipped", "NEUTRAL"],
      ["COMPLETED", "SKIPPED", "skipped", "SKIPPED"],
      ["COMPLETED", "ACTION_REQUIRED", "failed", "ACTION_REQUIRED"],
      ["COMPLETED", "TIMED_OUT", "failed", "FAILURE"],
      ["COMPLETED", "FUTURE_VALUE", "failed", "FAILURE"],
    ] as const;
    for (const [status, conclusion, kind, reportedState] of cases) {
      expect(
        mapRollupNode({
          __typename: "CheckRun",
          name: "ci",
          status,
          conclusion,
        })
      ).toMatchObject({ kind, reportedState });
    }
  });

  it("classifies ACTION_REQUIRED fast-path checks as failed", () => {
    expect(
      parseFastCheck({ name: "ci", state: "ACTION_REQUIRED", bucket: "fail" })
    ).toMatchObject({ kind: "failed", reportedState: "ACTION_REQUIRED" });
  });

  it("maps StatusContext states and drops unknown typenames", () => {
    expect(
      mapRollupNode({
        __typename: "StatusContext",
        context: "ci",
        state: "EXPECTED",
      })
    ).toMatchObject({ kind: "pending", reportedState: "PENDING" });
    expect(
      mapRollupNode({
        __typename: "StatusContext",
        context: "ci",
        state: "FUTURE_VALUE",
      })
    ).toMatchObject({ kind: "failed", reportedState: "FUTURE_VALUE" });
    expect(mapRollupNode({ __typename: "FutureNode" })).toBeNull();
  });
});

describe("closed enum parsing", () => {
  const rawPullRequest = {
    mergeable: "MERGEABLE",
    mergeStateStatus: "CLEAN",
    reviewDecision: "APPROVED",
    headRefOid: "head",
    headRefName: "feature",
    baseRefName: "main",
    state: "OPEN",
    mergedAt: null,
    isDraft: false,
  };

  it("accepts mergeStateStatus CONFLICTING", () => {
    expect(
      parsePullRequest(
        { ...rawPullRequest, mergeStateStatus: "CONFLICTING" },
        context
      ).mergeStateStatus
    ).toBe("CONFLICTING");
  });

  it("reads gh's empty reviewDecision as no decision rather than a parse failure", () => {
    expect(
      parsePullRequest({ ...rawPullRequest, reviewDecision: "" }, context)
        .reviewDecision
    ).toBeNull();
  });

  it("still rejects an unknown reviewDecision", () => {
    expect(() =>
      parsePullRequest({ ...rawPullRequest, reviewDecision: "MAYBE" }, context)
    ).toThrow(WatcherQueryError);
  });

  it("rejects unknown enum values as retryable errors carrying the raw value", () => {
    try {
      parsePullRequest(
        { ...rawPullRequest, mergeStateStatus: "FUTURE_STATE" },
        context
      );
      throw new Error("expected parser to throw");
    } catch (error) {
      expect(error).toBeInstanceOf(WatcherQueryError);
      if (!(error instanceof WatcherQueryError)) throw error;
      expect(error.failure).toMatchObject({
        kind: "missing-key",
        retryable: true,
        rawValue: '"FUTURE_STATE"',
      });
    }
  });
});

it("keeps only unresolved review threads", () => {
  const response = {
    data: {
      repository: {
        pullRequest: {
          reviewThreads: {
            pageInfo: { hasNextPage: false, endCursor: null },
            nodes: [
              {
                id: "one",
                isResolved: false,
                comments: {
                  nodes: [
                    {
                      body: "please fix",
                      createdAt: "now",
                      path: "a.ts",
                      line: 1,
                      author: { login: "reviewer" },
                    },
                  ],
                },
              },
              {
                id: "resolved",
                isResolved: true,
                comments: {
                  nodes: [
                    {
                      body: "already fixed",
                      createdAt: "now",
                      path: null,
                      line: null,
                      author: { login: "reviewer" },
                    },
                  ],
                },
              },
            ],
          },
        },
      },
    },
  };
  const threads = buildReviewThreads(parseReviewThreadPage(response).threads);
  expect(threads.map((thread) => thread.id)).toEqual(["one"]);
});

describe("review thread pagination", () => {
  const thread = (id: string, resolved = false) => ({
    id,
    firstComment: {
      authorLogin: "someone",
      body: "please fix",
      path: "a.ts",
      line: 1,
      createdAt: "now",
    },
    resolved,
  });

  it("keeps walking pages until the cursor is exhausted", async () => {
    const reader = fakeReader({
      threadPages: [
        { threads: [thread("one")], endCursor: "next" },
        { threads: [thread("two")], endCursor: "last" },
        { threads: [thread("three")], endCursor: null },
      ],
    });
    const threads = await resolveReviewThreads(reader, context);
    expect(threads.map((item) => item.id)).toEqual(["one", "two", "three"]);
    expect(reader.calls).toEqual([
      "reviewThreadPage:null",
      "reviewThreadPage:next",
      "reviewThreadPage:last",
    ]);
  });

  it("sees an unresolved thread that sits past the first page", async () => {
    const reader = fakeReader({
      threadPages: [
        { threads: [thread("early", true)], endCursor: "next" },
        { threads: [thread("late")], endCursor: null },
      ],
    });
    const threads = await resolveReviewThreads(reader, context);
    expect(threads.map((item) => item.id)).toEqual(["late"]);
  });

  it("stops after a single page when the cursor is exhausted", async () => {
    const reader = fakeReader({
      threadPages: [{ threads: [thread("only")], endCursor: null }],
    });
    expect((await resolveReviewThreads(reader, context)).length).toBe(1);
    expect(reader.calls).toEqual(["reviewThreadPage:null"]);
  });

  it("drops resolved threads from later pages too", async () => {
    const reader = fakeReader({
      threadPages: [
        { threads: [thread("one")], endCursor: "next" },
        { threads: [thread("two", true)], endCursor: null },
      ],
    });
    expect(
      (await resolveReviewThreads(reader, context)).map((item) => item.id)
    ).toEqual(["one"]);
  });

  it("rejects a page that omits pageInfo instead of assuming one page", async () => {
    const response = {
      data: {
        repository: {
          pullRequest: { reviewThreads: { nodes: [] } },
        },
      },
    };
    expect(() => parseReviewThreadPage(response)).toThrow(WatcherQueryError);
  });
});

describe("context and stack discovery", () => {
  it("returns a fully explicit context without any reader call", async () => {
    const reader = fakeReader();
    expect(
      await resolveContext({
        reader,
        owner: "explicit",
        repo: "repo",
        pr: context.number,
      })
    ).toEqual({ owner: "explicit", repo: "repo", number: context.number });
    expect(reader.calls).toEqual([]);
  });

  it("uses the local origin before currentPr for an explicit number", async () => {
    const reader = fakeReader({ origin: { owner: "local", repo: "checkout" } });
    expect(
      await resolveContext({
        reader,
        owner: null,
        repo: null,
        pr: context.number,
      })
    ).toEqual({ owner: "local", repo: "checkout", number: context.number });
    expect(reader.calls).toEqual(["originRepo"]);
  });

  it("orders the connected stack bottom-to-top", () => {
    const ordered = orderStack(context, [
      {
        number: parsePrNumber(41),
        headRefName: "base-feature",
        isCrossRepository: false,
        baseRefName: "main",
      },
      {
        number: context.number,
        headRefName: "feature",
        isCrossRepository: false,
        baseRefName: "base-feature",
      },
      {
        number: parsePrNumber(43),
        headRefName: "upstack",
        isCrossRepository: false,
        baseRefName: "feature",
      },
    ]);
    expect(ordered.map((item) => Number(item.number))).toEqual([41, 42, 43]);
  });
  it("does not use a fork's same-named head as a stack parent", () => {
    const ordered = orderStack(context, [
      { number: parsePrNumber(41), headRefName: "base-feature", baseRefName: "main", isCrossRepository: true },
      { number: context.number, headRefName: "feature", baseRefName: "base-feature", isCrossRepository: false },
    ]);
    expect(ordered.map((item) => Number(item.number))).toEqual([42]);
  });

  it("does not attach upstream branch children to a fork head", () => {
    const ordered = orderStack(context, [
      { number: context.number, headRefName: "feature", baseRefName: "main", isCrossRepository: true },
      { number: parsePrNumber(43), headRefName: "upstack", baseRefName: "feature", isCrossRepository: false },
    ]);
    expect(ordered.map((item) => Number(item.number))).toEqual([42]);
  });

  it("terminates when an unrelated fork opens main against main", () => {
    // Bound the subprocess so this regression reports a failure instead of hanging the suite.
    const program = `import { orderStack } from ${JSON.stringify(import.meta.dir + "/github.ts")};
      console.log(JSON.stringify(orderStack(${JSON.stringify(context)}, [
        { number: 41, headRefName: "main", baseRefName: "main", isCrossRepository: true },
        { number: 42, headRefName: "feature", baseRefName: "main", isCrossRepository: false }
      ])));`;
    const child = spawnSync(process.execPath, ["-e", program], { encoding: "utf8", timeout: 2000 });
    expect(child.error).toBeUndefined();
    expect(child.status).toBe(0);
    expect(JSON.parse(child.stdout).map((item: { number: number }) => item.number)).toEqual([42]);
  });

  it("requests and parses fork identity from gh before stack discovery", () => {
    const directory = mkdtempSync(join(tmpdir(), "watch-pr-fork-"));
    try {
      writeFileSync(join(directory, "gh"), `#!/bin/sh
case "$*" in
  *number,headRefName,baseRefName,isCrossRepository*) ;;
  *) exit 2 ;;
esac
printf '%s\\n' '[{"number":42,"headRefName":"feature","baseRefName":"main","isCrossRepository":true}]'
`, { mode: 0o755 });
      const program = `import { GhGitHubReader } from ${JSON.stringify(import.meta.dir + "/github.ts")};
        console.log(JSON.stringify(await new GhGitHubReader().openPullRequests({ owner: "owner", repo: "repo" })));`;
      const child = spawnSync(process.execPath, ["-e", program], {
        encoding: "utf8", timeout: 2000,
        env: { ...process.env, PATH: directory + ":" + process.env.PATH },
      });
      expect(child.error).toBeUndefined();
      expect(child.status).toBe(0);
      expect(JSON.parse(child.stdout)).toEqual([
        { number: 42, headRefName: "feature", baseRefName: "main", isCrossRepository: true },
      ]);
    } finally {
      rmSync(directory, { recursive: true, force: true });
    }
  });

});
