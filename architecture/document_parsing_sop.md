# Document Parsing SOP

## Objective
Convert various file formats (PDF, DOCX, TXT) into a clean, normalized string for LLM ingestion.

## Rules
1. **Preserve Structure**: Keep headings and bullet points if possible.
2. **Handle Special Characters**: Strip binary artifacts but keep useful punctuation.
3. **Empty File Handling**: If no text is extracted, return an error message "No readable text found in document".
4. **Encoding**: Use UTF-8 for all text reading.

## Format Specifics
- **PDF**: Use `pdfplumber` for high accuracy text extraction.
- **DOCX**: Use `python-docx` to iterate through paragraphs.
- **TXT**: Direct read with `utf-8` decoding.
