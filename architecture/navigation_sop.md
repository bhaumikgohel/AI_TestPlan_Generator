# Layer 2: Navigation SOP (Orchestration Logic)

## Overview
This layer acts as the reasoning engine for the AI Testplan Generator. It coordinates data movement between the User Interface, the Parsing Tools, and the Ollama Interaction SOP.

## Logic Flow
1. **Trigger**: `app.js` listens for the "Generate" click event.
2. **State Validation**: Ensure `extractedText` is populated and `llama3.2` is reachable.
3. **Task Routing**:
    - Call **Worker A (Parser)**: Convert the raw document blob to normalized text.
    - Check for edge cases: If text > 10,000 tokens, truncate or summarize (currently direct delivery).
4. **Context Preparation**:
    - Inject `testplan_structure_sop.md` template rules into the prompt.
    - Format payload according to `ollama_interaction_sop.md`.
5. **Execution**: Perform the `fetch` handshake with the local Ollama API.
6. **Result Handling**:
    - Catch communication errors.
    - Pass successful Markdown response to the Stylize Layer (marked.js).

## Deterministic Rules
- Navigation must never modify the "Source of Truth" (extracted text) once parsed.
- If Layer 3 (Tools) returns an error, Navigation must immediately halt and notify the UI.
- No direct LLM calls from the UI components; all must pass through this Navigation logic.
