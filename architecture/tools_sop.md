# Layer 3: Tools SOP (Logic Implementation)

## Overview
This layer contains the deterministic, atomic "Tools" used by the Navigation layer.

## Tool 1: Document Extractor (`parser.js` logic)
- **Input**: `File` object (PDF, DOCX, TXT).
- **Process**:
    - PDF: Sequential page text extraction via `pdf.js`.
    - DOCX: Raw XML text extraction via `mammoth.js`.
    - TXT: Direct encoding read.
- **Output**: Clean UTF-8 String.

## Tool 2: Markdown Renderer (`marked.js`)
- **Input**: Markdown String from Ollama.
- **Process**: Convert MD to Semantic HTML5.
- **Output**: Safe HTML string.

## Tool 3: File Exporter
- **Input**: Data string and Target Format (TXT, MD, DOC).
- **Process**:
    - TXT/MD: Create Blob with appropriate MIME.
    - DOC: Wrap content in Word-compatible HTML header (`urn:schemas-microsoft-com:office:word`).
- **Output**: Browser Download Trigger.

## Architectural Invariant
- Tools must be "Pure Functions" where possible.
- Files must be handled in-memory and never persisted to external servers.
