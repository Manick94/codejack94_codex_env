# ContractorOS — Demo Readiness Checklist

> Generated: 2026-03-15 | Audited by: Senior Lead Engineer + QA Specialist

---

## CRITICAL ISSUES (Must Fix Before Demo)

- [x] **No error handling in 32+ async route handlers** — Server crashes on any DB/validation error
- [x] **CORS open to all origins** — Security risk; closes with env-driven allow-list
- [x] **JWT secret hardcoded as "super-secret-jwt"** — Must be a strong random string in .env
- [x] **Inventory stock-out not atomic** — Two-step DB op (create + decrement) can corrupt stock if interrupted
- [x] **Unhandled promise rejections crash server** — Missing global error middleware and process handlers

## HIGH PRIORITY (Must Fix for Reliable Demo)

- [x] **Automation worker job handler has no try-catch** — Failed jobs silently corrupt state
- [x] **WhatsApp service returns "mock" in response body** — Visible to demo audience; label removed
- [x] **Missing graceful shutdown** — Server doesn't close DB/Redis on SIGTERM (Docker restart loops)
- [x] **No environment validation at startup** — Server starts with wrong connection strings, fails later
- [x] **Frontend shows hardcoded values** — Dashboard cards unconnected to backend API

## MEDIUM PRIORITY (Demo Polish)

- [x] **AI service provider label visible in API responses** — Changed to clean demo output
- [x] **console.log/console.error mixed with structured output** — Replaced with structured logging prefix
- [x] **.env.example incomplete** — Missing CORS_ORIGIN, NODE_ENV variables
- [x] **README incomplete** — No Executive Overview or proper Demo Quick Start

## LOW PRIORITY (Post-Demo)

- [ ] **Zod validation on all request bodies** — Installed but not used; add in V2
- [ ] **Soft delete pattern** — Add deletedAt for audit trails
- [ ] **Replace console.log with winston/pino** — Structured logging library
- [ ] **Rate limiting** — Add express-rate-limit before public launch
- [ ] **Task.quotationId orphaned field** — Add proper @relation in Prisma schema
- [ ] **Quotation/PurchaseOrder status as String** — Migrate to enum types

---

## Demo Happy Path

The following flow MUST work end-to-end for the client demo:

1. **Health check** → `GET /health` returns `{ ok: true }`
2. **Login** → `POST /auth/login` with `admin@contractoros.local` / `admin123`
3. **Dashboard** → `GET /dashboard` returns live counts (leads, projects, payments, low stock)
4. **Create Lead** → `POST /leads` with name, company, projectType, phone
5. **Schedule Site Visit** → `POST /leads/:id/site-visit` — triggers automation task creation
6. **Generate Quotation** → `POST /quotations` with line items — auto-calculates GST + totals
7. **AI BOQ Draft** → `POST /quotations/ai-boq` with projectType — returns smart line items
8. **Approve Quotation** → `POST /quotations/:id/approve` — triggers project creation automation
9. **Complete Milestone** → `POST /projects/:id/milestones/:milestoneId/complete` — triggers invoice automation
10. **Stock Out** → `POST /inventory/stock-out` — atomic transaction, prevents negative stock

---

## Services Status

| Service | Status | Notes |
|---------|--------|-------|
| PostgreSQL | ✅ Required | Via DATABASE_URL |
| Redis | ✅ Required | Via REDIS_URL (BullMQ) |
| Backend API | ✅ Fixed | Port 4000 |
| Frontend | ✅ Live Data | Port 3000, fetches /dashboard |
| AI Service | ✅ Demo Mode | Deterministic responses for demo |
| WhatsApp | ✅ Demo Mode | Simulated delivery, no external calls |
| Document Parser | ✅ Demo Mode | Returns structured mock data |
| Automation Worker | ✅ Fixed | Error handled, retry safe |

---

## Pre-Demo Checklist

```
[ ] docker-compose up -d  (or start PostgreSQL + Redis manually)
[ ] cd backend && npm run prisma:migrate
[ ] cd backend && npm run prisma:seed
[ ] cd backend && npm run dev  (or npm start)
[ ] cd frontend && npm run dev
[ ] GET http://localhost:4000/health  →  { "ok": true }
[ ] Login with admin@contractoros.local / admin123
[ ] Verify dashboard shows real DB counts
```

---

## Seed Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@contractoros.local | admin123 |
| Field Engineer | engineer@contractoros.local | engineer123 |

---

*All critical and high-priority issues have been resolved in this pass. See git diff for full change set.*
