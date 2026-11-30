# Sarvi Collection — Full Vercel Deployment Guide (Frontend + Spring Boot Backend)

This repository is configured to deploy **both** services on **Vercel** from the same GitHub repository (`sarvicollection/sarvi-collection`):

- **Frontend Project:** `frontend/` (React + Vite)
- **Backend Project:** `backend/` (Java 21 + Spring Boot `4.2.0` via **Vercel Container Runtime** using `Dockerfile.vercel` + `vercel.json`)

---

## 1. Vercel Project Settings

### Project A: Backend (`sarvi-collection-backend`)
1. In Vercel Dashboard, click **Add New → Project** and import `sarvicollection/sarvi-collection`.
2. Configure:
   - **Root Directory:** `backend`
   - **Framework Preset:** `Container` (auto-detected via `backend/vercel.json` and `backend/Dockerfile.vercel`)
   - **Production Branch:** `main`
3. Add **Environment Variables** (all environments or Production + Preview):

| Variable | Value / Format | Required |
| :--- | :--- | :--- |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://<neon-host>/<db>?sslmode=require` | Yes |
| `SPRING_DATASOURCE_USERNAME` | Neon PostgreSQL username | Yes |
| `SPRING_DATASOURCE_PASSWORD` | Neon PostgreSQL password | Yes |
| `APP_JWT_SECRET` | Long random secret (`openssl rand -base64 48`) | Yes |
| `FRONTEND_URL` | Deployed Vercel frontend URL (e.g. `https://sarvi-collection.vercel.app`) | Yes |
| `APP_ADMIN_USERNAME` | Initial admin username/email | Recommended |
| `APP_ADMIN_PASSWORD` | Initial admin password | Recommended |
| `APP_JWT_EXPIRATION` | `86400` (seconds) | Optional |
| `SPRING_CACHE_TYPE` | `redis` (or `none` if disabling Redis) | Optional |
| `SPRING_DATA_REDIS_URL` | `rediss://default:<token>@<host>.upstash.io:6379` | Only if `SPRING_CACHE_TYPE=redis` |
| `JPA_DDL_AUTO` | `update` (or `validate` after initial schema creation) | Optional |

*(Vercel injects `PORT` dynamically; `Dockerfile.vercel` passes `-Dserver.port=${PORT:-80}` to Spring Boot.)*

4. Click **Deploy** and copy the resulting backend URL (e.g. `https://sarvi-collection-backend.vercel.app`).

---

### Project B: Frontend (`sarvi-collection`)
1. In Vercel Dashboard, click **Add New → Project** and import the **same** repository `sarvicollection/sarvi-collection` a second time.
2. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** `Vite` (auto-detected)
   - **Build Command:** `npm run build` (default)
   - **Output Directory:** `dist` (default)
   - **Production Branch:** `main`
3. Add **Environment Variables**:

| Variable | Value | Required |
| :--- | :--- | :--- |
| `VITE_API_BASE_URL` | Your deployed backend Vercel URL (e.g. `https://sarvi-collection-backend.vercel.app`, no trailing slash) | Yes |

4. Click **Deploy** and copy your frontend URL (e.g. `https://sarvi-collection.vercel.app`).
5. Ensure `FRONTEND_URL` in the **Backend** Vercel project matches this exact frontend URL, then redeploy the backend if you changed it.

---

## 2. Vercel Container Runtime Incompatibilities & Caveats to Know

Before deploying Spring Boot on Vercel's Container Runtime, note these platform behaviors:

1. **Cold-Start Latency vs. Plan Timeout Limits:**
   - Vercel containers scale to zero after **5 minutes** of inactivity in production (**30 seconds** in previews).
   - A Spring Boot + Hibernate + HikariCP + Neon PostgreSQL cold start typically takes **8–15+ seconds** (especially if Neon compute is also waking from suspend).
   - On the **Vercel Hobby plan**, function execution timeouts are strictly capped (typically **10s–15s**), which can cause `504 GATEWAY_TIMEOUT` on the first cold-start request. **Pro / Enterprise** plans with Fluid Compute allow higher `maxDuration` (up to 300s).
2. **Graceful Shutdown Window:**
   - Vercel sends `SIGTERM` with a **30-second** grace period on scale-down. `application.properties` is configured with `server.shutdown=graceful` and `spring.lifecycle.timeout-per-shutdown-phase=20s` to fit inside this window.
3. **Stateless Ephemeral Filesystem:**
   - Container disk writes are not persisted across invocations/instances. All product and collection images in this project are stored in PostgreSQL (`byte[] imageData`) and served via `/api/images/{imageId}`, which is compatible.
4. **In-Memory Cache Flags:**
   - `CacheInvalidationService` keeps `changedFlags`/`domainVersions` in-memory per container instance; Redis (`Upstash`) handles shared caching across instances.
5. **Security / Credential Rotation:**
   - Rotate the Neon PostgreSQL password and Upstash Redis token that were previously committed in Git history before going live.

---

## 3. Post-Deployment Verification

```bash
# 1. Health check
curl -i https://<BACKEND_URL>/api/health

# 2. Public products
curl -i https://<BACKEND_URL>/api/products

# 3. Admin endpoint without token (expect 401)
curl -i https://<BACKEND_URL>/api/admin/dashboard/stats

# 4. Admin login & authenticated request
TOKEN=$(curl -s -X POST https://<BACKEND_URL>/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"<ADMIN_USER>","password":"<ADMIN_PASS>"}' | jq -r '.token')
curl -i -H "Authorization: Bearer $TOKEN" https://<BACKEND_URL>/api/admin/dashboard/stats

# 5. CORS preflight
curl -i -X OPTIONS https://<BACKEND_URL>/api/products \
  -H "Origin: https://<FRONTEND_URL>" \
  -H "Access-Control-Request-Method: GET" \
  -H "Access-Control-Request-Headers: Authorization,Content-Type"
```

