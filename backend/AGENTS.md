# backend/AGENTS.md

## Purpose
The Java backend: the single writer of the database, the owner of business rules and the
enforcement point for authorisation.

## Responsibilities
- Own the schema through Flyway migrations.
- Expose `/api/v1` public and admin endpoints with DTOs only.
- Hash passwords, issue and rotate tokens, write the audit trail.

## Structure
`backend/spring-api/` is the only module. See its `AGENTS.md` for packages.

## Technology
Java 21, Spring Boot 4.1.3, Spring Security 7, Spring Data JPA, Flyway, Maven,
springdoc-openapi 3.2.1, Lombok, PostgreSQL driver.

## Important files
`spring-api/pom.xml` (pinned versions), `src/main/resources/application.yml`,
`src/main/resources/db/migration/V*.sql`.

## Interfaces
`docs/API.md`. OpenAPI at `/v3/api-docs`.

## Database tables
All of them, as the writer.

## Dependencies
PostgreSQL. Object storage and an AI provider are optional and disabled by default.

## Environment variables
`DATABASE_*`, `JWT_SECRET`, `JWT_ACCESS_TTL`, `REFRESH_TTL`, `CORS_ALLOWED_ORIGINS`,
`BOOTSTRAP_ADMIN_*`, `COOKIE_SECURE`, `API_PORT`.

## Run / test
`mvn -B verify` · `mvn spring-boot:run` (needs PostgreSQL).

## Status
Identity, machinery reads, bookings, dashboard, audit implemented and unit tested.
CMS and ERP write endpoints pending.

## Known issues
Never started against a real database in the build environment. `ddl-auto: none` hides
mapping drift (see `docs/DECISIONS.md` D-002).

## Pending
CMS CRUD, media upload, machinery editor, ERP modules, finance, reports, AI.

## Next recommended task
Boot against PostgreSQL, fix whatever the first start surfaces, then add CMS endpoints.

## Decisions
Modular monolith, not microservices. Flyway is authoritative. Problem-detail errors.
