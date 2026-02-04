package org.example.apigateway.security;

import org.springframework.context.annotation.Configuration;

// CORS is handled by NGINX - disabled here to avoid duplicate headers
@Configuration
public class CorsConfig {
    // Empty - CORS managed at nginx level
}
