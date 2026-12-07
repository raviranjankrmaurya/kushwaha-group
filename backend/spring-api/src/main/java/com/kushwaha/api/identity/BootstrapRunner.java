package com.kushwaha.api.identity;

import com.kushwaha.api.config.AppProperties;
import java.time.Instant;
import java.util.LinkedHashSet;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Creates the single owner account on first start, from BOOTSTRAP_ADMIN_* values.
 * Runs once: if any user exists, it does nothing. The password is never logged.
 */
@Component
public class BootstrapRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(BootstrapRunner.class);

    private final AppProperties properties;
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    public BootstrapRunner(AppProperties properties, UserRepository userRepository,
                           RoleRepository roleRepository, PasswordEncoder passwordEncoder) {
        this.properties = properties;
        this.userRepository = userRepository;
        this.roleRepository = roleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        AppProperties.Bootstrap bootstrap = properties.getBootstrap();
        String email = bootstrap.getEmail() == null ? "" : bootstrap.getEmail().trim().toLowerCase();
        String password = bootstrap.getPassword();

        if (userRepository.count() > 0) {
            return;
        }
        if (email.isBlank() || password == null || password.isBlank()) {
            log.warn("No users exist and BOOTSTRAP_ADMIN_EMAIL / BOOTSTRAP_ADMIN_PASSWORD are not set. "
                    + "Set them and restart to create the owner account.");
            return;
        }
        if (password.length() < 10) {
            log.warn("BOOTSTRAP_ADMIN_PASSWORD is shorter than 10 characters; refusing to create the "
                    + "owner account. Choose a longer password.");
            return;
        }

        RoleEntity ownerRole = roleRepository.findByCode("OWNER")
                .orElseThrow(() -> new IllegalStateException(
                        "The OWNER role is missing. Run the Flyway migrations before starting the API."));

        UserEntity user = new UserEntity();
        user.setEmail(email);
        user.setFullName(bootstrap.getFullName() == null || bootstrap.getFullName().isBlank()
                ? "Owner" : bootstrap.getFullName());
        user.setPasswordHash(passwordEncoder.encode(password));
        user.setStatus("ACTIVE");
        user.setCreatedAt(Instant.now());
        user.setRoles(new LinkedHashSet<>(java.util.List.of(ownerRole)));
        userRepository.save(user);

        log.info("Created the owner account {} from bootstrap configuration.", email);
    }
}
