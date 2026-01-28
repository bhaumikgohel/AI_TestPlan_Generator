# Project Constitution (gemini.md)

## Data Schemas

### Input Payload (Document Processing)
```json
{
  "file_path": "string",
  "file_type": "string (pdf|text|docx)",
  "template_id": "string",
  "additional_context": "string"
}
```

### Ollama Request Payload
```json
{
  "model": "llama3.2",
  "prompt": "string",
  "stream": false,
  "options": {
    "temperature": 0.7
  }
}
```

### Output Payload (Test Plan)
```markdown
# TEST PLAN: [PROJECT NAME]

## 1. Objectives
**Objective:** [Describe the primary goals of the testing effort]

## 2. Scope
**In-Scope:** [What will be tested based on the document]
**Out-of-Scope:** [What will not be tested]

## 3. Testing Strategy
- **Methodology:** [e.g., Agile, Waterfall]
- **Levels of Testing:** [Unit, Integration, System, UAT]
- **Types of Testing:** [Functional, UI, Security, etc.]

## 4. Deliverables
- [ ] Test Plan Document
- [ ] Test Scenarios/Cases
- [ ] Bug Reports
- [ ] Test Summary Report

## 5. Entry and Exit Criteria
### Entry Criteria
- [Conditions needed to start testing]
### Exit Criteria
- [Conditions needed to finish testing]

## 6. Environments
- **Hardware:** [Requirements]
- **Software:** [OS, Browsers, Apps]
- **Network:** [Connectivity requirements]

## 7. Automated Regression Testing
- **Tooling:** [Selected tools like Selenium, Playwright]
- **Candidate Scenarios:** [Scenarios identified for automation]

## 8. Feature Set (In-Scope)
| ID | Feature | Description | Priority |
|---|---|---|---|

## 9. Test Cases (Scenarios)
### TC-01: [Scenario Name]
- **Pre-conditions:**
- **Test Steps:**
- **Expected Result:**

## 10. Risks & Assumptions
- **Risks:** [Potential issues]
- **Assumptions:** [Implicit beliefs]
```

## Behavioral Rules
- **Local First**: All processing must happen locally using Ollama.
- **Model Consistency**: Use `llama3.2` as the default model.
- **Template Adherence**: The generator must strictly follow the template stored in the code.
- **Context Integrity**: Test cases must be derived directly from the uploaded document content.
- **No Hallucinations**: If the document lacks detail for a section, state "Insufficient information in document" rather than making it up.

## Maintenance Log
- **Model Compatibility**: Tested with `llama3.2`. If switching models, update `systemPrompt` in `app.js`.
- **CORS Management**: Ensure `OLLAMA_ORIGINS="*"` is set in the environment where Ollama runs.
- **Dependency Updates**: 
    - `pdf.js`: 3.11.174
    - `mammoth.js`: 1.6.0
    - `marked.js`: 9.1.5
- **Troubleshooting**: If generation fails, check the Browser Console (F12) for Network errors related to `localhost:11434`.

## Deployment Trigger
- This application is designed for **Local Production**. 
- To "deploy", host the project folder on a local static server or simply open `index.html`.
- **Trigger**: User file upload starts the processing pipeline.
