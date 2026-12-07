# backend/spring-api/AGENTS.md

## Purpose
The Spring Boot application. One deployable, internal packages by domain.

## Responsibilities
Authentication, authorisation, CMS reads, machinery reads, bookings, dashboard, audit,
public site settings.

## Structure
```
src/main/java/com/kushwaha/api/
  config/     AppProperties, SecurityConfig, OpenApiConfig
  common/     PageResponse, ApiException, GlobalExceptionHandler, Phones, References
  identity/   UserEntity, RoleEntity, PermissionEntity, RefreshTokenEntity,
              UserRepository, TokenService, JwtService, AuthService, AuthController,
              UserAdminController, LoginThrottle, BootstrapRunner, LoginAudit*
  audit/      AuditLogEntity, AuditService, AuditController
  cms/        SiteSettingsEntity, CmsPageEntity + repositories
  site/       PublicSiteController
  machinery/  MachineEntity, MachineRateEntity, MachineService, MachineControllers
  bookings/   CustomerEntity, BookingEntity, BookingStatusHistoryEntity, BookingService,
              BookingControllers
  dashboard/  DashboardController
src/main/resources/db/migration/V1..V5
src/test/java/...  PhonesTest, ReferencesTest, JwtServiceTest
```

## Technology
Java 21, Spring Boot 4.1.3, Security 7, JPA/Hibernate, Flyway, Lombok, springdoc.

## Important files
- `config/SecurityConfig.java` — the only place route authorisation is declared.
- `identity/AuthService.java` — login, refresh, throttle, login audit.
- `bookings/BookingService.java` — the status machine and history.
- `db/migration/*` — append-only.

## Interfaces
REST `/api/v1`. DTOs are records in `*Dtos` or nested in controllers; entities are never
serialised.

## Database tables
`users`, `roles`, `permissions`, `user_roles`, `role_permissions`, `refresh_tokens`,
`login_audit`, `audit_logs`, `site_settings`, `cms_pages`, `machines`, `machine_rates`,
`customers`, `bookings`, `booking_status_history`.

## Dependencies
PostgreSQL only at runtime.

## Environment variables
See `application.yml` and `.env.example`.

## Run
```bash
mvn -B verify            # compile + unit tests, no database needed
mvn spring-boot:run      # needs DATABASE_URL
```

## Test
`mvn -B test`. Tests must not need a database; anything that does is tagged `integration`.

## Status
20 tests passing. Compiles against Spring Boot 4.1.3. Never booted (no database available
when it was written).

## Known issues
Mapping drift is not caught at boot (`ddl-auto: none`). No slice tests for controllers yet.

## Pending
CMS CRUD, media upload, machinery write endpoints, ERP, finance, reports, AI, rate limiting.

## Next recommended task
Start it against PostgreSQL and confirm `/actuator/health` plus one booking round trip.

## Decisions
Constructor injection, no field injection. Records for DTOs. `@PreAuthorize` per endpoint.
Money as `BigDecimal`. All timestamps `Instant`.
