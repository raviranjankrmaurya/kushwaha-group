package com.kushwaha.api.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI kushwahaOpenApi() {
        SecurityScheme bearer = new SecurityScheme()
                .type(SecurityScheme.Type.HTTP)
                .scheme("bearer")
                .bearerFormat("JWT")
                .description("Access token from POST /api/v1/auth/login");

        return new OpenAPI()
                .info(new Info()
                        .title("KUSHWAHA GROUP Platform API")
                        .version("v1")
                        .description("""
                                Business platform API: identity, CMS, machinery and bookings.
                                Public endpoints return published data only; everything under
                                /api/v1/admin requires a bearer token and the matching permission.""")
                        .contact(new Contact().name("KUSHWAHA GROUP").url("https://kushwahagroup.in")))
                .components(new Components().addSecuritySchemes("bearerAuth", bearer))
                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"));
    }
}
