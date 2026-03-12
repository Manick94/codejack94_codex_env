# ContractorOS Architecture

## System Context

```mermaid
flowchart LR
  U[Web/Mobile User] --> F[Next.js Frontend]
  F --> B[Express API Backend]
  B --> P[(PostgreSQL + Prisma)]
  B --> R[(Redis)]
  B --> Q[BullMQ Automation Queue]
  Q --> W[Automation Worker]
  B --> A[AI Provider Adapter\nOpenAI/Ollama/Local]
  B --> S[S3 Compatible Storage]
  B --> WA[WhatsApp Cloud API]
```

## Modular Services
- **CRM + Client Service**: leads, activities, client history.
- **Project Service**: milestones, assignments, notes.
- **Quotation Engine**: BOQ, versioning, totals.
- **Inventory + Procurement**: stock movement and purchase orders.
- **Invoicing + Payments**: milestone billing and tracking.
- **Automation Engine**: workflow events and jobs.
- **AI Layer**: summarization, follow-up recommendations, BOQ draft.

## ER Diagram

```mermaid
erDiagram
  ROLE ||--o{ USER : has
  CLIENT ||--o{ PROJECT : owns
  CLIENT ||--o{ QUOTATION : requests
  CLIENT ||--o{ INVOICE : billed
  CLIENT ||--o{ PAYMENT : pays
  LEAD ||--o{ LEAD_ACTIVITY : logs
  LEAD ||--o{ TASK : triggers
  QUOTATION ||--o{ QUOTATION_ITEM : contains
  QUOTATION ||--o{ PROJECT : converts_to
  PROJECT ||--o{ PROJECT_MILESTONE : tracks
  PROJECT ||--o{ INVOICE : bills
  PROJECT ||--o{ TASK : contains
  VENDOR ||--o{ PURCHASE_ORDER : receives
  INVENTORY_ITEM ||--o{ INVENTORY_TRANSACTION : moves
  PROJECT ||--o{ INVENTORY_TRANSACTION : allocates
  INVOICE ||--o{ PAYMENT : receives
  USER ||--o{ TASK : assigned
  USER ||--o{ PROJECT : engineer
```

## Security
- JWT auth with RBAC (`ADMIN`, `ENGINEER`, `SALES`, etc.).
- API protected by auth middleware.
- Secrets and provider keys sourced from environment variables.
- Dockerized deployment with isolated service boundaries.
