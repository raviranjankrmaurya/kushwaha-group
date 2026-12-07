package com.kushwaha.api.common;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

/**
 * Human-readable booking references: KG-YYMMDD-XXXX.
 * Uniqueness is enforced by the database; the service retries on collision.
 */
public final class References {

    private static final String ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // no 0/O/1/I
    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("yyMMdd");

    private References() {
    }

    public static String newBookingReference(LocalDate date) {
        StringBuilder builder = new StringBuilder("KG-").append(date.format(DATE)).append('-');
        for (int i = 0; i < 4; i++) {
            builder.append(ALPHABET.charAt(RANDOM.nextInt(ALPHABET.length())));
        }
        return builder.toString();
    }
}
