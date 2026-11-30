# MarkOne - Memory Snapshot

Snapshot der persistenten Memory-Eintraege fuer Claude, Stand 2026-05-04.
Originale im lokalen Claude-Code-Memory-Verzeichnis des Projekts.

Diese Datei dient als menschenlesbare Kopie der Memory, damit der Stand auch ausserhalb von Claude einsehbar/diff-bar ist.

---

## MEMORY.md (Index)

```markdown
# Memory Index

- [User Background](user_background.md) - Student/product-thinker; PC homelab with RTX 5060 Ti + Tailscale; prefers local-first AI; communicates in German
- [MarkOne Project](project_markone.md) - Generative Study Workspace; template-based layouts, local Gemma 3 12B via Ollama+Tailscale, web PoC -> Capacitor -> native iPad hybrid
- [LLM Spatial Reasoning Tradeoff](feedback_llm_layout.md) - For grid layouts, prefer designer-curated templates over free LLM positioning
```

---

## user_background.md

```markdown
---
name: User Background
description: Adil's background, study habits, product vision orientation, and homelab setup
type: user
---
- Student background with heavy use of Notability for study sessions (split-screen: slides + YouTube + handwritten notes)
- Interested in next-generation AI-era app design - "vision first" approach before defining target users
- Prefers Generative UI, No-UI/Intent-driven, and Persistent Memory as the core shifts of post-AI apps
- Working on MarkOne as a Proof of Concept - wants to validate the concept before scaling
- Thinks in product/vision terms, not just engineering terms - good to frame technical decisions in product impact
- Communicates in German; comfortable with technical depth but appreciates strategic framing

**Hardware / dev setup:**
- Windows PC: RTX 5060 Ti 16GB VRAM, Ryzen 7 5700X, 32GB DDR4
- Uses Tailscale to access PC services from anywhere - ideal for local LLM serving (Ollama)
- Previous hands-on experience running Gemma on Android via Google's MediaPipe / AI Edge SDK
- Prefers local-first AI: defaults to "no cloud API unless necessary" both for cost and indie-positioning reasons
- Works in Cursor / VS Code on Windows; PowerShell as primary shell
```

---

## project_markone.md

```markdown
---
name: MarkOne Project
description: Generative Study Workspace app - local Gemma via Ollama+Tailscale, template-based layouts, web PoC -> iPad hybrid
type: project
---
MarkOne is a generative study workspace app. User describes their learning intent in natural language -> AI generates a multi-panel workspace (video + PDF + notes + tools).

**Origin & vision:** Adil's Notability workflows (manual splitscreen with slides + YouTube + handwritten notes). MarkOne automates and AI-enhances this. Long-term iPad-native with Pencil; PoC starts as web.

**Positioning:** Indie + aesthetic + AI-native. Not competing with Notability/GoodNotes on Pencil-feel - competing on designed layouts and AI-native context. Target niche: students who want Notion-aesthetic + AI-native study tooling.

**Architecture (validated 2026-05-04):**
- **Layout = Template-based**, NOT free positioning. LLM picks one of 6 designer-defined templates and fills slots; positions deterministic from template definition. Switched here after free-positioning (Test 1-4) caused overlaps and panel-spam at 5+ panels.
- Templates: single_focus, dual_focus, triple_parallel, focus_with_tools, video_study, writing.
- **AI = Local Gemma 3 12B via Ollama**, running on Adil's PC (RTX 5060 Ti 16GB), accessed from anywhere via Tailscale. NOT Claude API. AIProvider abstraction planned to enable later swap to Apple Foundation Models or cloud without refactor.
- **Stack:** Next.js 14 + Tailwind + TypeScript + Tiptap + PDF.js + YouTube iframe.
- **Plattform-Roadmap:** Web PoC -> Capacitor wrapper for iPad/App Store -> hybrid with native SwiftUI/PencilKit only for the notes canvas (Pencil latency only matters there).

**Locations:**
- Generator PoC + tests: `e:\AICoding\markone-poc-test\` (validated, 4/4 tests pass)
- Project summary: `e:\AICoding\markone\PROJECT_SUMMARY.md`
- Memory snapshot: `e:\AICoding\markone\MEMORY_SNAPSHOT.md`
- Next.js app: `e:\AICoding\markone\` (planned, not yet built)

**Validated 2026-05-04:**
- Template-based generation works reliably with gemma3:12b (4/4 test cases pass after writing-template fix)
- Speed: 4-8s per generation, acceptable for magic-moment UX
- Local LLM via Tailscale is operationally viable (no API costs, works from anywhere)
- "Don't hallucinate panels not in intent" rule holds (e.g. Test C: no video panel when only PDF+calc requested)

**Next step:** Build Next.js app at `e:\AICoding\markone\` - `/api/generate-workspace` route (wraps prompt + schema + Ollama + validation + layout-resolution) + WorkspaceCanvas (CSS-Grid 12-col) + 3 panel types (Notes/PDF/Video). Magic-moment loop end-to-end.

**How to apply:**
- When working on MarkOne, prioritize the magic moment (intent -> workspace render). Everything else is secondary.
- Treat the template approach as load-bearing - don't suggest going back to free-positioning.
- Local-first AI is part of the product pitch, not just a cost-saving PoC measure - keep that in mind when discussing AI architecture.
- Frame technical decisions in product impact, not just engineering terms.
```

---

## feedback_llm_layout.md

```markdown
---
name: LLM Spatial Reasoning Tradeoff
description: For LLM-generated grid layouts, prefer template-with-slots over free positioning
type: feedback
---
For tasks where an LLM must generate spatial layouts on a grid (panel positioning, UI generation, dashboard layouts), prefer **constrained template-with-slot** patterns over **free x/y/w/h positioning**.

**Why:** Validated in MarkOne PoC, 2026-05-04. Free positioning with Gemma 3 12B + JSON Schema constraints produced reliable results for 3-4 panels but began stacking panels on top of each other once 5+ panels were generated - the model couldn't maintain non-overlap invariants alongside semantic decisions. Switching to "pick one of N templates, fill named slots" eliminated the geometry failure class entirely (positions deterministic from template), made layouts visually consistent, and made validation trivial (slot must be in template's slot set). Even GPT-class models struggle with multi-constraint spatial reasoning.

**How to apply:** When designing LLM-driven layout generation for any product:
1. Define a small set of designer-curated templates with named slots and fixed positions.
2. LLM only chooses a template + assigns content to slots.
3. Validate in code: each slot must belong to the chosen template, no duplicates.
4. Add new templates when real use cases demand them - cheaper than fighting the LLM.

This trades some "AI builds everything from scratch" magic for guaranteed correctness + design consistency. Often the right tradeoff for product apps where layout quality is part of the pitch (e.g. indie/aesthetic positioning).
```