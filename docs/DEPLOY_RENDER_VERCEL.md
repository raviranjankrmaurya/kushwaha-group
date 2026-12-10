# Deploy: API on Render, frontends on Vercel

Three deployables: the Spring API, the public website, the admin. Only the API needs a
database; the frontends are stateless Next.js servers that proxy `/api/v1` to it.

```
Vercel: website (kushwahagroup.in)      ─┐
Vercel: admin   (admin.kushwahagroup.in) ─┼─ /api/v1/* rewrite ─→ Render: kushwaha-api ─→ Render PostgreSQL
                                          ┘
```

---

## 1. API on Render

### Option A — Blueprint (fastest)

1. Render Dashboard → **New → Blueprint** → select this repository.
2. Render reads `render.yaml`, creating `kushwaha-db` and `kushwaha-api`.
3. Fill the three `BOOTSTRAP_ADMIN_*` values when prompted (`sync: false`).
4. Wait for the first deploy, then check `https://<service>.onrender.com/actuator/health`
   returns `{"status":"UP"}`.

### Option B — manual web service

| Setting | Value |
|---|---|
| Type | Web Service → **Docker** |
| Repository | your `kushwaha-group` repo |
| Root Directory | `backend/spring-api` |
| Dockerfile Path | `./Dockerfile` |
| Health Check Path | `/actuator/health/liveness` |
| Plan | Starter (free sleeps after 15 min and makes the first booking slow) |
| Region | Singapore |

Then create a PostgreSQL instance (16) and add the environment variables below.

### Environment variables for the API

**Required**

| Key | Value | Why |
|---|---|---|
| `DATABASE_URL` | Render's *Internal Database URL*, e.g. `postgres://kushwaha:pw@dpg-xxxx-a/kushwaha` | The app accepts `postgres://` or `jdbc:postgresql://` and adds `sslmode=require` for remote hosts |
| `JWT_SECRET` | base64, 32+ bytes: `openssl rand -base64 48` | Signs access tokens. With no value the API generates an ephemeral key and every login dies on restart |
| `COOKIE_SECURE` | `true` | The refresh cookie must be HTTPS-only in production |

**Set once, then delete**

| Key | Value |
|---|---|
| `BOOTSTRAP_ADMIN_EMAIL` | the owner's email |
| `BOOTSTRAP_ADMIN_PASSWORD` | 12+ characters |
| `BOOTSTRAP_ADMIN_NAME` | e.g. `Owner` |

The API creates that one account on first start and ignores the variables afterwards. Once
you have signed in successfully, remove all three from Render — a password in a dashboard
is a password that leaks eventually.

**Recommended**

| Key | Value | Why |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | `docker` | Quieter logs, production cookie defaults |
| `CORS_ALLOWED_ORIGINS` | `https://kushwahagroup.in,https://admin.kushwahagroup.in` | Only needed if something calls the API cross-origin; the rewrite normally avoids it |
| `DB_POOL_SIZE` | `10` | Keep below the database's connection limit |
| `JWT_ACCESS_TTL` | `PT30M` | Access token lifetime |
| `REFRESH_TTL` | `P30D` | How long a sign-in lasts |
| `API_PORT` | leave unset | Render injects `PORT`; the image listens on 8080 and Render maps it |

**Leave unset until those features exist:** `S3_*` (media upload), `AI_PROVIDER` /
`AI_API_KEY` (assistant). The API starts without them and disables those features.

### After the first successful boot

Migrations run automatically at startup (Flyway). Apply the read models once, from your
machine, using the **External** database URL:

```bash
psql "postgres://kushwaha:PASSWORD@dpg-xxxx-a.oregon-postgres.render.com/kushwaha" \
     -v ON_ERROR_STOP=1 -f database/views/001_read_models.sql
```

---

## 2. Website on Vercel

1. Vercel → **Add New → Project** → import the repository.
2. **Root Directory:** `frontend/apps/website`
3. Framework preset: **Next.js** (detected). Leave Build Command and Output Directory alone.
4. Add the environment variable below for **Production** (and Preview if you want previews
   to talk to the real API).

| Key | Value | Notes |
|---|---|---|
| `INTERNAL_API_URL` | `https://kushwaha-api.onrender.com` | **Server-side only.** The rewrite uses it; the browser never sees it |
| `NEXT_PUBLIC_SITE_URL` | `https://kushwahagroup.in` | Canonical URLs and `hreflang` |
| `NEXT_PUBLIC_API_BASE` | leave **empty** | Empty means same-origin `/api/v1`, which is what you want |

`INTERNAL_API_URL` must not end with a slash.

---

## 3. Admin on Vercel

Same steps, **Root Directory:** `frontend/apps/admin`, plus:

| Key | Value |
|---|---|
| `INTERNAL_API_URL` | `https://kushwaha-api.onrender.com` |
| `NEXT_PUBLIC_SITE_URL` | `https://admin.kushwahagroup.in` |

Then add both Vercel domains to `CORS_ALLOWED_ORIGINS` on Render and redeploy the API.

---

## 4. Why this works without CORS fiddling

The browser calls `https://kushwahagroup.in/api/v1/...`. Vercel's rewrite forwards that to
Render. The refresh cookie is therefore set on the Vercel domain, `SameSite=Lax` holds, and
no preflight happens.

If a rewrite ever misbehaves on your Vercel plan, the fallback is to call Render directly:
set `NEXT_PUBLIC_API_BASE=https://kushwaha-api.onrender.com` on the frontend, keep
`CORS_ALLOWED_ORIGINS` accurate, and set `COOKIE_SECURE=true` — the cookie then belongs to
the Render domain and `SameSite` must become `None`, which the code does not do yet. The
rewrite is the supported path.

---

## 5. Checklist before telling customers the URL

- [ ] `/actuator/health` is `UP`
- [ ] Sign-in works at `admin.<domain>`; the dashboard shows zeros, not errors
- [ ] A test booking submitted on `/en/book` appears in the admin
- [ ] `BOOTSTRAP_ADMIN_*` removed from Render
- [ ] `JWT_SECRET` is not the generated placeholder from a public template
- [ ] Owner has entered the real phone number, WhatsApp, address and rates
- [ ] Bhojpuri copy reviewed by a native speaker
- [ ] Render database backups confirmed (paid plans include daily backups)

---

## 6. Costs, roughly

| Item | Plan | Monthly |
|---|---|---|
| Render Web Service | Starter | ~$7 |
| Render PostgreSQL | Basic 256 MB | ~$6 |
| Vercel | Hobby | free (Pro ~$20 if you need team features) |

The database is the part not to undersize: it holds every booking and every rupee.
