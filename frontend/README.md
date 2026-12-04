# FraserCare PMS

React frontend for the FraserCare pharmacy management system. The visual reference is the Prescription Add screen. P1-01 connects only patient name and medicine to the prescription status workflow.

## Run

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Node.js 22 or newer is required.

The workspace did not include an API or Entra app registration. Leave the environment values empty to sign in with the labelled demo session and use fictional browser data. Copy `.env.example` to `.env` when the API and Entra settings are available.

```bash
npm run lint
npm test
npm run build
```

## P1-01 contract

When `VITE_API_BASE_URL` is set, requests use a Microsoft Entra access token and these routes:

- `POST /api/prescriptions` with `{ patientName, drugName }`
- `GET /api/prescriptions`
- `GET /api/prescriptions/{id}`
- `POST /api/prescriptions/{id}/status` with `{ status }`
- `GET /api/audit-events`

Status values are `Pending`, `InProgress`, and `Completed`. The client only requests the next status. The server is expected to record an audit event for every successful change.

Visit number, diagnosis tests, schedule, days, referral, fee, symptoms, and advice are shown as demo-only and are not submitted.
