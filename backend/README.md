# SmartFarm Backend

## Setup

- Copy `.env.example` to `.env` and fill in secrets
- Run Postgres (see root `docker-compose.yml`) or set `DATABASE_URL`
- Install deps: `npm install`
- Run migrations + seed on start automatically
- Start dev: `npm run dev`

## API

- Auth: `POST /api/auth/register`, `POST /api/auth/login`
- Warehouses: `GET /api/warehouses`, `POST /api/warehouses`, `GET /api/warehouses/:id`, `PUT /api/warehouses/:id`
- Rentals: `POST /api/rentals`, `GET /api/rentals/mine`
- Shipments: `POST /api/shipments`, `GET /api/shipments/warehouse/:warehouseId`
- Payments: `POST /api/payments`, `GET /api/payments/rental/:rentalId`
- Reports: occupancy JSON/CSV/PDF `/api/reports/warehouse-occupancy/:warehouseId[.csv|.pdf]`
- Invoices: `GET /api/invoices/:id.pdf`
- Irrigation: `POST /api/irrigation/schedule`
- Soil: `POST /api/soil/analyze`
- Admin: Crop rules CRUD `/api/admin/crop-rules`

Auth: Bearer JWT required for protected endpoints.
