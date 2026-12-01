# EduVora Support Portal — Architecture

## 1. System Overview

This portal is a responsive React frontend for support agents that consumes the **same Node.js/Express backend** already serving the user-facing `HelpSupport.jsx` page, with **zero hardcoded UI copy** (all text comes from `src/assets/locales/i18n/en.json`).

```
┌─────────────────────────────────┐      ┌──────────────────────────────────┐
│  User App (HelpSupport.jsx)     │      │  Support Portal (This Project)   │
│  - Customer ticket list/create  │      │  - All-tickets 3-pane desk       │
│  - Customer reply (impersonated)│      │  - Agent reply & internal notes  │
│  - Dynamic FAQs + Tawk.to       │      │  - Ticket status/priority/cat    │
└────────────────┬────────────────┘      │  - Live faqs.json editor         │
                 │                       │  - 100% i18n via en.json         │
                 │                       └────────────────┬─────────────────┘
                 └───────────────────┬────────────────────┘
                                     ▼
                    ┌────────────────────────────────┐
                    │   Shared Express Backend       │
                    │   /support/* (routes/support)  │
                    └────────┬──────────────┬────────┘
                             │              │
                             ▼              ▼
                  ┌────────────────┐ ┌──────────────────┐
                  │  Zoho Desk API │ │ config/faqs.json │
                  └────────────────┘ └──────────────────┘
```

## 2. Folder Structure

```
src/
├── assets/
│   └── locales/
│       └── i18n/
│           └── en.json        # Single source of truth for ALL UI text, labels, errors & templates
├── i18n/
│   └── I18nContext.jsx        # React Context + useI18n() hook + standalone t() helper with {{var}} interpolation
├── config/
│   └── env.js                 # Vite env parsing, API URLs, status/priority Tailwind style maps
├── utils/
│   ├── formatters.js          # Date/time formatting, HTML stripping, avatar URL builder
│   └── zohoCleaner.js         # Bounce filter, quote/rating footer stripping, Zoho ticket mapper
├── services/
│   └── supportApi.js          # Fetch wrapper for all /support/* endpoints (credentials: 'include')
├── hooks/
│   ├── useTickets.js          # Queue, conversations, create, agent reply, and PATCH state
│   └── useFaqs.js             # Live GET/PUT faqs.json state & {{MIN_WITHDRAWAL_AMOUNT}} hydration
├── components/
│   ├── layout/
│   │   ├── BrandLogo.jsx      # EduVora portal mark
│   │   ├── Sidebar.jsx        # Desktop collapsible sidebar + Mobile slide-over drawer
│   │   ├── Header.jsx         # Responsive top bar + language selector + profile dropdown
│   │   ├── MobileBottomNav.jsx# 5-tab fixed mobile navigation bar
│   │   └── Footer.jsx         # 5-column desktop / collapsible accordion mobile footer
│   └── modals/
│       └── NewTicketModal.jsx # Create ticket modal (POST /support/tickets)
└── pages/
    ├── DashboardPage.jsx      # Live KPI overview, queue summary, priority & recent tickets
    ├── TicketsDeskPage.jsx    # 3-pane desktop / mobile master-detail + slide-up Info sheet
    ├── KnowledgeBasePage.jsx  # Live faqs.json viewer, add/delete, copy & export JSON
    ├── CustomersPage.jsx      # Contact directory derived from Zoho tickets
    └── SettingsPage.jsx       # Express connection diagnostics & endpoint checklist
```

## 3. Adding Another Language

1. Duplicate `src/assets/locales/i18n/en.json` to `src/assets/locales/i18n/hi.json` (or any locale code) and translate the values.
2. Register the new locale in `src/i18n/I18nContext.jsx` inside `LOCALES`.
3. Add the language option under `languages` in `en.json` / `hi.json`.

## 4. Express Backend API Contract (`/support/*`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/support/tickets` | Fetch all department tickets (when `email` is omitted) |
| `POST` | `/support/tickets` | Create a ticket with Zoho contact linking & top-level `email` |
| `GET` | `/support/tickets/:id/conversations` | Fetch Zoho threads & comments for a ticket |
| `POST` | `/support/tickets/:id/agent-reply` | Send outgoing agent email reply or private internal note |
| `PATCH` | `/support/tickets/:id` | Update `status`, `priority`, or `category` in Zoho Desk |
| `GET` | `/support/faqs` | Serve `config/faqs.json` (`categories`, `quickTopics`, `faqs`) |
| `PUT` | `/support/faqs` | Persist Knowledge Base edits back to `config/faqs.json` |
