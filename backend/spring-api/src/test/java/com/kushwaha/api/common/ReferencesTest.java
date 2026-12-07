package com.kushwaha.api.common;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;

class ReferencesTest {

    private static final Pattern FORMAT = Pattern.compile("^KG-\\d{6}-[2-9A-HJ-NP-Z]{4}$");

    @Test
    void matchesTheDocumentedFormat() {
        String reference = References.newBookingReference(LocalDate.of(2026, 12, 7));
        assertThat(reference).startsWith("KG-261207-");
        assertThat(FORMAT.matcher(reference).matches()).isTrue();
    }

    @Test
    void doesNotUseConfusableCharacters() {
        for (int i = 0; i < 500; i++) {
            String suffix = References.newBookingReference(LocalDate.now()).substring(10);
            assertThat(suffix).doesNotContain("0", "O", "1", "I");
        }
    }

    @Test
    void collisionsAreRareEnoughForTheRetryLoop() {
        Set<String> seen = new HashSet<>();
        for (int i = 0; i < 1000; i++) {
            seen.add(References.newBookingReference(LocalDate.now()));
        }
        assertThat(seen).hasSizeGreaterThan(950);
    }
}
