# OutreachIQ

OutreachIQ is a React and Vite frontend for a lead management and outreach workspace. The frontend interface is available for preview while backend integration is in progress.

## Run the frontend

```powershell
cd frontend
npm ci
npm run dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`).

## Current project status

- The frontend includes workspace, leads, campaigns, templates, analytics, follow-up, and email-studio screens.
- The login screen opens a local preview without an account or password.
- Actions use temporary in-memory preview data so the interface can be demonstrated without a backend.
- Preview data resets when the page is refreshed. It is not written to browser storage, a database, or an online service.
- Account screens are UI previews only; no real authentication or accounts are implemented.
- Email and AI integrations are not connected. Draft text is sample output and the send action does not send email.
- Backend, database, API, authentication, and service integrations are planned work.

## Checks

Run these commands from `frontend`:

```powershell
npm test
npm run lint
npm run build
```

## Project structure

```text
.
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── api.js       # Temporary in-memory preview adapter and demo credentials
│   │   └── App.jsx
│   ├── package.json
│   └── vite.config.js
└── sample_leads.csv
```
