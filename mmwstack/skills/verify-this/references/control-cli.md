# Control CLI

Use a repeatable local harness to exercise an interactive CLI instead of poking at it manually. First reuse the repo's own test/demo harness if it exists; otherwise assemble a temporary harness from standard local tools.

## What It Is Used For

- Reproducing CLI/TUI bugs with deterministic input.
- Verifying keyboard flows, prompts, interrupts, resize behavior, and terminal layout.
- Capturing before/after transcripts for bug fixes.
- Profiling startup time, slow operations, hangs, or memory growth.
- Recording a short terminal demo when output is easier to show than explain.

## Harness Loop

1. Identify the command under test and the smallest reproducible workspace.
2. Discover existing local harnesses: package scripts, e2e tests, demo recorders, expect scripts, or PTY helpers.
3. If no harness exists, launch the CLI in an isolated terminal session with deterministic env vars.
4. Capture the current screen before interacting.
5. Send one action at a time: text, Enter, arrows, Escape, Ctrl-C, resize.
6. Wait for a concrete screen pattern or prompt before the next action. Bound the wait and keep the observed output on a timeout.
7. Save the transcript and any profile artifacts.
8. Kill the session cleanly.

## Harness Options

- Repo-native harness: prefer checked-in scripts because they know the app's startup, env, and prompts.
- `tmux`: managed sessions, `capture-pane`, `send-keys`, attach/detach.
- PTY probe: use a short Python, Node, or Expect script when tmux is unavailable.
- Runtime inspector: use Node or Bun inspector for CPU profiles, heap snapshots, and live evaluation.
- Terminal recorder: use repo-local demo tools or asciinema-compatible tools when the user asks for a demo.

## Minimal tmux Harness

Adapt the command and markers. Use a response marker the input itself does not echo. The poll allows up to about ten seconds for the expected screen instead of treating the first capture as the result.

```bash
(
  set -e
  SESSION="cli-harness-$$-$RANDOM"
  tmux new-session -d -s "$SESSION" -- <command-under-test>
  trap 'tmux kill-session -t "$SESSION" 2>/dev/null || true' EXIT

  wait_for_screen() {
    for ((attempt = 0; attempt < 100; attempt++)); do
      if tmux capture-pane -pt "$SESSION" | grep -Fq -- "$1"; then
        return 0
      fi
      sleep 0.1
    done
    tmux capture-pane -pt "$SESSION" >&2
    printf 'Timed out waiting for %s\n' "$1" >&2
    return 1
  }

  wait_for_screen '<ready text>'
  tmux capture-pane -pt "$SESSION"
  tmux send-keys -t "$SESSION" "help" Enter
  wait_for_screen '<help response text>'
  tmux capture-pane -pt "$SESSION"
)
```

For Node CLIs:

```bash
NODE_OPTIONS="--inspect=127.0.0.1:0" tmux new-session -d -s "$SESSION" -- <node-cli-command>
```

Read the terminal output to find the inspector URL, then use Chrome DevTools-compatible tooling if profiling is needed.

## Minimal PTY Harness

Use a PTY script when you need deterministic waits in a repo that does not have tmux or a demo harness. Keep it temporary unless the user asks to add a reusable test. Adapt the command and markers.

```python
import errno
import os
import pty
import select
import subprocess
import time

master_fd, slave_fd = pty.openpty()
proc = subprocess.Popen(
    ["<command>", "<arg>"],
    stdin=slave_fd,
    stdout=slave_fd,
    stderr=slave_fd,
    close_fds=True,
)
os.close(slave_fd)


def wait_for(marker):
    deadline = time.monotonic() + 10
    output = bytearray()
    while marker not in output:
        remaining = deadline - time.monotonic()
        ready, _, _ = select.select([master_fd], [], [], max(0, remaining))
        if not ready or remaining <= 0:
            raise TimeoutError(f"Waiting for {marker!r}: {output!r}")
        try:
            chunk = os.read(master_fd, 4096)
        except OSError as exc:
            if exc.errno != errno.EIO:
                raise
            chunk = b""
        if not chunk:
            raise EOFError(f"CLI exited waiting for {marker!r}: {output!r}")
        output.extend(chunk)
    return output.decode(errors="replace")


try:
    print(wait_for(b"<ready text>"))
    os.write(master_fd, b"help\n")
    print(wait_for(b"<help response text>"))
finally:
    proc.terminate()
    try:
        proc.wait(timeout=2)
    except subprocess.TimeoutExpired:
        proc.kill()
        proc.wait()
    os.close(master_fd)
```

If the CLI needs richer terminal control, use `pty.fork()` or an existing PTY library.

## Profiling Recipes

- Startup regression: capture baseline and treatment startup timings under the same machine, env, and command.
- Slow operation: start a CPU profile, perform the operation, stop the profile, and compare top self-time functions.
- Memory leak: force GC if available, take a heap snapshot, perform the operation repeatedly, force GC again, and take another snapshot.
- Hang: capture the screen, active handles/resources, and a stack/CPU sample before interrupting.

## Guardrails

- Prefer deterministic waits over sleeps. If you must sleep, explain why.
- Do not send credentials or destructive commands into a controlled session.
- Keep the harness in `/tmp/mmw/verify/` unless the repo already has a testing/demo harness.
- Do not hard-code paths from another repository. Adapt commands to the current repo's scripts and runtime.
- Clean up tmux sessions, scratch temp dirs, and inspector processes when done, preserving proof evidence.
