package com.kushwaha.api.config;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.kushwaha.api.config.DataSourceConfig.ConnectionSettings;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class DataSourceConfigTest {

    @Test
    @DisplayName("a JDBC url passes through unchanged")
    void jdbcUrlPassesThrough() {
        ConnectionSettings settings = DataSourceConfig.parse(
                "jdbc:postgresql://localhost:5432/kushwaha", "kushwaha", "secret");

        assertThat(settings.jdbcUrl()).isEqualTo("jdbc:postgresql://localhost:5432/kushwaha");
        assertThat(settings.username()).isEqualTo("kushwaha");
        assertThat(settings.password()).isEqualTo("secret");
    }

    @Test
    @DisplayName("a managed host url is split into jdbc url, user and password")
    void postgresUrlIsParsed() {
        ConnectionSettings settings = DataSourceConfig.parse(
                "postgres://kushwaha:s3cr3t@dpg-abc123.oregon-postgres.render.com:5432/kushwaha_db", null, null);

        assertThat(settings.jdbcUrl())
                .isEqualTo("jdbc:postgresql://dpg-abc123.oregon-postgres.render.com:5432/kushwaha_db?sslmode=require");
        assertThat(settings.username()).isEqualTo("kushwaha");
        assertThat(settings.password()).isEqualTo("s3cr3t");
    }

    @Test
    @DisplayName("ssl is required for a remote host but never for localhost")
    void sslIsAddedOnlyForRemoteHosts() {
        assertThat(DataSourceConfig.parse("postgres://u:p@db.example.com/db", null, null).jdbcUrl())
                .endsWith("?sslmode=require");
        assertThat(DataSourceConfig.parse("postgres://u:p@localhost:5432/db", null, null).jdbcUrl())
                .doesNotContain("sslmode");
    }

    @Test
    @DisplayName("an existing query string is kept and sslmode is appended")
    void existingQueryIsPreserved() {
        ConnectionSettings settings = DataSourceConfig.parse(
                "postgres://u:p@db.example.com/db?application_name=kushwaha", null, null);
        assertThat(settings.jdbcUrl()).endsWith("?application_name=kushwaha&sslmode=require");
    }

    @Test
    @DisplayName("explicit user and password properties win over the url")
    void explicitCredentialsWin() {
        ConnectionSettings settings = DataSourceConfig.parse(
                "postgres://url-user:url-pass@db.example.com/db", "env-user", "env-pass");
        assertThat(settings.username()).isEqualTo("env-user");
        assertThat(settings.password()).isEqualTo("env-pass");
    }

    @Test
    @DisplayName("percent-encoded credentials are decoded")
    void credentialsAreDecoded() {
        ConnectionSettings settings = DataSourceConfig.parse(
                "postgres://user:p%40ss%2Fword@db.example.com/db", null, null);
        assertThat(settings.password()).isEqualTo("p@ss/word");
    }

    @Test
    @DisplayName("an unusable url fails fast with an actionable message")
    void badUrlsFailFast() {
        assertThatThrownBy(() -> DataSourceConfig.parse("mysql://x/y", null, null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("must start with");
        assertThatThrownBy(() -> DataSourceConfig.parse("", null, null))
                .isInstanceOf(IllegalStateException.class)
                .hasMessageContaining("DATABASE_URL is not set");
    }
}
