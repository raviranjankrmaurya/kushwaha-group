package com.kushwaha.api.config;

import com.zaxxer.hikari.HikariConfig;
import com.zaxxer.hikari.HikariDataSource;
import java.net.URI;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import javax.sql.DataSource;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;
import org.springframework.core.env.Environment;

/**
 * Builds the DataSource and accepts both URL shapes a host will hand you:
 *
 * <pre>
 *   jdbc:postgresql://host:5432/db        (local development, docker compose)
 *   postgres://user:pass@host:5432/db     (Render, Railway, Heroku style)
 * </pre>
 *
 * A managed host gives one connection string containing the credentials, so the URL is
 * parsed once here instead of asking the operator to split it by hand. When the host is
 * not local, {@code sslmode=require} is added unless the URL already sets sslmode —
 * managed PostgreSQL refuses plain connections from outside its network.
 */
@Configuration
public class DataSourceConfig {

    private static final Logger log = LoggerFactory.getLogger(DataSourceConfig.class);

    @Bean
    @Primary
    public DataSource dataSource(Environment environment) {
        String rawUrl = environment.getProperty("spring.datasource.url", "").trim();
        String username = environment.getProperty("spring.datasource.username");
        String password = environment.getProperty("spring.datasource.password");

        ConnectionSettings settings = parse(rawUrl, username, password);

        HikariConfig config = new HikariConfig();
        config.setJdbcUrl(settings.jdbcUrl());
        if (settings.username() != null && !settings.username().isBlank()) {
            config.setUsername(settings.username());
        }
        if (settings.password() != null) {
            config.setPassword(settings.password());
        }
        config.setMaximumPoolSize(
                environment.getProperty("spring.datasource.hikari.maximum-pool-size", Integer.class, 10));
        config.setPoolName("kushwaha-pool");
        config.setConnectionTimeout(10_000);

        log.info("Database target: {}", mask(settings.jdbcUrl()));
        return new HikariDataSource(config);
    }

    record ConnectionSettings(String jdbcUrl, String username, String password) {
    }

    static ConnectionSettings parse(String rawUrl, String username, String password) {
        if (rawUrl == null || rawUrl.isBlank()) {
            throw new IllegalStateException("DATABASE_URL is not set. It must be a JDBC URL or a postgres:// URL.");
        }
        if (rawUrl.startsWith("jdbc:postgresql://")) {
            return new ConnectionSettings(ensureSsl(rawUrl), username, password);
        }
        if (rawUrl.startsWith("postgres://") || rawUrl.startsWith("postgresql://")) {
            URI uri = URI.create(rawUrl);
            String host = uri.getHost();
            int port = uri.getPort() == -1 ? 5432 : uri.getPort();
            String database = uri.getPath() == null ? "" : uri.getPath().replaceFirst("^/", "");
            if (host == null || database.isBlank()) {
                throw new IllegalStateException("DATABASE_URL could not be parsed: " + mask(rawUrl));
            }
            String query = uri.getQuery() == null || uri.getQuery().isBlank() ? "" : "?" + uri.getQuery();
            String jdbcUrl = "jdbc:postgresql://" + host + ":" + port + "/" + database + query;

            String parsedUser = username;
            String parsedPassword = password;
            if (uri.getUserInfo() != null) {
                String[] parts = uri.getUserInfo().split(":", 2);
                if (parsedUser == null || parsedUser.isBlank()) {
                    parsedUser = decode(parts[0]);
                }
                if ((parsedPassword == null || parsedPassword.isBlank()) && parts.length > 1) {
                    parsedPassword = decode(parts[1]);
                }
            }
            return new ConnectionSettings(ensureSsl(jdbcUrl), parsedUser, parsedPassword);
        }
        throw new IllegalStateException(
                "DATABASE_URL must start with jdbc:postgresql:// or postgres:// — got " + mask(rawUrl));
    }

    private static String ensureSsl(String jdbcUrl) {
        boolean local = jdbcUrl.contains("//localhost") || jdbcUrl.contains("//127.0.0.1")
                || jdbcUrl.contains("//postgres:"); // docker compose service name
        if (local || jdbcUrl.contains("sslmode=")) {
            return jdbcUrl;
        }
        return jdbcUrl + (jdbcUrl.contains("?") ? "&" : "?") + "sslmode=require";
    }

    private static String decode(String value) {
        return URLDecoder.decode(value, StandardCharsets.UTF_8);
    }

    /** Keeps credentials out of the log while still showing which host and database is used. */
    private static String mask(String url) {
        return url.replaceAll("//[^@/]+@", "//***@");
    }
}
