# Deployment notes

The host is not chosen yet, so this folder holds requirements rather than provider-specific
manifests. `docs/DEPLOYMENT.md` is the operational guide.

## What the API host must provide

- A container runtime or a JVM 21 host.
- Outbound HTTPS to PostgreSQL and object storage.
- Health checks on `/actuator/health/liveness` and `/readiness`.
- A secret store for `JWT_SECRET` and `DATABASE_PASSWORD` (not a `.env` in git).
- At least 512 MB RAM for the JVM; 1 GB is comfortable.

## What the frontend host must provide

- Node 20 runtime (Vercel, Netlify, or a plain container).
- `INTERNAL_API_URL` pointing at the API origin, reachable from the server side.
- No build-time access to secrets.

## Order of operations on a fresh environment

1. Create the database and a least-privilege role.
2. Deploy the API with migrations enabled; wait for `/actuator/health` to be UP.
3. Apply `database/views/001_read_models.sql`.
4. Deploy the analytics service.
5. Deploy the website, then the admin.
6. Create the owner account via `BOOTSTRAP_ADMIN_*`, then remove those variables.
7. Run the go-live checklist in `docs/DEPLOYMENT.md`.
