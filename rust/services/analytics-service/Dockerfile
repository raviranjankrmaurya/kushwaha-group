# Build context is the `rust/` directory (see docker-compose.yml).
FROM rust:1-slim-bookworm AS builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends pkg-config libssl-dev \
    && rm -rf /var/lib/apt/lists/*
COPY . .
RUN cargo build --release -p analytics-service

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates curl \
    && rm -rf /var/lib/apt/lists/* \
    && useradd --system --uid 10001 kushwaha
COPY --from=builder /app/target/release/analytics-service /usr/local/bin/analytics-service
USER 10001
EXPOSE 8090
HEALTHCHECK --interval=30s --timeout=3s --retries=3 \
    CMD curl -fsS http://localhost:8090/health || exit 1
ENTRYPOINT ["/usr/local/bin/analytics-service"]
