package com.kushwaha.api.identity;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;

/**
 * In-memory brute-force brake for the login endpoint. Deliberately simple: a single
 * API instance needs no Redis for this, and the counter resets on restart. Replace
 * with a Redis-backed limiter when the API runs more than one instance.
 */
@Component
public class LoginThrottle {

    private static final int MAX_FAILURES = 5;
    private static final Duration WINDOW = Duration.ofMinutes(15);

    private record Attempts(int count, Instant firstAttempt) {
    }

    private final Map<String, Attempts> attempts = new ConcurrentHashMap<>();

    public boolean isBlocked(String key) {
        Attempts current = attempts.get(key);
        if (current == null) {
            return false;
        }
        if (current.firstAttempt().plus(WINDOW).isBefore(Instant.now())) {
            attempts.remove(key);
            return false;
        }
        return current.count() >= MAX_FAILURES;
    }

    public void recordFailure(String key) {
        attempts.compute(key, (ignored, current) -> {
            Instant now = Instant.now();
            if (current == null || current.firstAttempt().plus(WINDOW).isBefore(now)) {
                return new Attempts(1, now);
            }
            return new Attempts(current.count() + 1, current.firstAttempt());
        });
    }

    public void clear(String key) {
        attempts.remove(key);
    }

    public Duration window() {
        return WINDOW;
    }
}
