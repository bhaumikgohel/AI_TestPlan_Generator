# Ollama Interaction SOP

## Technical Setup
- **Endpoint**: `POST http://localhost:11434/api/generate`
- **Model**: `llama3.2`
- **Temperature**: 0.2 (Low temperature for deterministic results in testing).

## Prompt Engineering Rules
1. **System Role**: "You are an expert QA Engineer and Technical Writer."
2. **Context Window**: Documents over 8k tokens should be summarized first or sliced.
3. **Formatting**: Always return well-formed Markdown.
4. **Validation**: The tool must check if the response starts with `# TEST PLAN`.
