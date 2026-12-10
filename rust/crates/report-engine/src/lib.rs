//! Report models rendered to CSV for download and for the accountant.
//!
//! Numbers are formatted with Indian digit grouping (1,00,000) because that is what
//! the owner and the accountant read. Rendering is pure: no IO, easy to test.

use business_engine::Money;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Column {
    pub key: String,
    pub title: String,
    pub numeric: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct TableReport {
    pub title: String,
    pub columns: Vec<Column>,
    /// One row per record; values must line up with `columns` in order and length.
    pub rows: Vec<Vec<String>>,
}

#[derive(Debug, thiserror::Error, PartialEq, Eq)]
pub enum ReportError {
    #[error("row {row} has {found} values but the table declares {expected} columns")]
    WidthMismatch {
        row: usize,
        found: usize,
        expected: usize,
    },
    #[error("report has no columns")]
    NoColumns,
}

impl TableReport {
    pub fn validate(&self) -> Result<(), ReportError> {
        if self.columns.is_empty() {
            return Err(ReportError::NoColumns);
        }
        for (index, row) in self.rows.iter().enumerate() {
            if row.len() != self.columns.len() {
                return Err(ReportError::WidthMismatch {
                    row: index,
                    found: row.len(),
                    expected: self.columns.len(),
                });
            }
        }
        Ok(())
    }

    /// RFC 4180 CSV: every field quoted only when it needs to be.
    pub fn to_csv(&self) -> Result<String, ReportError> {
        self.validate()?;
        let mut out = String::new();
        out.push_str(&self.columns.iter().map(|c| escape(&c.title)).collect::<Vec<_>>().join(","));
        out.push('\n');
        for row in &self.rows {
            out.push_str(&row.iter().map(|v| escape(v)).collect::<Vec<_>>().join(","));
            out.push('\n');
        }
        Ok(out)
    }
}

fn escape(value: &str) -> String {
    if value.contains(',') || value.contains('"') || value.contains('\n') {
        format!("\"{}\"", value.replace('"', "\"\""))
    } else {
        value.to_string()
    }
}

/// Indian grouping: the last three digits, then pairs. 1234567 → 12,34,567
pub fn format_indian_grouping(value: i64) -> String {
    let negative = value < 0;
    let digits = value.unsigned_abs().to_string();
    let (head, tail) = if digits.len() > 3 {
        digits.split_at(digits.len() - 3)
    } else {
        ("", digits.as_str())
    };

    let mut grouped = String::new();
    if !head.is_empty() {
        let chars: Vec<char> = head.chars().collect();
        for (index, ch) in chars.iter().enumerate() {
            if index > 0 && (chars.len() - index) % 2 == 0 {
                grouped.push(',');
            }
            grouped.push(*ch);
        }
        grouped.push(',');
    }
    grouped.push_str(tail);
    if negative {
        format!("-{grouped}")
    } else {
        grouped
    }
}

/// Money for a report cell, with the rupee sign and no decimals when whole.
pub fn money_cell(amount: Money) -> String {
    let paise = amount.paise();
    let rupees = paise / 100;
    let fraction = (paise % 100).abs();
    if fraction == 0 {
        format!("₹{}", format_indian_grouping(rupees))
    } else {
        format!("₹{}.{:02}", format_indian_grouping(rupees), fraction)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn indian_grouping_matches_the_ledger_convention() {
        assert_eq!(format_indian_grouping(0), "0");
        assert_eq!(format_indian_grouping(999), "999");
        assert_eq!(format_indian_grouping(1_000), "1,000");
        assert_eq!(format_indian_grouping(100_000), "1,00,000");
        assert_eq!(format_indian_grouping(1_234_567), "12,34,567");
        assert_eq!(format_indian_grouping(-1_234_567), "-12,34,567");
    }

    #[test]
    fn money_cells_drop_trailing_paise() {
        assert_eq!(money_cell(Money::from_rupees(1_50_000)), "₹1,50,000");
        // grouping applies to the rupee part: 1500 → 1,500
        assert_eq!(money_cell(Money::from_paise(150_075)), "₹1,500.75");
    }

    #[test]
    fn csv_quotes_only_when_needed() {
        let report = TableReport {
            title: "Machinery".into(),
            columns: vec![
                Column { key: "name".into(), title: "Machine".into(), numeric: false },
                Column { key: "rate".into(), title: "Rate".into(), numeric: true },
            ],
            rows: vec![
                vec!["JCB, big".into(), money_cell(Money::from_rupees(1200))],
                vec!["Tractor".into(), money_cell(Money::from_rupees(900))],
            ],
        };
        let csv = report.to_csv().unwrap();
        let lines: Vec<&str> = csv.lines().collect();
        assert_eq!(lines[0], "Machine,Rate");
        // both fields contain a comma, so both are quoted (RFC 4180)
        assert_eq!(lines[1], "\"JCB, big\",\"₹1,200\"");
        assert_eq!(lines[2], "Tractor,₹900");
    }

    #[test]
    fn ragged_rows_are_rejected_before_export() {
        let report = TableReport {
            title: "Bad".into(),
            columns: vec![Column { key: "a".into(), title: "A".into(), numeric: false }],
            rows: vec![vec!["one".into(), "two".into()]],
        };
        assert_eq!(
            report.to_csv().unwrap_err(),
            ReportError::WidthMismatch { row: 0, found: 2, expected: 1 }
        );
    }

    #[test]
    fn a_report_without_columns_is_rejected() {
        let report = TableReport { title: "Empty".into(), columns: vec![], rows: vec![] };
        assert_eq!(report.to_csv().unwrap_err(), ReportError::NoColumns);
    }
}
