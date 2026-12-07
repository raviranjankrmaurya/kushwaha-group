//! Machine booking conflict detection.
//!
//! The owner confirms every booking by phone, so the engine does not promise
//! availability. It answers one question: would this job overlap work already
//! committed to the same machine?

use chrono::NaiveDate;
use serde::{Deserialize, Serialize};

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct JobWindow {
    pub booking_id: String,
    pub machine_id: String,
    pub start: NaiveDate,
    pub end: NaiveDate,
    /// Bookings the owner has confirmed or started block the machine.
    pub blocking: bool,
}

#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct Conflict {
    pub requested_booking_id: String,
    pub conflicting_booking_id: String,
    pub machine_id: String,
}

#[derive(Debug, thiserror::Error, PartialEq, Eq)]
pub enum ScheduleError {
    #[error("job window ends before it starts: {0}..{1}")]
    InvertedWindow(String, String),
}

/// Returns every blocking job that overlaps the candidate window on the same machine.
/// Adjacent windows (one ends the day the other starts) do not conflict, because a
/// machine can finish in the morning and start elsewhere in the afternoon only if the
/// owner decides so — the engine stays conservative and reports the overlap of days.
pub fn find_conflicts(candidate: &JobWindow, existing: &[JobWindow]) -> Vec<Conflict> {
    existing
        .iter()
        .filter(|job| job.blocking)
        .filter(|job| job.machine_id == candidate.machine_id)
        .filter(|job| job.booking_id != candidate.booking_id)
        .filter(|job| job.start <= candidate.end && candidate.start <= job.end)
        .map(|job| Conflict {
            requested_booking_id: candidate.booking_id.clone(),
            conflicting_booking_id: job.booking_id.clone(),
            machine_id: candidate.machine_id.clone(),
        })
        .collect()
}

pub fn validate(window: &JobWindow) -> Result<(), ScheduleError> {
    if window.end < window.start {
        return Err(ScheduleError::InvertedWindow(
            window.start.to_string(),
            window.end.to_string(),
        ));
    }
    Ok(())
}

/// Next date a machine is free for `days` consecutive days, starting from `from`.
pub fn next_free_start(machine_jobs: &[JobWindow], from: NaiveDate, days: i64) -> NaiveDate {
    let mut candidate = from;
    loop {
        let candidate_end = candidate + chrono::Duration::days(days.max(1) - 1);
        let probe = JobWindow {
            booking_id: "probe".into(),
            machine_id: machine_jobs
                .first()
                .map(|job| job.machine_id.clone())
                .unwrap_or_default(),
            start: candidate,
            end: candidate_end,
            blocking: true,
        };
        if find_conflicts(&probe, machine_jobs).is_empty() {
            return candidate;
        }
        candidate = candidate + chrono::Duration::days(1);
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn day(d: u32) -> NaiveDate {
        NaiveDate::from_ymd_opt(2026, 12, d).unwrap()
    }

    fn job(id: &str, machine: &str, start: u32, end: u32, blocking: bool) -> JobWindow {
        JobWindow {
            booking_id: id.into(),
            machine_id: machine.into(),
            start: day(start),
            end: day(end),
            blocking,
        }
    }

    #[test]
    fn overlapping_jobs_on_the_same_machine_conflict() {
        let existing = vec![job("b1", "jcb", 10, 12, true)];
        let candidate = job("b2", "jcb", 12, 14, true);
        let conflicts = find_conflicts(&candidate, &existing);
        assert_eq!(conflicts.len(), 1);
        assert_eq!(conflicts[0].conflicting_booking_id, "b1");
    }

    #[test]
    fn different_machines_never_conflict() {
        let existing = vec![job("b1", "jcb", 10, 12, true)];
        let candidate = job("b2", "tractor", 10, 12, true);
        assert!(find_conflicts(&candidate, &existing).is_empty());
    }

    #[test]
    fn pending_jobs_do_not_block() {
        let existing = vec![job("b1", "jcb", 10, 12, false)];
        let candidate = job("b2", "jcb", 10, 12, true);
        assert!(find_conflicts(&candidate, &existing).is_empty());
    }

    #[test]
    fn the_same_booking_does_not_conflict_with_itself() {
        let existing = vec![job("b1", "jcb", 10, 12, true)];
        let candidate = job("b1", "jcb", 10, 12, true);
        assert!(find_conflicts(&candidate, &existing).is_empty());
    }

    #[test]
    fn next_free_start_skips_committed_work() {
        let existing = vec![job("b1", "jcb", 10, 12, true)];
        let free = next_free_start(&existing, day(10), 3);
        assert_eq!(free, day(13));
    }

    #[test]
    fn inverted_windows_are_rejected() {
        assert!(validate(&job("b1", "jcb", 12, 10, true)).is_err());
    }
}
