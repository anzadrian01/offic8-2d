# OFFIC8 2D

A standalone, local-first 2D character workspace in the OFFIC8 family. This repository is intentionally independent from OFFIC8 Studio / CharaStudio 3D.

## Current foundation

- React + TypeScript + Vite desktop frontend
- Tauri 2 desktop shell
- Windows NSIS installer configuration
- GitHub Actions workflow for Windows installer artifacts and tagged releases
- Local image-layer import and animated stage preview
- JSON character manifest export (metadata only; image bundling and project reload are not implemented yet)

## Development

Requirements: Node.js 22+, Rust stable, Windows WebView2 runtime, and the Microsoft C++ Build Tools for Windows desktop builds.

```bash
npm install
npm run tauri:dev
```

Frontend-only preview:

```bash
npm run dev
```

Production build:

```bash
npm run tauri:build
```

The Windows installer is generated at:

```
src-tauri/target/release/bundle/nsis/
```

You can also run the **Windows Installer** GitHub Actions workflow manually from the Actions tab. A version tag such as `v0.1.0` builds and publishes a GitHub Release.

## Direction

This is an early foundation, not a finished Live2D replacement. The current preview supports importing image layers and displaying a simple idle bob. Rigging/deformation, expression timelines, real MediaPipe face tracking, microphone-driven lip sync, transparent desktop pet mode, complete project save/load, and portable project packaging remain planned work.

Core editing is designed to work locally. Camera and microphone features must be explicitly enabled by the user. No character images or recordings are uploaded by this starter application.

## Project separation

This repository contains no 3D modeler, Blender integration, Mixamo workflow, or CharaStudio code. It produces its own app and installer.

## License

Project source is licensed under AGPL-3.0 unless a later release states otherwise. Third-party dependencies and imported character artwork retain their own licenses. Only use artwork you own or are licensed to use.
