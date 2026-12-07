//! Machine utilisation and booking analytics.
//!
//! Utilisation answers one question the owner actually asks: of the days a machine
//! was available in a period, how many did it work?

use business_engine::Money;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MachinePeriod {
    pub machine_id: String,
    pub machine_name: String,
    pub available_days: u32,
    pub worked_days: u32,
    pub revenue: Money,
    pub maintenance_days: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MachineUtilisation {
    pub machine_id: String,
    pub machine_name: String,
    /// Worked days as a share of available days, in basis points (0–10 000).
    pub utilisation_basis_points: i64,
    pub revenue_per_worked_day: Money,
    pub idle_days: u32,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct UtilisationReport {
    pub machines: Vec<MachineUtilisation>,
    pub total_available_days: u32,
    pub total_worked_days: u32,
    pub fleet_utilisation_basis_points: i64,
}

/// Days a machine can be booked: the period minus maintenance, never below zero.
pub fn bookable_days(period: &MachinePeriod) -> u32 {
    period.available_days.saturating_sub(period.maintenance_days)
}

pub fn build_utilisation(periods: &[MachinePeriod]) -> UtilisationReport {
    let mut machines = Vec::with_capacity(periods.len());
    let mut total_available = 0u32;
    let mut total_worked = 0u32;

    for period in periods {
        let bookable = bookable_days(period);
        let worked = period.worked_days.min(bookable);
        let utilisation = if bookable == 0 {
            0
        } else {
            (worked as i128 * 10_000 / bookable as i128) as i64
        };
        let revenue_per_day = if worked == 0 {
            Money::ZERO
        } else {
            Money::from_paise(period.revenue.paise() / worked as i64)
        };

        total_available += bookable;
        total_worked += worked;

        machines.push(MachineUtilisation {
            machine_id: period.machine_id.clone(),
            machine_name: period.machine_name.clone(),
            utilisation_basis_points: utilisation,
            revenue_per_worked_day: revenue_per_day,
            idle_days: bookable - worked,
        });
    }

    machines.sort_by(|a, b| b.utilisation_basis_points.cmp(&a.utilisation_basis_points));

    let fleet = if total_available == 0 {
        0
    } else {
        (total_worked as i128 * 10_000 / total_available as i128) as i64
    };

    UtilisationReport {
        machines,
        total_available_days: total_available,
        total_worked_days: total_worked,
        fleet_utilisation_basis_points: fleet,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn period(name: &str, available: u32, worked: u32, maintenance: u32, rupees: i64) -> MachinePeriod {
        MachinePeriod {
            machine_id: name.to_lowercase(),
            machine_name: name.to_string(),
            available_days: available,
            worked_days: worked,
            revenue: Money::from_rupees(rupees),
            maintenance_days: maintenance,
        }
    }

    #[test]
    fn utilisation_excludes_maintenance_days() {
        let report = build_utilisation(&[period("JCB", 30, 15, 5, 45_000)]);
        // 25 bookable days, 15 worked → 60%
        assert_eq!(report.machines[0].utilisation_basis_points, 6_000);
        assert_eq!(report.machines[0].revenue_per_worked_day, Money::from_rupees(3_000));
        assert_eq!(report.machines[0].idle_days, 10);
    }

    #[test]
    fn machines_are_ranked_by_utilisation() {
        let report = build_utilisation(&[
            period("Tractor", 30, 5, 0, 10_000),
            period("JCB", 30, 25, 0, 90_000),
        ]);
        assert_eq!(report.machines[0].machine_name, "JCB");
    }

    #[test]
    fn a_machine_with_no_bookable_days_does_not_divide_by_zero() {
        let report = build_utilisation(&[period("Loader", 10, 4, 10, 5_000)]);
        assert_eq!(report.machines[0].utilisation_basis_points, 0);
        assert_eq!(report.machines[0].revenue_per_worked_day, Money::ZERO);
    }

    #[test]
    fn worked_days_above_bookable_days_are_clamped() {
        let report = build_utilisation(&[period("Rotavator", 20, 40, 2, 20_000)]);
        assert_eq!(report.machines[0].utilisation_basis_points, 10_000);
        assert_eq!(report.machines[0].idle_days, 0);
    }

    #[test]
    fn fleet_utilisation_aggregates_days_not_percentages() {
        let report = build_utilisation(&[
            period("A", 10, 10, 0, 0),
            period("B", 30, 0, 0, 0),
        ]);
        // 10 of 40 days = 25%
        assert_eq!(report.fleet_utilisation_basis_points, 2_500);
    }
}
