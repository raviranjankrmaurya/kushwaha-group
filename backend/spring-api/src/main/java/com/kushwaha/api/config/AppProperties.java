package com.kushwaha.api.config;

import java.time.Duration;
import java.util.List;
import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Typed view of the {@code app.*} configuration tree. */
@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private final Security security = new Security();
    private final Cors cors = new Cors();
    private final Bootstrap bootstrap = new Bootstrap();
    private final Bookings bookings = new Bookings();

    @Getter
    @Setter
    public static class Security {
        /** Base64-encoded HMAC key. Empty means "generate ephemeral key" (development only). */
        private String jwtSecret = "";
        private Duration accessTokenTtl = Duration.ofMinutes(30);
        private Duration refreshTokenTtl = Duration.ofDays(30);
        private String issuer = "kushwaha-api";
        private String cookieName = "kg_refresh";
        private boolean cookieSecure = false;
    }

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = List.of("http://localhost:3000", "http://localhost:3001");
    }

    @Getter
    @Setter
    public static class Bootstrap {
        private String email = "";
        private String password = "";
        private String fullName = "Owner";
    }

    @Getter
    @Setter
    public static class Bookings {
        /** Identical enquiries inside this window are rejected as duplicates. */
        private Duration duplicateWindow = Duration.ofHours(24);
    }
}
