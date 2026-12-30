---
name: move-browser
description: Drive Move AI Fingerprint Browser using Move's embedded Node runtime (`move-browser nodejs`) for isolated environments, task spaces, page snapshots, humanized actions, and human-in-the-loop handoff.
---

# Move Browser Skill

Use Move's local `move-browser` CLI to control a running Move browser instance with isolated environments, task spaces, and humanized input.

## Prerequisites

1. Install and launch **Move** on Windows or macOS (Apple Silicon).
2. Ensure `move-browser` (in Move's install directory) is available on `PATH` or call it by full path.
3. Verify connectivity:

```powershell
move-browser nodejs -e "console.log(await move.getBrowserVersion())"
```

On macOS without PATH configuration, use the CLI inside the running app.
For a renamed or relocated installation, substitute its actual path.
The CLI and browser must belong to the same app bundle.

```sh
"/Applications/Move.app/Contents/MacOS/move-browser" nodejs -e "console.log(await move.getBrowserVersion())"
```

You can also install this skill automatically from Move itself:

```powershell
move-browser skill install
```

## Core Workflow

- Pass a `.mjs` file or stdin to `move-browser nodejs` for multi-line scripts (match a custom profile with `--user-data-dir` when needed).
- Only execute trusted scripts (scripts run locally with file access).
- Keep the returned numeric `spaceId` across turns so subsequent scripts can resume cleanly with `await taskSpace(spaceId)`.

```js
const s = await createTaskSpace('research');
const p = await s.newPage('https://example.org/');
console.log(await p.snapshot());

const receipt = await p.click('loc=role:link[name*=More]');
console.log(receipt.popups, receipt.dialog);
```

## Operating Rules

- **Resume safely**: Call `await taskSpace(id)` and inspect `await s.pages()` before acting.
- **Selectors**: `@N` refs apply only to the latest `snapshot()` of the same page. CSS, `text=`, `xpath=`, `href=`, and `>> nth=N` are supported.
- **Dialogs, downloads & uploads**:
  - Handle dialogs via `p.acceptDialog(text)` / `p.dismissDialog()`.
  - Start `p.waitForEvent('download')` or `p.waitForFileChooser()` **before** triggering the click.
  - Always pass absolute local file paths.
- **Human-in-the-loop handoff**:
  - Call `await s.handOff()` when the user must solve a login, 2FA, or verification check.
  - Call `await s.waitForControl()` before writing again. Never forcefully take over without user consent.
- **Multi-environment management** (from the main Move browser):
  - Use `listEnvironments()`, `createIsolatedEnvironment(...)`, `openEnvironment(id)`, `closeEnvironment(id)`, and `runMatrix(targets, worker, options)`.
- **Cleanup**:
  - Call `await s.finish({ keep: [p] })` to release agent control while keeping chosen pages and user tabs open.
  - The final stdout summary line reports used task spaces and open pages.
- **Notes**:
  - No Playwright `locator`, `context`, or `route` APIs exist; use Move's native `page` and `taskSpace` APIs directly.
