# EduVora Support Portal (i18n + Live Express/Zoho Desk)

Responsive support portal built with **React + Vite + Tailwind CSS**. Every user-facing string is externalized in `src/assets/locales/i18n/en.json` and wired to your shared Express `/support/*` backend.

## Quick Start

```bash
npm install
cp .env.example .env
npm run dev
```

Runs on `http://localhost:5174` so your main EduVora user app can stay on `http://localhost:5173`.

See `ARCHITECTURE.md` for full folder structure, i18n usage, and the Express API contract.
