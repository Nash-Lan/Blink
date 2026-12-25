# Blink

Blink is a private, local-first Windows 11 desktop app for quickly capturing notes and deadlines. Version 0.2.0 packages the Expo Web interface in an Electron window, with local persistence and Visual AI.

## Current Features

- Create, edit, delete, search, and persist notes.
- Create, edit, complete, undo completion, delete, and group deadlines.
- Today screen for overdue and due-today incomplete deadlines.
- Draft recovery while composing a new note or deadline.
- JSON backup and restore with Zod validation.
- Web persistence through IndexedDB and a native SQLite adapter boundary.
- Visual AI job pipeline with mock mode, local DeepSeek proxy mode, retries, cache, stale-result protection, semantic icons, and safe Mermaid diagrams.
- Web Mermaid rendering with view, zoom, edit, preview, save, regenerate, hide, refresh, and offline support.

## Development Stage

Windows 11 is the primary delivery target. The desktop app bundles its interface locally and works without a development server or internet connection for notes, deadlines, and Mock AI. Existing mobile adapters remain available for future work.

## Tech Stack

- Expo SDK 57, React Native 0.86, React 19, Expo Router.
- Electron desktop runtime and electron-builder NSIS installer for Windows x64.
- TypeScript, Zod, Vitest, Playwright.
- IndexedDB on web through `idb`.
- `expo-sqlite` for native persistence.
- `expo-secure-store` as the planned native key-storage boundary.
- Mermaid for web graph rendering.

## Windows Setup

Requires Node.js 22.13 or later and npm on Windows 11. To launch the desktop app from source:

```powershell
npm install
npm run windows
```

To create a Windows installer:

```powershell
npm run build:windows
```

The installer is written to `release/Blink-0.2.0-Windows-x64-Setup.exe`. It supports choosing the installation directory and creating desktop and Start menu shortcuts. The unpacked app is also available at `release/win-unpacked/Blink.exe`. End users do not need Node.js, Expo Go, an Apple account, or a separate web server. The current installer is unsigned; Windows may show an unknown-publisher warning.

Desktop records are stored in IndexedDB in Electron's per-user profile (`%APPDATA%/Blink`), under the stable `blink://app` origin. Installing an update preserves this profile. Browser and iOS data are separate: generate a JSON backup in the old app's Settings, then paste it into Restore JSON in the desktop app. Keep a JSON backup before uninstalling or manually removing the profile.

Wide windows use side navigation; narrow windows retain bottom tabs. Closing the window exits Blink. Reminders currently appear inside the app while it is running; Windows toast notifications, tray operation, and reminders while the app is closed are not implemented.

For browser development with hot reload, use `npm run web`.

Useful commands:

```powershell
npm run lint
npm run typecheck
npm test
node --test desktop/content.test.cjs
npm run test:desktop
npx expo-doctor
npm run test:e2e
```

The Playwright suite starts its own Expo web server on `127.0.0.1:8170`. If that port is already in use, tests fail fast instead of reusing or killing another development server. Test teardown closes only the process tree started by the current test run.

The desktop smoke test exports the production interface and launches Electron with a temporary, isolated profile. It checks capture, refresh, persistence across process restarts, deletion, and renderer isolation. Desktop packaging serves only bundled content through a restricted custom protocol; renderer Node.js access, new windows, external navigation, and webviews are disabled.

## DeepSeek Local Proxy

Mock AI works without any API key. For real DeepSeek testing on Windows desktop or Expo Web, keep the key outside renderer code and run the local proxy from a separate PowerShell:

```powershell
$env:DEEPSEEK_API_KEY = "your-key"
npm run proxy:deepseek
```

The proxy reads `process.env.DEEPSEEK_API_KEY` at startup, binds to `127.0.0.1`, checks allowed origins (including `blink://app`), and forwards requests to DeepSeek. It does not print the key. Do not commit real keys, put keys in `.env`, store keys in browser storage, or expose keys to frontend bundles. Real AI needs an internet connection and this separately running proxy.

In Blink Settings, turn off Mock AI mode, enable Visual AI, accept the privacy notice, and keep the proxy URL as `http://127.0.0.1:8787/v1/analyze-icon` unless you changed the proxy port.

## Known Limitations

- iOS native SQLite persistence still needs device verification.
- Native DeepSeek key entry UI is not implemented yet.
- Native Mermaid rendering is a placeholder pending Expo DOM Components or WebView validation.
- Windows system notifications, tray operation, rate limits, usage logs, and accessibility/reduced-motion passes are still planned.
- This repository does not declare a project license yet.

## Roadmap

Near-term work is tracked in `docs/ROADMAP.md`. The desktop priorities are Windows system notifications, tray operation, and signed distribution. iOS device verification is deferred.

## License

No project license has been selected yet. Do not assume reuse rights until a license is explicitly added.
