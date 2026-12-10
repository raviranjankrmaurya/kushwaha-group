//! Stock lots and movements for grain, bhusa and fodder.
//!
//! A lot's quantity is derived from its movements, never stored separately: that is
//! the only way a stock figure can be trusted. Movements are append-only.

use business_engine::{Division, Money};
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;

#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub enum MovementKind {
    /// Harvest or purchase into store.
    In,
    /// Sale or issue out of store.
    Out,
    /// Measured correction after a physical count.
    Adjustment,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct StockMovement {
    pub lot_id: String,
    pub kind: MovementKind,
    /// Always positive; the kind decides the direction.
    pub quantity_grams: i64,
    pub occurred_on: NaiveDate,
    /// Cost per **tonne** (1000 kg), the way grain is priced in the mandi.
    pub unit_cost: Option<Money>,
}

#[derive(Debug, thiserror::Error, PartialEq, Eq)]
pub enum StockError {
    #[error("movement quantity must be greater than zero")]
    NonPositiveQuantity,
    #[error("stock out of lot {lot_id} would go negative: have {available} g, need {requested} g")]
    InsufficientStock {
        lot_id: String,
        available: i64,
        requested: i64,
    },
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct LotBalance {
    pub lot_id: String,
    pub division: Division,
    pub commodity: String,
    pub quantity_grams: i64,
    pub value: Money,
}

/// Applies movements in order and returns the resulting balance per lot.
/// Quantities are grams so a quintal is exact and never a float.
pub fn balance(
    lot_id: &str,
    division: Division,
    commodity: &str,
    movements: &[StockMovement],
) -> Result<LotBalance, StockError> {
    let mut quantity = 0i64;
    let mut value = Money::ZERO;

    for movement in movements {
        if movement.quantity_grams <= 0 {
            return Err(StockError::NonPositiveQuantity);
        }
        match movement.kind {
            MovementKind::In => {
                quantity += movement.quantity_grams;
                if let Some(cost) = movement.unit_cost {
                    // unit_cost is per tonne; quantities are grams. Divide by 1e6, not 1e3,
                    // or every lot is valued a thousand times too high.
                    value = value + cost.times(movement.quantity_grams as f64 / 1_000_000.0);
                }
            }
            MovementKind::Out => {
                if movement.quantity_grams > quantity {
                    return Err(StockError::InsufficientStock {
                        lot_id: lot_id.to_string(),
                        available: quantity,
                        requested: movement.quantity_grams,
                    });
                }
                if quantity > 0 {
                    let share = movement.quantity_grams as f64 / quantity as f64;
                    value = value - value.times(share);
                }
                quantity -= movement.quantity_grams;
            }
            MovementKind::Adjustment => {
                quantity = movement.quantity_grams;
            }
        }
    }

    Ok(LotBalance {
        lot_id: lot_id.to_string(),
        division,
        commodity: commodity.to_string(),
        quantity_grams: quantity,
        value,
    })
}

/// Total stock by commodity across lots, for the warehouse dashboard.
pub fn totals_by_commodity(lots: &[LotBalance]) -> BTreeMap<String, i64> {
    let mut totals: BTreeMap<String, i64> = BTreeMap::new();
    for lot in lots {
        *totals.entry(lot.commodity.clone()).or_insert(0) += lot.quantity_grams;
    }
    totals
}

#[cfg(test)]
mod tests {
    use super::*;

    fn day(d: u32) -> NaiveDate {
        NaiveDate::from_ymd_opt(2026, 11, d).unwrap()
    }

    fn movement(kind: MovementKind, kg: i64) -> StockMovement {
        StockMovement {
            lot_id: "lot-1".into(),
            kind,
            quantity_grams: kg * 1000,
            occurred_on: day(1),
            unit_cost: None,
        }
    }

    #[test]
    fn in_and_out_movements_produce_a_balance() {
        let movements = vec![
            movement(MovementKind::In, 500),
            movement(MovementKind::Out, 200),
        ];
        let lot = balance("lot-1", Division::Trade, "Wheat", &movements).unwrap();
        assert_eq!(lot.quantity_grams, 300_000);
    }

    #[test]
    fn issuing_more_than_the_lot_holds_is_rejected() {
        let movements = vec![
            movement(MovementKind::In, 100),
            movement(MovementKind::Out, 150),
        ];
        let error = balance("lot-1", Division::Trade, "Wheat", &movements).unwrap_err();
        assert_eq!(
            error,
            StockError::InsufficientStock {
                lot_id: "lot-1".into(),
                available: 100_000,
                requested: 150_000
            }
        );
    }

    #[test]
    fn an_adjustment_replaces_the_measured_quantity() {
        let movements = vec![
            movement(MovementKind::In, 1000),
            StockMovement {
                lot_id: "lot-1".into(),
                kind: MovementKind::Adjustment,
                quantity_grams: 950_000,
                occurred_on: day(5),
                unit_cost: None,
            },
        ];
        let lot = balance("lot-1", Division::Trade, "Paddy", &movements).unwrap();
        assert_eq!(lot.quantity_grams, 950_000);
    }

    #[test]
    fn zero_quantity_movements_are_rejected() {
        assert_eq!(
            balance("lot-1", Division::Trade, "Wheat", &[movement(MovementKind::In, 0)]).unwrap_err(),
            StockError::NonPositiveQuantity
        );
    }

    #[test]
    fn value_is_reduced_proportionally_on_issue() {
        let movements = vec![
            StockMovement {
                lot_id: "lot-1".into(),
                kind: MovementKind::In,
                quantity_grams: 1_000_000,
                occurred_on: day(1),
                unit_cost: Some(Money::from_rupees(2_000)), // ₹2000 per tonne
            },
            movement(MovementKind::Out, 250),
        ];
        let lot = balance("lot-1", Division::Trade, "Wheat", &movements).unwrap();
        assert_eq!(lot.value, Money::from_rupees(1_500));
    }
}
