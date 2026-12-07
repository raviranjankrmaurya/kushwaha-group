package com.kushwaha.api.common;

import java.util.Optional;
import java.util.regex.Pattern;

/** Indian mobile number handling, shared by bookings and customers. */
public final class Phones {

    private static final Pattern INDIAN_MOBILE = Pattern.compile("^[6-9][0-9]{9}$");

    private Phones() {
    }

    /**
     * Normalises to the bare 10 digits, accepting "+91 98765 43210", "09876543210"
     * and "91-9876543210". Returns empty when the value is not a valid mobile number.
     */
    public static Optional<String> normalise(String raw) {
        if (raw == null) {
            return Optional.empty();
        }
        String digits = raw.replaceAll("[^0-9]", "");
        if (digits.length() == 12 && digits.startsWith("91")) {
            digits = digits.substring(2);
        } else if (digits.length() == 11 && digits.startsWith("0")) {
            digits = digits.substring(1);
        }
        return INDIAN_MOBILE.matcher(digits).matches() ? Optional.of(digits) : Optional.empty();
    }

    public static String requireValid(String raw, String field) {
        return normalise(raw).orElseThrow(() -> new ApiException(
                org.springframework.http.HttpStatus.BAD_REQUEST,
                "invalid-phone",
                "A valid 10-digit Indian mobile number is required.",
                java.util.Map.of(field, "Enter a valid 10-digit Indian mobile number.")));
    }
}
