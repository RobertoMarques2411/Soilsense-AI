# SoilSense AI

**Understand Your Soil. Unlock Better Growth.**

SoilSense AI is a local-first, functional web prototype exploring accessible, honest, and beginner-friendly integrated soil intelligence for households, beginner gardeners, students, communities, and small-scale growers.

> **Important Prototype Status:** SoilSense AI is currently a software prototype under development, **not** a physical soil sensor, laboratory-grade testing device, or commercially validated agronomic system. Demo records are clearly labeled as simulated sample data.

## Motivation & Origin Story

The concept was inspired by a young person from **Maliana, Timor-Leste**, who helped his mother grow vegetables in their backyard and wondered why some plants thrived while others struggled in the very same household environment. Limited local access to soil pH testing and practical agricultural guidance motivated a transparent digital tool that emphasizes observation and evidence before applying agricultural inputs.

## Key Features (Implemented in v0.1 Prototype)

- **Integrated Soil Intelligence Wizard**: Chemical, Physical, and Biological dimensions with manual observation options. Unknown values stay unknown and are never filled with fake defaults.
- **Soil Health Indicator Score (0–100)**: Transparent, configurable scoring engine separating the indicator score, dimension sub-scores, core data completeness, and reliability warnings — with a Recharts radar chart and text alternative.
- **Rule-Based Plant Diagnosis**: 19-symptom library + **10 simulated demo scenarios** returning plausible contributing factors ranked by rule priority (never fake statistical confidence %), supporting/conflicting evidence, actions to avoid, missing info, and a 7-day monitoring plan.
- **Smart Crop Recommendation**: 15 editable crop profiles (`Tomato`, `Chili`, `Spinach`, `Mustard Greens`, `Lettuce`, `Cabbage`, `Carrot`, `Cucumber`, `Eggplant`, `Green Beans`, `Basil`, `Onion`, `Kale`, `Radish`, `Okra`) with search, category filter, favorites, comparison table, and detail views.
- **Action Plans**: Convert assessments or diagnoses into immediate, short-term, and long-term tasks with observation notes and progress tracking.
- **My Gardens (CRUD)**: 4 coherent demo gardens (`Mother's Backyard Garden`, `Healthy Vegetable Patch`, `Compact Soil Garden`, `Container Gardening`) with create/edit/duplicate/archive/restore/delete and plant tracking.
- **History & Monitoring**: Discrete bar-chart snapshots (avoiding misleading continuous trend lines) and side-by-side assessment comparison with measurement-method mismatch warnings.
- **Soil Learning Center**: 18 bilingual beginner-friendly articles with search, category filter, bookmarks, reading progress, and glossary terms.
- **SoilSense AI Assistant (Local Demo Mode)**: Deterministic English & Bahasa Indonesia educational assistant clearly labeled *Demo Assistant — Predefined educational responses*. Live AI sits behind an optional `AssistantProvider` interface (disabled when no secure backend is configured).
- **Data Transparency Center**: Documents capabilities, limitations, `DataSourceBadge` legend, scoring formula, and agronomy reference verification status.
- **Export & Reporting**: JSON export, CSV export (missing values stay `Not Available`, never `0`), and print-friendly report view.
- **Internationalization**: Full English (`en`) and Bahasa Indonesia (`id`) support with persistent preference. **Tetum (Tetun)** is planned as a future milestone after proper translation validation.
- **Offline-Friendly Local Storage**: Dexie (IndexedDB) with graceful automatic in-memory fallback and Zod-validated localStorage sessions.

## Tech Stack

- **Frontend**: React 19, TypeScript (strict mode), Vite 6, Tailwind CSS 4
- **Routing & Forms**: React Router 7, Zod validation
- **Visualization & UI**: Recharts, Lucide React, Sonner toasts
- **Local Storage**: Dexie (IndexedDB) + validated `localStorage` wrapper
- **Localization**: i18next, react-i18next
- **Testing & Quality**: Vitest, React Testing Library, ESLint, Prettier

## Project Structure

```text
├── public/
│   └── favicon.svg
├── src/
│   ├── app/
│   │   ├── layouts/AppLayout.tsx
│   │   ├── providers/AppProvider.tsx
│   │   └── router/RouteGuard.tsx
│   ├── components/
│   │   ├── feedback/ErrorBoundary.tsx
│   │   └── shared/
│   ├── data/
│   │   ├── articles/
│   │   ├── crops/
│   │   ├── demo/
│   │   └── references/
│   ├── domain/
│   │   ├── diagnosis/
│   │   ├── models/
│   │   ├── recommendations/
│   │   ├── scoring/
│   │   └── validation/
│   ├── locales/
│   │   ├── en/
│   │   └── id/
│   ├── pages/
│   ├── services/
│   │   ├── assistant/
│   │   ├── export/
│   │   ├── session/
│   │   └── storage/
│   ├── tests/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
└── vitest.config.ts
```

## Getting Started

Prerequisites: **Node.js 18+** and **npm**.

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type-check with TypeScript strict mode
npm run typecheck

# Lint with ESLint
npm run lint

# Run unit & component tests with Vitest
npm run test

# Create production build
npm run build

# Preview production build
npm run preview
```

## Demo Access

No signup, email, password, or backend is needed:
1. Open the app in your browser (default `http://localhost:5173`).
2. Click **Explore Demo** on the landing page (or **Continue as Demo** on `/login`).
3. A versioned local demo session (`Soil Explorer`) persists across refreshes and can be ended via **Log out**.
4. You can reset demo data or clear all local storage anytime in **Settings**.

## Environment Variables

Copy `.env.example` to `.env` if needed. **All variables are optional** — the app runs fully without them. Never place private API keys in `VITE_` variables.

- `VITE_ASSISTANT_API_URL` — Optional HTTPS backend endpoint for future Live AI Assistant integration (disabled when unset).
- `VITE_APP_ENV` — Optional environment label.

## Implemented vs. Future Capabilities

| Capability | Status |
|---|---|
| Demo Mode & Local Persistence (IndexedDB) | Implemented |
| Manual + Partial Soil Assessment & Scoring | Implemented |
| Deterministic Rule-Based Diagnosis (10 Demo Scenarios) | Implemented |
| Crop Matching (15 Crops) & Comparison | Implemented |
| Action Plans, History & Method-Mismatch Warnings | Implemented |
| 18-Article Learning Center & Local Demo Assistant | Implemented |
| English & Bahasa Indonesia UI | Implemented |
| Live LLM AI Backend (`RemoteAssistantProvider`) | Planned (interface ready, disabled) |
| Real Cloud Authentication / Registration | Planned (disabled in prototype) |
| Physical Sensors (pH, Moisture, Temp, EC) & Lab Imports | Planned |
| Weather API Integration & Tetum Localization | Planned (requires validation) |

## Scientific Integrity & Limitations

- A photo alone **cannot** measure NPK, pH, EC, CEC, organic carbon, salinity, microbial activity, or exact fertilizer doses.
- Illustrative scoring bands and crop pH ranges are configurable prototype starting points — not universal scientific standards.
- SoilSense AI does **not** replace accredited soil laboratory testing or local agricultural extension guidance.

## Privacy Notes

All data in this prototype remains inside your browser. No passwords are collected or stored, no API keys are exposed in client code, and no user input is sent to external services.
