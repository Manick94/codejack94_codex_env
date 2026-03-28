# ContractorOS

> **AI-first CRM + ERP + Project OS for MEP contractors in India.**
> Built for Electrical, Fire Safety, CCTV, and EPC contractors who need a single pane of glass from lead to cash collection.

---

## Executive Overview

ContractorOS eliminates the chaos of spreadsheets, WhatsApp forwards, and manual invoicing that most MEP contractors live with today. It provides:

| Problem | ContractorOS Solution |
|---|---|
| Leads tracked in Excel / WhatsApp | Structured CRM pipeline with stage tracking and AI activity summaries |
| Quotations built manually in Word | BOQ builder with GST auto-calculation and AI-generated line items |
| Project milestones forgotten | Milestone tracker with automated invoice generation on completion |
| Inventory managed by memory | Real-time stock tracking with low-stock alerts and atomic transactions |
| Payments chased informally | Invoice ledger with payment logging and receivables dashboard |
| No audit trail for site engineers | Task assignments, activity logs, and automation event history |

**Key differentiators:**
- **Automation Engine** — event-driven rules create tasks, projects, and invoices automatically (zero clicks)
- **AI Assistant** — summarizes field notes, suggests next actions, generates BOQ drafts for Fire/CCTV/EPC projects
- **WhatsApp Bridge** — send follow-up messages and payment reminders directly from the platform
- **Document Parser** — extracts scope, BOQ, and commercial terms from tender PDFs

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14 + TypeScript + Tailwind CSS |
| Backend | Node.js + Express + TypeScript |
| ORM | Prisma 5 |
| Database | PostgreSQL |
| Queue | Redis + BullMQ |
| Auth | JWT + RBAC (role-based access) |
| AI (Demo) | Deterministic local responses (swap in OpenAI key for GPT-4o) |

---

## Modules

- **CRM** — Lead pipeline (Enquiry → Site Visit → Proposal → Won/Lost) with activity log
- **Clients** — Company database with project and payment history
- **Projects** — Stage tracker, milestone manager, engineer assignment
- **Quotations** — BOQ builder, auto GST totals, AI draft, approval workflow
- **Inventory** — Stock items, atomic STOCK_IN / STOCK_OUT, low-stock dashboard
- **Procurement** — Vendor directory, purchase orders
- **Invoices** — Milestone-linked billing, GST calculation, payment collection
- **Tasks** — Assigned work items, auto-created by automation events
- **Automation Engine** — Event-driven rules: site visit → task, quotation approved → project, milestone done → invoice
- **AI Layer** — Summarize notes, suggest next action, generate BOQ, parse tender documents
- **WhatsApp Bridge** — Programmatic message delivery via WhatsApp Cloud API

---

## Demo Quick Start

### Prerequisites
- Docker + Docker Compose **or** PostgreSQL 14+ and Redis 7+ installed locally
- Node.js 20+

### Option A — Docker (Recommended for Demo)

```bash
# 1. Clone and enter the repo
git clone <repo-url>
cd contractor-os

# 2. Start all services (Postgres, Redis, Backend, Frontend)
docker-compose up --build -d

# 3. Seed demo data (run once)
docker-compose exec backend npm run prisma:migrate
docker-compose exec backend npm run prisma:seed
```

Services will be available at:
| Service | URL |
|---|---|
| Frontend Dashboard | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| Health Check | http://localhost:4000/health |

### Option B — Local (Without Docker)

```bash
# Step 1: Backend
cd contractor-os/backend
cp .env.example .env          # Edit DATABASE_URL, REDIS_URL, JWT_SECRET
npm install
npm run prisma:generate
npm run prisma:setup          # ← ONE COMMAND: pushes schema + seeds demo data
npm run dev                   # Starts on http://localhost:4000

# Step 2: Frontend (new terminal)
cd contractor-os/frontend
# .env.local already exists pointing to http://localhost:4000
npm install
npm run dev                   # Starts on http://localhost:3000
```

> **If `prisma:setup` fails** (DB not running), start PostgreSQL first then retry:
> ```bash
> # macOS:  brew services start postgresql
> # Ubuntu: sudo service postgresql start
> # Windows: Start "PostgreSQL" from Services panel or use pgAdmin
> ```

### Step 3: Verify

```bash
curl http://localhost:4000/health
# Expected: {"ok":true,"db":"connected","uptime":5}
```

---

## Demo Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@contractoros.local | admin123 |
| Field Engineer | engineer@contractoros.local | engineer123 |

---

## Demo Happy Path

Walk through these steps live with the client:

1. **Login** → `POST /auth/login` — get JWT token
2. **Dashboard** → `GET /dashboard` — see live lead count, active projects, revenue pipeline, low stock
3. **Create Lead** → `POST /leads` — new enquiry from Asha Singh, Fire Alarm project ₹12.5L
4. **Log Activity** → `POST /leads/:id/activities` — field notes auto-summarised by AI
5. **Schedule Site Visit** → `POST /leads/:id/site-visit` — automation creates engineer task instantly
6. **Generate Quotation** → `POST /quotations` — line items with GST auto-calculated
7. **AI BOQ Draft** → `POST /quotations/ai-boq` — AI generates Fire Alarm BOQ in seconds
8. **Approve Quotation** → `POST /quotations/:id/approve` — automation creates project
9. **Complete Milestone** → `POST /projects/:id/milestones/:milestoneId/complete` — automation raises invoice with 18% GST
10. **Stock Out** → `POST /inventory/stock-out` — atomic stock decrement with guard against negative stock

---

## Environment Variables

See [backend/.env.example](backend/.env.example) and [frontend/.env.example](frontend/.env.example) for the complete reference.

**Minimum required for backend:**
```
DATABASE_URL=postgresql://...
JWT_SECRET=<48-char random string>
```

Generate a strong JWT secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

---

## Repository Structure

```
contractor-os/
├── backend/
│   ├── src/
│   │   ├── index.ts              # Express app entry, error middleware, graceful shutdown
│   │   ├── seed.ts               # Demo data seeder
│   │   ├── lib/
│   │   │   ├── prisma.ts         # Prisma client singleton
│   │   │   └── redis.ts          # IORedis connection
│   │   ├── middleware/
│   │   │   └── auth.ts           # JWT verify + RBAC requireRole helper
│   │   ├── routes/               # One file per domain (leads, projects, etc.)
│   │   ├── services/
│   │   │   ├── aiService.ts      # AI summarise / BOQ / next-action (local demo + OpenAI)
│   │   │   ├── automationEngine.ts # BullMQ queue emitter
│   │   │   ├── documentParser.ts # Tender/drawing PDF parser
│   │   │   └── whatsappService.ts # WhatsApp Cloud API wrapper
│   │   └── workers/
│   │       └── automationWorker.ts # BullMQ job processor
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── app/
│   │   ├── layout.tsx
│   │   └── page.tsx              # Server component — fetches live /dashboard data
│   ├── components/
│   │   ├── dashboard-card.tsx
│   │   └── quick-actions.tsx
│   ├── .env.example
│   └── package.json
├── database/
│   └── prisma/
│       └── schema.prisma         # Full Prisma schema (all 15 models)
├── docs/
│   ├── api.md                    # API endpoint reference
│   └── architecture.md          # System design overview
├── DEMO_READINESS_CHECKLIST.md   # Production audit + checklist
└── README.md
```

---

## License

MIT
