# backend

One Spring Boot application: `spring-api`.

```bash
cd spring-api
mvn -B verify          # compile + unit tests (no database needed)
mvn spring-boot:run    # needs DATABASE_URL; Flyway migrates on start
```

- Java 21, Spring Boot 4.1.3, Spring Security 7, JPA, Flyway, springdoc.
- The API is the only writer of the database.
- Migrations: `spring-api/src/main/resources/db/migration` (append-only).
- Health: `/actuator/health`. API docs: `/swagger-ui.html`.

Read `AGENTS.md` here and in `spring-api/` before changing anything.
