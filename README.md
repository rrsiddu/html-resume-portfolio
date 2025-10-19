# SmartFarm System (AI-Powered Storage, Irrigation, Soil)

## Stack
- Frontend: React (Vite), Recharts
- Backend: Node.js (Express), PostgreSQL
- Auth: JWT with RBAC (farmer, warehouse_manager, admin)
- Reports: CSV/PDF exports
- Notifications: Email (SMTP), SMS (Twilio)
- Background jobs: Weather cache refresh

## Run locally
1. Copy `.env.example` to `.env` and fill values
2. Start Postgres (or use external). If using Docker, run: `docker-compose up postgres`
3. Backend: `cd backend && npm install && npm run dev`
4. Frontend: `cd frontend && npm install && npm run dev`

## Data model
- `users`, `warehouses`, `warehouse_rentals`, `shipments`, `payments`, `invoices`, `audit_logs`, `fields`, `weather_cache`, `irrigation_schedules`, `soil_records`, `crop_rules`

## Notes
- Quantities shown in tons; currency in INR
- Warehouse list references Appendix-IX (`https://www.scribd.com/document/459489577/Appendix-IX`)
- Weather: OpenWeather/Weatherbit (set API keys); with simple bias correction
- Soil: pH input, recommendations, and yield estimate; alert at pH < 4.0 with remediation suggestions

See `backend/README.md` for API details.
