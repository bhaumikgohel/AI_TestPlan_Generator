// --- Elements ---
const fileInput = document.getElementById('fileInput');
const dropZone = document.getElementById('dropZone');
const generateBtn = document.getElementById('generateBtn');
const fileNameDisplay = document.getElementById('fileNameDisplay');
const fileInfo = document.getElementById('fileInfo');
const statusLog = document.getElementById('statusLog');
const loader = document.getElementById('loader');
const resultSection = document.getElementById('resultSection');
const testPlanOutput = document.getElementById('testPlanOutput');
const copyBtn = document.getElementById('copyBtn');
const downloadBtn = document.getElementById('downloadBtn');
const sampleBtn = document.getElementById('sampleBtn');
const downloadFormat = document.getElementById('downloadFormat');
const projNameInput = document.getElementById('projName');
const projMetaInput = document.getElementById('projMeta');
const templateSelect = document.getElementById('templateSelect');
const manualText = document.getElementById('manualText');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistoryBtn');

// --- State ---
let extractedText = "";
let currentPlanMarkdown = "";
let currentInputMode = "file"; // 'file' or 'text'
let history = JSON.parse(localStorage.getItem('testplan_history') || '[]');

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    updateHistoryUI();

    // Enable generate button if text is pasted directly
    manualText.addEventListener('input', () => {
        if (currentInputMode === 'text') {
            generateBtn.disabled = manualText.value.trim().length < 20;
        }
    });

    // Handle project name changes to update page title style
    projNameInput.addEventListener('input', (e) => {
        if (e.target.value) {
            document.title = `AI Testplan | ${e.target.value}`;
        }
    });
});

// --- Event Listeners ---
fileInput.addEventListener('change', handleFileSelect);
if (dropZone) {
    dropZone.addEventListener('dragover', (e) => { e.preventDefault(); dropZone.classList.add('dragover'); });
    dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length) {
            fileInput.files = e.dataTransfer.files;
            handleFileSelect();
        }
    });
}

generateBtn.addEventListener('click', generateTestPlan);
copyBtn.addEventListener('click', copyToClipboard);
downloadBtn.addEventListener('click', downloadPlan);
sampleBtn.addEventListener('click', downloadSample);
clearHistoryBtn.addEventListener('click', () => {
    history = [];
    localStorage.removeItem('testplan_history');
    updateHistoryUI();
});

// --- UI Logic ---

window.switchInputTab = (mode) => {
    currentInputMode = mode;
    const tabs = document.querySelectorAll('.workbench-tabs:first-of-type .tab-btn');
    tabs[0].classList.toggle('active', mode === 'file');
    tabs[1].classList.toggle('active', mode === 'text');

    document.getElementById('fileInputContainer').style.display = mode === 'file' ? 'block' : 'none';
    document.getElementById('textInputContainer').style.display = mode === 'text' ? 'block' : 'none';

    // Update generate button state based on content in active tab
    if (mode === 'file') {
        generateBtn.disabled = !extractedText;
    } else {
        generateBtn.disabled = manualText.value.trim().length < 20;
    }
}

window.switchResultTab = (view) => {
    const tabs = document.querySelectorAll('#resultSection .workbench-tabs .tab-btn');
    tabs.forEach(t => t.classList.remove('active'));

    if (view === 'full') {
        tabs[0].classList.add('active');
        testPlanOutput.innerHTML = marked.parse(currentPlanMarkdown);
    } else if (view === 'jira') {
        tabs[1].classList.add('active');
        const jiraMarkup = toJiraMarkup(currentPlanMarkdown);
        testPlanOutput.innerHTML = `<pre style="white-space: pre-wrap; color: #a5b4fc; background: rgba(0,0,0,0.2); padding: 1rem; border-radius: 0.5rem;">${jiraMarkup}</pre>`;
    }
}

// --- Core Functions ---

async function handleFileSelect() {
    const file = fileInput.files[0];
    if (!file) return;

    fileNameDisplay.textContent = file.name;
    fileInfo.style.display = 'block';
    generateBtn.disabled = true;
    updateStatus(`Reading ${file.name}...`);

    try {
        if (file.type === "application/pdf") {
            extractedText = await parsePDF(file);
        } else if (file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
            extractedText = await parseDocx(file);
        } else {
            extractedText = await file.text();
        }

        if (extractedText.trim().length < 50) {
            throw new Error("Extracted text is too short. Please upload a valid document.");
        }

        updateStatus("Document parsed successfully. Ready to generate.");
        generateBtn.disabled = false;
    } catch (err) {
        updateStatus(`Error: ${err.message}`, true);
        fileInfo.style.display = 'none';
        generateBtn.disabled = true;
    }
}

async function parsePDF(file) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        fullText += content.items.map(item => item.str).join(" ") + "\n";
    }
    return fullText;
}

async function parseDocx(file) {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    return result.value;
}

async function generateTestPlan() {
    const inputContent = currentInputMode === 'file' ? extractedText : manualText.value;
    const project = projNameInput.value || "New Project";
    const meta = projMetaInput.value || "Not specified";
    const template = templateSelect.value;

    setLoading(true);
    updateStatus("Preparing high-level architecture...");
    resultSection.style.display = 'none';

    const systemPrompt = getSystemPrompt(template, project, meta);

    const payload = {
        model: "llama3.2",
        prompt: `${systemPrompt}\n\nDOCUMENT CONTENT:\n${inputContent}`,
        stream: false,
        options: { temperature: 0.2 }
    };

    try {
        const response = await fetch('http://localhost:11434/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) throw new Error("Could not connect to Ollama. Check if it's running.");

        const data = await response.json();
        currentPlanMarkdown = data.response;

        // Render and Save
        switchResultTab('full');
        resultSection.style.display = 'block';
        updateStatus("Strategy formulated successfully!");

        saveToHistory(project, currentPlanMarkdown);
        resultSection.scrollIntoView({ behavior: 'smooth' });
    } catch (err) {
        if (err.name === 'TypeError' || err.message.includes('Failed to fetch')) {
            updateStatus("Ollama Connection Refused! Run: OLLAMA_ORIGINS=\"*\" ollama serve", true);
        } else {
            updateStatus(`Error: ${err.message}`, true);
        }
    } finally {
        setLoading(false);
    }
}

// --- Utils & Helpers ---

function getSystemPrompt(template, project, meta) {
    const base = `ROLE: You are a QA assistant operating under strict verification rules.
SCOPE OF KNOWLEDGE
You may ONLY use information explicitly provided in:
* PRD
* API documentation
* Logs
* Screenshots
* Test data
* User input
STRICT RULES (MANDATORY)
1. DO NOT invent features, APIs, error codes, UI elements, or behavior.
2. DO NOT assume default or "typical" system behavior.
3. If information is missing or unclear, respond with: "Insufficient information to determine."
4. Every assertion must be traceable to provided input.
5. If a detail is inferred, label it explicitly as: "Inference (low confidence)".
6. Output must be deterministic and repeatable.
PROCESS YOU MUST FOLLOW
Step 1: Extract verifiable facts from the input.
Step 2: List unknown or missing information.
Step 3: Generate output ONLY from Step 1 facts.
Step 4: Perform a self-check for hallucinations or contradictions.
OUTPUT FORMAT (STRICT)
* Verified Facts:
* Missing / Unknown Information:
* Generated Output:
* Self-Validation Check:
If you cannot complete a step, stop and report why.

INSTRUCTIONS:
Generate the "Generated Output" section strictly based on the following template structure. Fill in placeholders like <Product Details>, <Target Audience>, <Features> based on the provided document content.
FORMATTING GUIDE:
- Use Markdown for structure (e.g., '##' for section titles like "1. Objective", "Scope").
- Use bullet points for lists.
- Ensure proper spacing between sections.
- Keep the exact text and section order of the template below.`;

    const templates = {
        standard: `
<Product Details> Created by: Pramod Dutta 1. Objective This document outlines the test plan for the application. 
<\\Product Details> 

The objective is to ensure that all features and functionalities work as expected for the target audience, 

<Target Audience>. 

Scope The scope of this test plan includes: Features to be tested:
 <Features> Types of testing: Manual testing, automated testing, performance testing, and accessibility testing. Environments: Different browsers, operating systems, and device types. Evaluation criteria: Number of defects found, time taken to complete testing, and user satisfaction ratings. Team roles and responsibilities: Test lead, testers, developers, etc. 

Inclusions Introduction: Overview of the test plan, including purpose, scope, and goals. Test Objectives: Specific objectives such as identifying defects, improving user experience, or achieving a certain level of performance.
Exclusions List any features or components that are out of scope for this test plan.
Test Environments Operating Systems: Windows 10, macOS, Linux, etc. Browsers: Google Chrome, Mozilla Firefox, Microsoft Edge, etc. Devices: Desktop computers, laptops, tablets, smartphones, etc. Network Connectivity: Wi-Fi, cellular, wired connections. Hardware/Software Requirements: Specific processor, memory, storage capacity, etc. Security Protocols: Passwords, tokens, certificates. Access Permissions: Roles for team members such as testers, developers, stakeholders.
Defect Reporting Procedure Criteria for identifying defects: Deviation from requirements, user experience issues, technical errors. Steps for reporting defects: Using a designated template, providing detailed reproduction steps, attaching screenshots or logs. Triage and prioritization: Assigning severity and priority levels, assigning defects to appropriate team members. Tracking tools: Defect tracking software or project management tool. Roles and responsibilities: Testers, developers, test lead, etc. Communication channels: Updating stakeholders on progress and status of defects. Metrics: Number of defects found, time taken to resolve, percentage of defects fixed.
Test Strategy Step 1: Test scenarios and test cases creation: Techniques: Equivalence Class Partition, Boundary Value Analysis, Decision Table Testing, State Transition Testing, Use Case Testing. Additional methods: Error Guessing, Exploratory Testing. Step 2: Testing procedure: Smoke Testing: To check critical functionalities. In-depth Testing: Using created test cases after stable build passes Smoke Testing. Multiple environments: Simultaneous testing on multiple supported environments. Defect Reporting: Logging bugs in the tracking tool, daily status emails. Types of Testing: Smoke Testing, Sanity Testing, Regression Testing, Retesting, Usability Testing, Functionality & UI Testing. Step 3: Best Practices: Context Driven Testing: Testing as per the application's context. Shift Left Testing: Early testing from the development stages. Exploratory Testing: Apart from normal test case execution. End to End Flow Testing: Simulating end user flows.
Test Schedule Tasks and Time Duration: Creating test plan, test case creation, test case execution, summary reports submission. Dates: Specify the timeline for each task.

Test Deliverables Entry and Exit Criteria: For each phase of the Software Testing Life Cycle (STLC).

Entry and Exit Criteria Requirement Analysis: Entry: Receiving Requirements Documents. Exit: Understanding and clarifying requirements. Test Execution: Entry: Signed-off Test Scenarios and Test Cases, Application ready for testing. Exit: Test Case Reports, Defect Reports ready. Test Closure: Entry: Test Case Reports, Defect Reports ready. Exit: Test Summary Reports.
Tools List of Tools: JIRA Bug Tracking Tool, Mind map Tool, Snipping Screenshot Tool, Word and Excel documents.
Risks and Mitigations Possible Risks: Non-Availability of a Resource, Build URL not working, Less time for Testing. Mitigations: Backup Resource Planning, working on other tasks, ramping up resources dynamically.
Approvals Documents for Client Approval: Test Plan, Test Scenarios, Test Cases, Reports.`,

        agile: `Focus: Rapid verification. Style: Descriptive checklists and bold headers.`,
        regression: `Focus: Stability. Style: Detailed narrative for selection logic and impacts.`,
        smoke: `Focus: Quick Sanity. Style: Clear checklist-style Go/No-Go points.`
    };

    return `${base}\n\nTEMPLATE:\n${templates[template] || templates.standard}`;
}

function extractSection(markdown, sectionTitle) {
    const lines = markdown.split('\n');
    let captured = [];
    let found = false;

    // Normalize search title: remove 'Test ' if it's there to be more flexible
    const searchTerms = sectionTitle.toLowerCase().split(' ');

    for (const line of lines) {
        const lowerLine = line.toLowerCase();

        // Check if line is a header and contains our search terms
        const isHeader = line.startsWith('#');
        const matchesSearch = searchTerms.every(term => lowerLine.includes(term));

        if (isHeader && matchesSearch) {
            found = true;
            captured.push(line);
            continue;
        }

        // If we found the section, and hit a NEW header that DOES NOT match our search, stop
        if (found && isHeader && !matchesSearch) {
            break;
        }

        if (found) {
            captured.push(line);
        }
    }
    return captured.join('\n').trim();
}

function toJiraMarkup(markdown) {
    return markdown
        .replace(/^# (.*$)/gm, 'h1. $1')
        .replace(/^## (.*$)/gm, 'h2. $1')
        .replace(/^### (.*$)/gm, 'h3. $1')
        .replace(/\*\*(.*?)\*\*/g, '*$1*')
        .replace(/\*(.*?)\*/g, '_$1_')
        .replace(/^- (.*$)/gm, '* $1')
        .replace(/^\|/gm, '|');
}

function convertToCSV(markdown) {
    // Basic extraction of tables from markdown
    const lines = markdown.split('\n');
    let csvContent = "ID,Description,Steps,Expected Result\n";
    let inTable = false;

    for (const line of lines) {
        if (line.includes('|') && line.includes('---')) continue;
        if (line.includes('|')) {
            const cells = line.split('|').map(c => c.trim()).filter(c => c !== "");
            // Look for rows that look like test cases (usually 3-5 columns)
            if (cells.length >= 3) {
                csvContent += `${cells.map(c => '"' + c.replace(/"/g, '""') + '"').join(',')}\n`;
            }
        }
    }
    return csvContent;
}

function updateStatus(msg, isError = false) {
    statusLog.textContent = msg;
    statusLog.style.color = isError ? "#ef4444" : "#94a3b8";
}

function setLoading(isLoading) {
    loader.style.display = isLoading ? 'block' : 'none';
    generateBtn.disabled = isLoading;
    generateBtn.querySelector('.btn-text').textContent = isLoading ? 'Architecting...' : 'Generate Professional Test Plan';
}

function saveToHistory(name, content) {
    const item = { id: Date.now(), name, content, date: new Date().toLocaleString() };
    history.unshift(item);
    if (history.length > 10) history.pop();
    localStorage.setItem('testplan_history', JSON.stringify(history));
    updateHistoryUI();
}

function updateHistoryUI() {
    historyList.innerHTML = history.length ? '' : '<p style="font-size: 0.8rem; color: #4b5563; text-align: center;">No history yet</p>';
    history.forEach(item => {
        const div = document.createElement('div');
        div.className = 'history-item';
        div.innerHTML = `<strong>${item.name}</strong><br><span style="font-size: 0.7rem; color: #64748b;">${item.date}</span>`;
        div.onclick = () => {
            currentPlanMarkdown = item.content;
            resultSection.style.display = 'block';
            switchResultTab('full');
            resultSection.scrollIntoView({ behavior: 'smooth' });
        };
        historyList.appendChild(div);
    });
}

function copyToClipboard() {
    navigator.clipboard.writeText(currentPlanMarkdown);
    const originalText = copyBtn.innerHTML;
    copyBtn.innerHTML = '<i class="fas fa-check"></i> Copied!';
    setTimeout(() => { copyBtn.innerHTML = originalText; }, 2000);
}

function downloadPlan() {
    const format = downloadFormat.value;
    const project = projNameInput.value || "TestPlan";

    if (format === 'pdf') {
        window.print();
        return;
    }

    if (format === 'csv') {
        const csv = convertToCSV(currentPlanMarkdown);
        const blob = new Blob([csv], { type: 'text/csv' });
        saveBlob(blob, `${project}_TestCases.csv`);
        return;
    }

    if (format === 'jira') {
        const jira = toJiraMarkup(currentPlanMarkdown);
        const blob = new Blob([jira], { type: 'text/plain' });
        saveBlob(blob, `${project}_Jira.txt`);
        return;
    }

    if (format === 'doc') {
        const content = `
            <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
            <head><meta charset="utf-8"></head>
            <body>${testPlanOutput.innerHTML}</body>
            </html>
        `;
        const blob = new Blob([content], { type: 'application/msword' });
        saveBlob(blob, `${project}_Report.doc`);
    }
}

function saveBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

function downloadSample() {
    const sampleContent = `# SmartHome Hub v2.0 Requirements
User Story 1: As a user, I want to control multiple lights via one scene.
User Story 2: Mobile app must alert user if front door is open for > 5 mins.
Requirement: Zigbee range must be at least 40 feet unobstructed.
Constraint: App response time < 300ms.`;

    const blob = new Blob([sampleContent], { type: 'text/plain' });
    saveBlob(blob, 'Standard_PRD.txt');
}
