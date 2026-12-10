//! KUSHWAHA analytics service.
//!
//! Reads only: it queries the read-model views created by
//! `database/views/001_read_models.sql` and never writes a business table.
//! The Java API remains the single writer.

use axum::{
    Json, Router,
    extract::State,
    http::StatusCode,
    routing::get,
};
use business_engine::Money;
use chrono::{Datelike, NaiveDate};
use serde::Serialize;
use sqlx::PgPool;
use sqlx::postgres::PgPoolOptions;
use std::net::SocketAddr;
use tower_http::trace::TraceLayer;
use tracing::{error, info};

#[derive(Clone)]
struct AppState {
    pool: PgPool,
}

#[derive(Serialize)]
struct Health {
    status: &'static str,
    service: &'static str,
    version: &'static str,
}

#[derive(Serialize)]
struct MachineRow {
    machine_id: String,
    machine_name: String,
    available_days: i64,
    worked_days: i64,
    maintenance_days: i64,
    revenue_paise: i64,
}

#[derive(Serialize)]
struct MachineUtilisationDto {
    machine_id: String,
    machine_name: String,
    utilisation_basis_points: i64,
    revenue_per_worked_day: String,
    idle_days: i64,
}

#[derive(Serialize)]
struct UtilisationResponse {
    from: NaiveDate,
    to: NaiveDate,
    fleet_utilisation_basis_points: i64,
    machines: Vec<MachineUtilisationDto>,
}

async fn health() -> Json<Health> {
    Json(Health {
        status: "ok",
        service: "analytics-service",
        version: env!("CARGO_PKG_VERSION"),
    })
}

async fn readiness(State(state): State<AppState>) -> Result<Json<Health>, (StatusCode, String)> {
    sqlx::query_scalar::<_, i32>("select 1")
        .fetch_one(&state.pool)
        .await
        .map_err(|error| {
            error!("readiness probe failed: {error}");
            (StatusCode::SERVICE_UNAVAILABLE, "database unavailable".to_string())
        })?;

    Ok(Json(Health {
        status: "ready",
        service: "analytics-service",
        version: env!("CARGO_PKG_VERSION"),
    }))
}

/// Utilisation for the current month, computed from the read-model view.
async fn machine_utilisation(
    State(state): State<AppState>,
) -> Result<Json<UtilisationResponse>, (StatusCode, String)> {
    let rows = sqlx::query_as::<_, (String, String, i64, i64, i64, i64)>(
        "select machine_id::text, machine_name, available_days, worked_days, maintenance_days, revenue_paise
         from v_machine_utilisation_month
         order by utilisation_basis_points desc",
    )
    .fetch_all(&state.pool)
    .await
    .map_err(|error| {
        error!("utilisation query failed: {error}");
        (
            StatusCode::INTERNAL_SERVER_ERROR,
            "could not read utilisation".to_string(),
        )
    })?;

    let periods: Vec<analytics_engine::MachinePeriod> = rows
        .iter()
        .map(|(id, name, available, worked, maintenance, revenue)| analytics_engine::MachinePeriod {
            machine_id: id.clone(),
            machine_name: name.clone(),
            available_days: (*available).max(0) as u32,
            worked_days: (*worked).max(0) as u32,
            maintenance_days: (*maintenance).max(0) as u32,
            revenue: Money::from_paise(*revenue),
        })
        .collect();

    let report = analytics_engine::build_utilisation(&periods);
    let today = chrono::Utc::now().date_naive();

    Ok(Json(UtilisationResponse {
        from: today.with_day(1).unwrap_or(today),
        to: today,
        fleet_utilisation_basis_points: report.fleet_utilisation_basis_points,
        machines: report
            .machines
            .into_iter()
            .map(|machine| MachineUtilisationDto {
                machine_id: machine.machine_id,
                machine_name: machine.machine_name,
                utilisation_basis_points: machine.utilisation_basis_points,
                revenue_per_worked_day: machine.revenue_per_worked_day.to_string(),
                idle_days: machine.idle_days as i64,
            })
            .collect(),
    }))
}

fn app(state: AppState) -> Router {
    Router::new()
        .route("/health", get(health))
        .route("/ready", get(readiness))
        .route("/api/v1/analytics/machines", get(machine_utilisation))
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}

#[tokio::main]
async fn main() -> anyhow::Result<()> {
    tracing_subscriber::fmt()
        .with_env_filter(
            tracing_subscriber::EnvFilter::try_from_default_env()
                .unwrap_or_else(|_| "info,sqlx=warn".into()),
        )
        .init();

    let database_url = std::env::var("DATABASE_URL")
        .map_err(|_| anyhow::anyhow!("DATABASE_URL is required"))?;
    let port: u16 = std::env::var("ANALYTICS_PORT")
        .ok()
        .and_then(|value| value.parse().ok())
        .unwrap_or(8090);

    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&database_url)
        .await?;

    let state = AppState { pool };
    let listener = tokio::net::TcpListener::bind(SocketAddr::from(([0, 0, 0, 0], port))).await?;
    info!("analytics-service listening on {port}");
    axum::serve(listener, app(state)).await?;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn health_payload_is_stable() {
        let payload = Health {
            status: "ok",
            service: "analytics-service",
            version: env!("CARGO_PKG_VERSION"),
        };
        let json = serde_json::to_string(&payload).unwrap();
        assert!(json.contains("\"status\":\"ok\""));
        assert!(json.contains("analytics-service"));
    }
}
