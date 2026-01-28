# Research & Findings (Updated)

## Tech Stack (Pure Frontend)
- **Runtime**: Browser (Chrome/Edge/Firefox).
- **UI**: HTML5, CSS3 (Glassmorphism), Vanilla JavaScript.
- **PDF Parsing**: [PDF.js](https://mozilla.github.io/pdf.js/) (CDN).
- **DOCX Parsing**: [Mammoth.js](https://github.com/mwilliamson/mammoth.js) (CDN).
- **Markdown Rendering**: [Marked.js](https://marked.js.org/) (CDN).

## Connectivity
- **Endpoint**: `http://localhost:11434/api/generate` (Direct Fetch from browser).
- **CORS Requirement**: User must ensure Ollama is configured to allow requests.
  - Command: `set OLLAMA_ORIGINS="*" && ollama serve` (Windows).

## Constraints
- No server-side storage (Data stays in the browser session).
- Files must be parsed in-memory.
