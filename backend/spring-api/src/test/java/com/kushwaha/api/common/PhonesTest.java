package com.kushwaha.api.common;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import org.junit.jupiter.api.Test;

class PhonesTest {

    @ParameterizedTest
    @ValueSource(strings = {"9876543210", "+91 98765 43210", "09876543210", "91-9876543210", "98765-43210"})
    @DisplayName("accepts the formats people actually type and returns ten digits")
    void normalisesValidNumbers(String input) {
        assertThat(Phones.normalise(input)).contains("9876543210");
    }

    @ParameterizedTest
    @ValueSource(strings = {"1234567890", "5876543210", "98765", "98765432101", "", "abc", "+1 415 555 2671"})
    @DisplayName("rejects anything that is not an Indian mobile number")
    void rejectsInvalidNumbers(String input) {
        assertThat(Phones.normalise(input)).isEmpty();
    }

    @Test
    void requireValidThrowsProblemWithFieldMessage() {
        assertThatThrownBy(() -> Phones.requireValid("12345", "phone"))
                .isInstanceOf(ApiException.class)
                .satisfies(error -> assertThat(((ApiException) error).getFieldErrors()).containsKey("phone"));
    }

    @Test
    void nullIsRejected() {
        assertThat(Phones.normalise(null)).isEmpty();
    }
}
