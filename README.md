# CloudWise
## 1. Project overview
CloudWise. Name: YOUR NAME. Roll 2500320100310. Problem 2. Cloud cost and scaling advisor.
## 2. System parameters
70% utilisation, minimum 1 instance, 1 hour scale-up delay. Set in `lib/config.js` (delay logic in `lib/calc.js`).
## 3. Technical architecture
```mermaid
flowchart LR
  U[Browser] --> V[Vercel: Next.js pages and API functions] --> N[(Neon Postgres)]
```
Vercel is PaaS/serverless (no servers to manage). Neon is a managed database (PaaS). No object storage.
![Architecture](architecture.png)

Bonus: cheapest mixed plan, break-even chart, PDF export.
## 4. Proof of zero cost
Vercel Hobby and Neon Free. No card entered, no paid plan.
## 5. Scaling to 800 users
Vercel adds function instances automatically. The database is likely the first limit (connections, compute hours, cold start).
## 6. Setup and API
`npm install`, put DATABASE_URL in `.env.local`, `npm run dev`.
- `POST /api/estimate` body: `{"users":500,"curve":[24 numbers],"storageGB":50,"dataOutGB":100,"osControl":false,"onCampus":false,"shared":false}`
- `POST /api/scenarios` same body, returns `{id}`
- `GET /health`
## 7. Important links
Live, /health, GitHub, video: add here.
## 8. Declaration
My own work. AI tool used: Claude (starter code and design help).
