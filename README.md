# BASDLI507 – DebugLab

A functional local browser application for the AI-assisted debugging lab.

## Launch the application
1. Extract this ZIP.
2. Open `web/index.html` in Chrome, Edge, or Firefox.
3. Use the left navigation to access Code Workspace, Bug Scenarios, Advanced Lab, Documentation, and Lab Report.

## What changed in v2
- Fixed the fatal `SyntaxError` in `web/app.js` (doubled backslashes in every regex) that disabled Analyze and all other buttons.
- Analyzer now reports line numbers, root cause and fix for every finding.
- Bug ledger with answer key; manual/AI ticks auto-compute the comparison table and accuracy delta.
- Advanced Lab shows buggy vs fixed code with live demos for AB1, AB5, AB6.
- Viva practice and root-cause template added to the report page.

## Features
- Editable code workspace with JavaScript, Python, and SQL/Node.js sample loaders.
- Lightweight transparent pattern-based static checks. These are hints, not a full compiler or AI model.
- Generates a structured prompt to paste into an AI assistant for deeper review.
- Reference fix snippets for the three core scenarios.
- Six advanced bug scenario explanations.
- Markdown documentation generator.
- Manual-vs-AI comparison form and CSV export.
- Lab report Markdown export.

## Important
This is a client-side educational tool. It does not connect to a generative AI API or execute arbitrary pasted code. The analyzer is intentionally heuristic; always review code and run tests yourself. Buggy examples are for learning only and must never be deployed.

## Source and tests
`examples/buggy/` contains intentionally flawed examples. `examples/fixed/` contains corrected reference implementations. `advanced/` contains advanced scenario code. Run Python tests using `python -m unittest discover -s tests -v` and Node tests using `node --test tests/*.test.js` (Node.js 18+).
