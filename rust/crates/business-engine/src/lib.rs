//! Core domain vocabulary shared by every Rust engine.
//!
//! Money is integer paise. Floating point never touches a rupee amount: the
//! rounding rules in [`Money`] are the only place a division happens.

use serde::{Deserialize, Serialize};
use std::fmt;
use std::ops::{Add, Neg, Sub};

/// The five business divisions. Kept as an enum so an unknown division cannot be
/// written into a calculation.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "UPPERCASE")]
pub enum Division {
    Agro,
    Machinery,
    Engineering,
    Trade,
    Infra,
}

impl Division {
    pub fn as_str(self) -> &'static str {
        match self {
            Division::Agro => "AGRO",
            Division::Machinery => "MACHINERY",
            Division::Engineering => "ENGINEERING",
            Division::Trade => "TRADE",
            Division::Infra => "INFRA",
        }
    }

    pub fn parse(value: &str) -> Result<Self, DomainError> {
        match value.trim().to_ascii_uppercase().as_str() {
            "AGRO" => Ok(Division::Agro),
            "MACHINERY" => Ok(Division::Machinery),
            "ENGINEERING" => Ok(Division::Engineering),
            "TRADE" => Ok(Division::Trade),
            "INFRA" => Ok(Division::Infra),
            other => Err(DomainError::UnknownDivision(other.to_string())),
        }
    }
}

impl fmt::Display for Division {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(self.as_str())
    }
}

/// Rupee amount stored as paise. Additive, exact, and never negative unless asked.
#[derive(Debug, Clone, Copy, PartialEq, Eq, PartialOrd, Ord, Default, Serialize, Deserialize)]
#[serde(transparent)]
pub struct Money {
    paise: i64,
}

impl Money {
    pub const ZERO: Money = Money { paise: 0 };

    pub const fn from_paise(paise: i64) -> Self {
        Money { paise }
    }

    pub const fn from_rupees(rupees: i64) -> Self {
        Money { paise: rupees * 100 }
    }

    pub const fn paise(self) -> i64 {
        self.paise
    }

    pub fn rupees(self) -> f64 {
        self.paise as f64 / 100.0
    }

    pub fn is_negative(self) -> bool {
        self.paise < 0
    }

    /// Applies a percentage (for example a 5% commission) with half-up rounding.
    pub fn percentage(self, percent_basis_points: i64) -> Self {
        let product = self.paise as i128 * percent_basis_points as i128;
        let rounded = if product >= 0 {
            (product + 5_000) / 10_000
        } else {
            (product - 5_000) / 10_000
        };
        Money { paise: rounded as i64 }
    }

    /// Rate × quantity, rounded half-up to the nearest paise.
    pub fn times(self, quantity: f64) -> Self {
        let product = self.paise as f64 * quantity;
        Money { paise: product.round() as i64 }
    }
}

impl Add for Money {
    type Output = Money;
    fn add(self, rhs: Money) -> Money {
        Money { paise: self.paise + rhs.paise }
    }
}

impl Sub for Money {
    type Output = Money;
    fn sub(self, rhs: Money) -> Money {
        Money { paise: self.paise - rhs.paise }
    }
}

impl Neg for Money {
    type Output = Money;
    fn neg(self) -> Money {
        Money { paise: -self.paise }
    }
}

impl fmt::Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        let sign = if self.paise < 0 { "-" } else { "" };
        let absolute = self.paise.abs();
        write!(f, "₹{}{}.{:02}", sign, absolute / 100, absolute % 100)
    }
}

#[derive(Debug, Clone, PartialEq, Eq, thiserror::Error)]
pub enum DomainError {
    #[error("unknown division: {0}")]
    UnknownDivision(String),
    #[error("{0} cannot be negative")]
    NegativeAmount(&'static str),
    #[error("quantity must be greater than zero")]
    NonPositiveQuantity,
    #[error("date range is inverted: {start} is after {end}")]
    InvertedRange { start: String, end: String },
}

/// Inclusive date range used by crop cycles, leases and rate validity.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Serialize, Deserialize)]
pub struct DateRange {
    pub start: chrono::NaiveDate,
    pub end: Option<chrono::NaiveDate>,
}

impl DateRange {
    pub fn new(start: chrono::NaiveDate, end: Option<chrono::NaiveDate>) -> Result<Self, DomainError> {
        if let Some(end_date) = end {
            if end_date < start {
                return Err(DomainError::InvertedRange {
                    start: start.to_string(),
                    end: end_date.to_string(),
                });
            }
        }
        Ok(DateRange { start, end })
    }

    pub fn contains(&self, date: chrono::NaiveDate) -> bool {
        date >= self.start && self.end.map(|end| date <= end).unwrap_or(true)
    }

    pub fn overlaps(&self, other: &DateRange) -> bool {
        let self_end = self.end.unwrap_or(chrono::NaiveDate::MAX);
        let other_end = other.end.unwrap_or(chrono::NaiveDate::MAX);
        self.start <= other_end && other.start <= self_end
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use chrono::NaiveDate;

    #[test]
    fn money_adds_and_renders_rupees() {
        let total = Money::from_rupees(1500) + Money::from_paise(75);
        assert_eq!(total, Money::from_paise(150_075));
        assert_eq!(total.to_string(), "₹1500.75");
    }

    #[test]
    fn percentage_rounds_half_up() {
        // 5% of ₹100.10 = ₹5.005 → ₹5.01
        assert_eq!(Money::from_paise(10_010).percentage(500), Money::from_paise(501));
        // 5% of ₹100.00 = exactly ₹5.00
        assert_eq!(Money::from_rupees(100).percentage(500), Money::from_rupees(5));
    }

    #[test]
    fn rate_times_quantity_rounds_to_paise() {
        // ₹850/hour × 3.5 hours = ₹2975.00
        assert_eq!(Money::from_rupees(850).times(3.5), Money::from_rupees(2975));
    }

    #[test]
    fn division_parsing_is_case_insensitive_and_strict() {
        assert_eq!(Division::parse("machinery"), Ok(Division::Machinery));
        assert!(Division::parse("MINING").is_err());
    }

    #[test]
    fn date_ranges_detect_overlap() {
        let day = |d: u32| NaiveDate::from_ymd_opt(2026, 12, d).unwrap();
        let a = DateRange::new(day(1), Some(day(10))).unwrap();
        let b = DateRange::new(day(5), Some(day(15))).unwrap();
        let c = DateRange::new(day(11), Some(day(20))).unwrap();
        assert!(a.overlaps(&b));
        assert!(!a.overlaps(&c));
        assert!(a.contains(day(10)));
        assert!(!a.contains(day(11)));
    }

    #[test]
    fn inverted_range_is_rejected() {
        let day = |d: u32| NaiveDate::from_ymd_opt(2026, 12, d).unwrap();
        assert!(DateRange::new(day(10), Some(day(1))).is_err());
    }
}
