//! CSV import of historical records (old ledgers, booking books, stock registers).
//!
//! Every row is either accepted with typed values or rejected with a row number and a
//! reason. A partial import is never silent: the caller gets the counts.

use business_engine::Division;
use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ImportRow {
    pub line: usize,
    pub raw: String,
    pub values: Vec<String>,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ImportError {
    pub line: usize,
    pub column: String,
    pub reason: String,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct ImportOutcome<T> {
    pub accepted: Vec<T>,
    pub rejected: Vec<ImportError>,
    pub total_lines: usize,
}

impl<T> ImportOutcome<T> {
    pub fn is_clean(&self) -> bool {
        self.rejected.is_empty()
    }
}

/// Splits CSV text into rows, honouring double quotes and escaped quotes.
pub fn parse_csv(text: &str) -> Vec<ImportRow> {
    let mut rows = Vec::new();
    let mut current = String::new();
    let mut values: Vec<String> = Vec::new();
    let mut in_quotes = false;
    let mut line = 1usize;

    let mut chars = text.chars().peekable();
    while let Some(ch) = chars.next() {
        match ch {
            '"' if in_quotes && chars.peek() == Some(&'"') => {
                chars.next();
                current.push('"');
            }
            '"' => in_quotes = !in_quotes,
            ',' if !in_quotes => {
                values.push(std::mem::take(&mut current));
            }
            '\n' if !in_quotes => {
                values.push(std::mem::take(&mut current));
                if !values.iter().all(|v| v.trim().is_empty()) {
                    rows.push(ImportRow {
                        line,
                        raw: values.join(","),
                        values: std::mem::take(&mut values),
                    });
                } else {
                    values.clear();
                }
                line += 1;
            }
            '\r' if !in_quotes => {}
            other => current.push(other),
        }
    }
    if !current.trim().is_empty() || !values.is_empty() {
        values.push(current);
        rows.push(ImportRow {
            line,
            raw: values.join(","),
            values,
        });
    }
    rows
}

/// Expected columns for the machinery import, in order.
pub const MACHINE_HEADER: [&str; 4] = ["name", "division", "rate", "unit"];

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct MachineImportRow {
    pub name: String,
    pub division: Division,
    pub rate_rupees: i64,
    pub unit: String,
}

/// Imports machinery rows. The header line is validated and skipped; a row missing a
/// required value is rejected rather than defaulted.
pub fn import_machines(text: &str) -> ImportOutcome<MachineImportRow> {
    let rows = parse_csv(text);
    let mut accepted = Vec::new();
    let mut rejected = Vec::new();
    let mut total_lines = 0usize;

    // A wrong header means the columns may not mean what this importer assumes, so the
    // whole file is refused instead of importing rows read in the wrong order.
    let Some(header) = rows.first() else {
        return ImportOutcome { accepted, rejected, total_lines };
    };
    let header_ok = header
        .values
        .iter()
        .map(|v| v.trim().to_ascii_lowercase())
        .eq(MACHINE_HEADER.iter().map(|h| h.to_string()));
    if !header_ok {
        rejected.push(ImportError {
            line: header.line,
            column: "header".into(),
            reason: format!("expected header {}", MACHINE_HEADER.join(",")),
        });
        return ImportOutcome { accepted, rejected, total_lines };
    }

    for row in rows.iter().skip(1) {
        total_lines += 1;
        let get = |i: usize| row.values.get(i).map(|v| v.trim()).unwrap_or("");

        let name = get(0);
        if name.is_empty() {
            rejected.push(ImportError {
                line: row.line,
                column: "name".into(),
                reason: "machine name is required".into(),
            });
            continue;
        }

        let division = match Division::parse(get(1)) {
            Ok(value) => value,
            Err(_) => {
                rejected.push(ImportError {
                    line: row.line,
                    column: "division".into(),
                    reason: format!("unknown division '{}'", get(1)),
                });
                continue;
            }
        };

        let rate_rupees = match get(2).parse::<i64>() {
            Ok(value) if value >= 0 => value,
            _ => {
                rejected.push(ImportError {
                    line: row.line,
                    column: "rate".into(),
                    reason: "rate must be a whole number of rupees, zero or more".into(),
                });
                continue;
            }
        };

        let unit = get(3);
        if unit.is_empty() {
            rejected.push(ImportError {
                line: row.line,
                column: "unit".into(),
                reason: "unit is required (for example: day, acre, hour)".into(),
            });
            continue;
        }

        accepted.push(MachineImportRow {
            name: name.to_string(),
            division,
            rate_rupees,
            unit: unit.to_string(),
        });
    }

    ImportOutcome {
        accepted,
        rejected,
        total_lines,
    }
}

/// Parses the date formats the owner's old books actually use.
pub fn parse_date(value: &str) -> Option<NaiveDate> {
    let trimmed = value.trim();
    for format in ["%d/%m/%Y", "%Y-%m-%d", "%d-%m-%Y", "%d.%m.%Y"] {
        if let Ok(date) = NaiveDate::parse_from_str(trimmed, format) {
            return Some(date);
        }
    }
    None
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn quoted_fields_with_commas_survive() {
        let rows = parse_csv("name,note\n\"Tractor, big\",\"says \"\"hi\"\"\"\n");
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[1].values[0], "Tractor, big");
        assert_eq!(rows[1].values[1], "says \"hi\"");
    }

    #[test]
    fn valid_rows_are_accepted() {
        let csv = "name,division,rate,unit\nJCB,INFRA,1200,hour\nRotavator,MACHINERY,900,day\n";
        let outcome = import_machines(csv);
        assert!(outcome.is_clean());
        assert_eq!(outcome.accepted.len(), 2);
        assert_eq!(outcome.accepted[0].division, Division::Infra);
        assert_eq!(outcome.accepted[0].rate_rupees, 1200);
    }

    #[test]
    fn bad_division_is_rejected_with_the_line_number() {
        let csv = "name,division,rate,unit\nJCB,MINING,1200,hour\n";
        let outcome = import_machines(csv);
        assert_eq!(outcome.rejected.len(), 1);
        assert_eq!(outcome.rejected[0].line, 2);
        assert_eq!(outcome.rejected[0].column, "division");
    }

    #[test]
    fn missing_rate_is_rejected_not_defaulted() {
        let csv = "name,division,rate,unit\nJCB,INFRA,,hour\n";
        let outcome = import_machines(csv);
        assert!(outcome.accepted.is_empty());
        assert_eq!(outcome.rejected[0].column, "rate");
    }

    #[test]
    fn wrong_header_is_reported_once() {
        let csv = "machine,div,price\nJCB,INFRA,1200\n";
        let outcome = import_machines(csv);
        assert_eq!(outcome.rejected.len(), 1);
        assert_eq!(outcome.rejected[0].column, "header");
        assert_eq!(outcome.total_lines, 0);
    }

    #[test]
    fn indian_date_formats_are_understood() {
        assert_eq!(
            parse_date("07/12/2026"),
            NaiveDate::from_ymd_opt(2026, 12, 7)
        );
        assert_eq!(
            parse_date("2026-12-07"),
            NaiveDate::from_ymd_opt(2026, 12, 7)
        );
        assert!(parse_date("07 December 2026").is_none());
    }
}
