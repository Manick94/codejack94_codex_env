# ContractorOS

AI-first CRM + ERP + Project OS for MEP contractors in India.

## Tech Stack
- Frontend: Next.js + TypeScript + Tailwind
- Backend: Node.js + Express + Prisma
- DB: PostgreSQL
- Queue: Redis + BullMQ
- Auth: JWT + RBAC
- Infra: Docker Compose

## Modules
- CRM pipeline with lead activities
- Client database and project history
- Project milestones and engineer assignment
- Quotation BOQ builder and auto totals
- Inventory and procurement
- Invoicing and payments
- Automation engine (event rules)
- AI assistant layer + document parser + WhatsApp bridge

## Quick Start
```bash
cd contractor-os/docker
docker-compose up --build
```

Services:
- Frontend: http://localhost:3000
- Backend: http://localhost:4000

## Default Seed User
- Email: `admin@contractoros.local`
- Password: `admin123`

## Repository Structure
```text
contractor-os/
  frontend/
  backend/
  services/
    ai-service/
    automation-engine/
    document-parser/
  database/prisma/
  docker/
  docs/
```

## Setup Without Docker
```bash
# backend
cd backend
npm install
npm run prisma:generate
npm run dev

# frontend
cd ../frontend
npm install
npm run dev
```

## License Suggestion
MIT
