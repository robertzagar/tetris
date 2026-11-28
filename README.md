# Tetris Mobile PWA

An installable, offline-capable Progressive Web App (PWA) Tetris game built with HTML5 Canvas, CSS3, and vanilla JavaScript for Android mobile browsers.

### Features
* **Touch Gesture Controls:** Tap to rotate, swipe left/right to move, soft-drop drag, and fast downward flick for instant hard drop.
* **Ghost Piece Projection:** High-contrast dashed target outline showing exact landing placement.
* **Offline PWA:** Installable directly from Chrome (`Install app` / `Install` button) with Service Worker caching so it works 100% offline.

### Play & Install
1. Open **[https://robertzagar.github.io/tetris/](https://robertzagar.github.io/tetris/)** in Chrome on Android.
2. Tap **Install** (or Chrome menu -> **Install app**) to add it to your home screen as a standalone offline app.

---

## Built with a 100% Local Multi-Agent AI Pipeline

This project was architected, implemented, tested, and verified autonomously using a self-hosted local AI software engineering pipeline running on Debian Linux with **zero cloud APIs**:

* **Orchestration:** `n8n` multi-phase state machine (Meta-Planning -> System Architecture -> Class Design -> Method-by-Method Implementation -> Automated Build/Smoke/Audit Loop -> Final UX & Logic Review).
* **Local Models (`Ollama`):**
  * `qwen3:14b` — System Architect, Class Designer, Function Splitter, and Autonomous Build Fixer.
  * `devstral-small-2:24b` — Function Coder and Final Holistic UX/Logic Reviewer.
  * `qwen2.5-coder:14b` — Module & Class Assembler.
* **Automated Verification:** Deterministic AST/link/timing audits, headless `unittest` suites, and simulated GUI smoke tests.
