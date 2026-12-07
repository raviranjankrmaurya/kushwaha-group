//! Division-wise profitability.
//!
//! Two rules decide every number here:
//! 1. Internal transfers are eliminated. Moving grain from the farm to the trade
//!    division is not revenue and not cost — the business is the same entity.
//! 2. A division's profit is revenue minus direct cost minus allocated overhead,
//!    computed in paise and only converted to rupees for display.

use business_engine::{Division, Money};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

/// One financial movement, already classified by the Java API before it reaches Rust.
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Transaction {
    pub id: String,
    pub division: Division,
    /// `true` = money in, `false` = money out.
    pub is_revenue: bool,
    pub amount: Money,
    /// Set when the other side of the entry is another division of this business.
    pub internal_counterpart: Option<Division>,
    pub category: String,
}

impl Transaction {
    /// Internal movements never reach the consolidated books.
    pub fn is_internal(&self) -> bool {
        self.internal_counterpart.is_some()
    }
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct DivisionResult {
    pub division: Division,
    pub revenue: Money,
    pub direct_cost: Money,
    pub overhead: Money,
    pub profit: Money,
    pub margin_basis_points: i64,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ProfitReport {
    pub divisions: Vec<DivisionResult>,
    pub consolidated_revenue: Money,
    pub consolidated_cost: Money,
    pub consolidated_profit: Money,
    pub eliminated_internal_entries: usize,
}

#[derive(Debug, thiserror::Error, PartialEq, Eq)]
pub enum ProfitError {
    #[error("overhead share {0} basis points exceeds 100%")]
    InvalidOverheadShare(i64),
}

/// Builds the report. `overhead_pool` is split by revenue share, which is the
/// convention the owner uses; a division with no revenue takes no overhead.
pub fn build_report(
    transactions: &[Transaction],
    overhead_pool: Money,
) -> Result<ProfitReport, ProfitError> {
    let mut buckets: BTreeMap<&'static str, (Division, Money, Money)> = BTreeMap::new();
    let mut eliminated = 0usize;

    for tx in transactions {
        if tx.is_internal() {
            eliminated += 1;
            continue;
        }
        let entry = buckets
            .entry(tx.division.as_str())
            .or_insert((tx.division, Money::ZERO, Money::ZERO));
        if tx.is_revenue {
            entry.1 = entry.1 + tx.amount;
        } else {
            entry.2 = entry.2 + tx.amount;
        }
    }

    let total_revenue: Money = buckets
        .values()
        .fold(Money::ZERO, |acc, (_, revenue, _)| acc + *revenue);
    let total_cost: Money = buckets
        .values()
        .fold(Money::ZERO, |acc, (_, _, cost)| acc + *cost);

    let mut divisions = Vec::with_capacity(buckets.len());
    for (_, (division, revenue, direct_cost)) in buckets {
        let share = if total_revenue.paise() > 0 {
            (revenue.paise() as i128 * 10_000 / total_revenue.paise() as i128) as i64
        } else {
            0
        };
        let overhead = overhead_pool.percentage(share);
        let profit = revenue - direct_cost - overhead;
        let margin = if revenue.paise() > 0 {
            (profit.paise() as i128 * 10_000 / revenue.paise() as i128) as i64
        } else {
            0
        };
        divisions.push(DivisionResult {
            division,
            revenue,
            direct_cost,
            overhead,
            profit,
            margin_basis_points: margin,
        });
    }

    Ok(ProfitReport {
        divisions,
        consolidated_revenue: total_revenue,
        consolidated_cost: total_cost + overhead_pool,
        consolidated_profit: total_revenue - total_cost - overhead_pool,
        eliminated_internal_entries: eliminated,
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    fn tx(division: Division, revenue: bool, rupees: i64, internal: Option<Division>) -> Transaction {
        Transaction {
            id: format!("t-{}-{}", division.as_str(), rupees),
            division,
            is_revenue: revenue,
            amount: Money::from_rupees(rupees),
            internal_counterpart: internal,
            category: "test".into(),
        }
    }

    #[test]
    fn profit_is_revenue_minus_cost_and_overhead() {
        let transactions = vec![
            tx(Division::Machinery, true, 50_000, None),
            tx(Division::Machinery, false, 20_000, None),
            tx(Division::Agro, true, 30_000, None),
            tx(Division::Agro, false, 10_000, None),
        ];
        let report = build_report(&transactions, Money::from_rupees(5_000)).unwrap();

        assert_eq!(report.consolidated_revenue, Money::from_rupees(80_000));
        assert_eq!(report.consolidated_profit, Money::from_rupees(45_000));
        assert_eq!(report.divisions.len(), 2);

        let machinery = report
            .divisions
            .iter()
            .find(|d| d.division == Division::Machinery)
            .unwrap();
        // 62.5% of the ₹5,000 overhead pool = ₹3,125
        assert_eq!(machinery.overhead, Money::from_rupees(3_125));
        assert_eq!(machinery.profit, Money::from_rupees(26_875));
    }

    #[test]
    fn internal_transfers_are_eliminated() {
        let transactions = vec![
            tx(Division::Agro, true, 40_000, Some(Division::Trade)),
            tx(Division::Trade, false, 40_000, Some(Division::Agro)),
            tx(Division::Trade, true, 55_000, None),
        ];
        let report = build_report(&transactions, Money::ZERO).unwrap();

        assert_eq!(report.eliminated_internal_entries, 2);
        assert_eq!(report.consolidated_revenue, Money::from_rupees(55_000));
        assert_eq!(report.divisions.len(), 1);
        assert_eq!(report.divisions[0].division, Division::Trade);
    }

    #[test]
    fn empty_input_yields_a_zero_report_not_an_error() {
        let report = build_report(&[], Money::ZERO).unwrap();
        assert_eq!(report.consolidated_profit, Money::ZERO);
        assert!(report.divisions.is_empty());
    }

    #[test]
    fn margin_is_expressed_in_basis_points() {
        let transactions = vec![tx(Division::Infra, true, 10_000, None)];
        let report = build_report(&transactions, Money::ZERO).unwrap();
        assert_eq!(report.divisions[0].margin_basis_points, 10_000);
    }
}
