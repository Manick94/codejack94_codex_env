# ContractorOS API

Base URL: `http://localhost:4000`

## Auth
- `POST /auth/register`
- `POST /auth/login`

## CRM
- `POST /leads`
- `GET /leads`
- `POST /leads/:id/activities`
- `POST /leads/:id/site-visit`

## Clients
- `POST /clients`
- `GET /clients`

## Projects
- `POST /projects`
- `GET /projects`
- `POST /projects/:id/milestones`
- `POST /projects/:id/milestones/:milestoneId/complete`

## Quotations
- `POST /quotations`
- `GET /quotations`
- `POST /quotations/ai-boq`
- `POST /quotations/:id/approve`

## Inventory
- `POST /inventory`
- `GET /inventory`
- `POST /inventory/stock-in`
- `POST /inventory/stock-out`

## Procurement
- `POST /procurement/vendors`
- `GET /procurement/vendors`
- `POST /procurement/purchase-orders`

## Invoices
- `POST /invoices`
- `GET /invoices`
- `POST /invoices/:id/payments`

## Tasks
- `POST /tasks`
- `GET /tasks`

## AI + Document Parser
- `POST /ai/summarize`
- `POST /ai/next-action`
- `POST /ai/parse-document`

## WhatsApp
- `POST /whatsapp/send`

## Dashboard
- `GET /dashboard`
