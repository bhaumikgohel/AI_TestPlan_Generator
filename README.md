# AI Testplan Pro 🚀

**Enterprise QA Intelligence for Modern Software Teams**

AI Testplan Pro is a powerful, local-first web application designed to architect professional, high-fidelity test plans from your product requirements using the power of LLMs (Ollama + Llama 3.2).

## ✨ Key Features

-   **Multi-Format Parsing**: Supports PDF, DOCX, and TXT requirement documents.
-   **AI-Driven Strategy**: Generates comprehensive test plans including objectives, scope, strategy, and detailed test cases.
-   **Template Engine**: Choose from IEEE Standard, Agile, Regression, or Smoke test templates.
-   **Multi-Format Export**: Export your generated plans to Word (.doc), PDF, or Jira Markup.
-   **History Tracking**: Built-in history to revisit and manage previous test strategies.
-   **Local & Secure**: Runs locally using Ollama, ensuring your proprietary requirements never leave your machine.

---

## 🔄 Flow Execution Graph

The following diagram illustrates the intelligent workflow of AI Testplan Pro:

```mermaid
graph TD
    A[Start: Project Workbench] --> B{Input Mode}
    
    B -- "📄 Upload Document" --> C[Parse PDF/DOCX/TXT]
    B -- "✍️ Paste Requirements" --> D[Manual Text Entry]
    
    C --> E[Configure Project Metadata]
    D --> E
    
    E --> F[Select Test Strategy Template]
    F --> G[Click 'Generate Professional Test Plan']
    
    subgraph AIEngine ["AI Engine (Ollama)"]
    G --> H[Prompt Engineering & Grounding]
    H --> I[Llama 3.2 Reasoning]
    I --> J[Markdown Plan Generation]
    end
    
    J --> K[Real-time Rendering]
    K --> L[Save to Local History]
    
    L --> M{Export / Delivery}
    M -- "📝 MS Word" --> N[Download .doc]
    M -- "📋 Jira" --> O[Copy Jira Markup]
    M -- "🖨️ PDF" --> P[Print to PDF]
    
    style AIEngine fill:#f9f,stroke:#333,stroke-width:2px
```

---

## 🛠️ Technology Stack

-   **Frontend**: Vanilla JavaScript, HTML5, CSS3 (Glassmorphism UI)
-   **AI Engine**: [Ollama](https://ollama.com/) (Llama 3.2)
-   **Libraries**:
    -   [PDF.js](https://mozilla.github.io/pdf.js/) (PDF Parsing)
    -   [Mammoth.js](https://github.com/mwilliamson/mammoth.js/) (DOCX Parsing)
    -   [Marked](https://marked.js.org/) (Markdown Rendering)
    -   [Font Awesome](https://fontawesome.com/) (Iconography)

---

## 🚀 Getting Started

### 1. Prerequisites
-   Install [Ollama](https://ollama.com/).
-   Pull the Llama 3.2 model:
    ```bash
    ollama pull llama3.2
    ```

### 2. Configure Ollama CORS
To allow the web app to communicate with Ollama, you must set the `OLLAMA_ORIGINS` environment variable:
```bash
# Windows (PowerShell)
$env:OLLAMA_ORIGINS="*"; ollama serve
```

### 3. Run the App
Simply open `index.html` in your favorite modern web browser.

---

## 📽️ Demo
See the tool in action: [`Testplan_document_generator.mp4`](./Testplan_document_generator.mp4)

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.

---
Developed with ❤️ by [Bhaumik Gohel](https://github.com/bhaumikgohel)
