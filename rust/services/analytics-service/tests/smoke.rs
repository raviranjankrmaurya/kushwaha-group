//! Cross-crate smoke test: the engines compose without surprises.
//! Run with `cargo test -p analytics-service --test smoke`.

use business_engine::{Division, Money};
use profit_engine::{Transaction, build_report};
use report_engine::{Column, TableReport, money_cell};

#[test]
fn a_division_report_can_be_built_end_to_end() {
    let transactions = vec![
        Transaction {
            id: "t1".into(),
            division: Division::Machinery,
            is_revenue: true,
            amount: Money::from_rupees(1_50_000),
            internal_counterpart: None,
            category: "rental".into(),
        },
        Transaction {
            id: "t2".into(),
            division: Division::Machinery,
            is_revenue: false,
            amount: Money::from_rupees(60_000),
            internal_counterpart: None,
            category: "diesel".into(),
        },
    ];

    let report = build_report(&transactions, Money::ZERO).unwrap();
    assert_eq!(report.consolidated_profit, Money::from_rupees(90_000));

    let table = TableReport {
        title: "Division profitability".into(),
        columns: vec![
            Column { key: "division".into(), title: "Division".into(), numeric: false },
            Column { key: "profit".into(), title: "Profit".into(), numeric: true },
        ],
        rows: report
            .divisions
            .iter()
            .map(|division| vec![division.division.to_string(), money_cell(division.profit)])
            .collect(),
    };

    let csv = table.to_csv().unwrap();
    // ₹90,000 contains a comma, so RFC 4180 requires the field to be quoted.
    assert!(csv.contains(r#"MACHINERY,"₹90,000""#), "unexpected csv: {csv}");
}
