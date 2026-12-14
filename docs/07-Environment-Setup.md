# Environment Setup Guide

## Document Control
- **Document ID:** DOC-07-ENVIRONMENT-SETUP
- **Version:** 1.1.0
- **Author:** Hariprasath Chinnadurai
- **Document Status:** Draft / Phase 2A Complete

---

## 1. Prerequisites
- Node.js (v18+ recommended, v22 installed)
- npm (v10+)
- Git
- VS Code with GitHub Copilot extension

## 2. Installation & Setup
```bash
# Clone the repository
git clone <repository-url>
cd spreadjs-ai-quality-engineering

# Install dependencies (including @mescius/spread-sheets)
npm install

# Run Playwright browsers
npx playwright install

# Start local development server
npm run dev
```

## 3. Revision History
| Version | Date | Author | Description |
| :--- | :--- | :--- | :--- |
| 1.0.0 | 2026-12-13 | Hariprasath Chinnadurai | Initial draft for Phase 1 |
| 1.1.0 | 2026-12-13 | Hariprasath Chinnadurai | Added SpreadJS package setup instructions |
