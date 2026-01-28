# Test Plan Structure SOP

## Purpose
This SOP defines how the AI should map extracted document text into the professional test plan template.

## Mapping Logic
1. **Title Extraction**: Identify the project name or main heading from the first 500 characters.
2. **Objective & Scope**: Extract the primary purpose and boundaries of the product.
3. **Strategy & Environments**: Map technical requirements (OS, Hardware) to the Environment section.
4. **Criteria & Automation**: 
   - Define standard Entry/Exit criteria if not specified.
   - Designate complex or repetitive functional requirements as Automation Candidates.
5. **Feature Breakdown**: Group related requirements into feature modules.
6. **Test Case Logic**:
   - For every feature, generate at least 1 positive and 1 negative test case.
   - Use the Gherkin style (Given/When/Then) conceptually, but format as "Steps" and "Expected Results".
7. **Handling Missing Data**: 
   - If a section cannot be populated by the document, mark as "N/A - Information missing in source document".

## Template String
The prompt should enforce the following Markdown structure:
(Reference structure in gemini.md)
