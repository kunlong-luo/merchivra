package org.merchivra.erp.security;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;

@Configuration
@EnableWebSecurity
public class SecurityConfig {
    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    SecurityFilterChain securityFilterChain(HttpSecurity http, TenantAccessService tenants,
        @Value("${springdoc.api-docs.enabled:false}") boolean contractExport) throws Exception {
        // CSRF token is stored server-side in the session and fetched by the SPA
        // through GET /api/v1/auth/csrf. JSESSIONID remains HttpOnly.
        var csrfHandler = new CsrfTokenRequestAttributeHandler();
        csrfHandler.setCsrfRequestAttributeName("_csrf");
        http
            .csrf(csrf -> csrf.csrfTokenRepository(new HttpSessionCsrfTokenRepository())
                .csrfTokenRequestHandler(csrfHandler))
            .authorizeHttpRequests(auth -> auth
                // Disabled by default; allowed only for explicit loopback generation.
                .requestMatchers("/v3/api-docs", "/v3/api-docs/**", "/v3/api-docs.yaml")
                .access((authentication,context) -> new AuthorizationDecision(
                    contractExport && ("127.0.0.1".equals(context.getRequest().getRemoteAddr())
                        || "0:0:0:0:0:0:0:1".equals(context.getRequest().getRemoteAddr())
                        || "::1".equals(context.getRequest().getRemoteAddr()))))
                .requestMatchers("/api/v1/spapi/oauth/login", "/api/v1/spapi/oauth/callback").permitAll()
                .requestMatchers("/api/v1/auth/invitations/accept").permitAll()
                .requestMatchers("/api/v1/ping", "/api/v1/auth/csrf",
                    "/actuator/health", "/actuator/info").permitAll()
                .anyRequest().authenticated())
            .formLogin(form -> form
                .loginProcessingUrl("/api/v1/auth/login")
                .successHandler((request, response, authentication) -> {
                    // BCrypt may have finished after a concurrent reset committed.
                    // Never promote that old snapshot to the current version.
                    if (!tenants.isCurrentCredential(authentication)) {
                        CredentialVersionFilter.reject(request, response);
                        return;
                    }
                    response.setStatus(HttpServletResponse.SC_OK);
                    response.setContentType("application/json;charset=UTF-8");
                    response.setHeader("Cache-Control", "no-store");
                    response.getWriter().write("{\"authenticated\":true}");
                })
                .failureHandler((request, response, exception) ->
                    deny(response, HttpServletResponse.SC_UNAUTHORIZED))
                .permitAll())
            .logout(logout -> logout
                .logoutUrl("/api/v1/auth/logout")
                .invalidateHttpSession(true)
                .deleteCookies("JSESSIONID")
                .logoutSuccessHandler((request, response, authentication) ->
                    response.setStatus(HttpServletResponse.SC_NO_CONTENT)))
            .exceptionHandling(errors -> errors
                .authenticationEntryPoint((request, response, exception) ->
                    deny(response, HttpServletResponse.SC_UNAUTHORIZED))
                .accessDeniedHandler((request, response, exception) -> {
                    // Preserve established non-personal API status/error contracts.
                    if (request.getRequestURI().equals(request.getContextPath() + "/api/v1/auth/password")) {
                        deny(response, HttpServletResponse.SC_FORBIDDEN);
                    } else {
                        response.sendError(HttpServletResponse.SC_FORBIDDEN);
                    }
                }))
            .requestCache(cache -> cache.disable())
            .addFilterAfter(new CredentialVersionFilter(tenants), AuthorizationFilter.class)
            .addFilterAfter(new ReadOnlyStaffGuardFilter(tenants), CredentialVersionFilter.class)
            .httpBasic(AbstractHttpConfigurer::disable);
        return http.build();
    }

    // Direct API denial, not a container /error redispatch. In particular,
    // Spring Session may commit a Redis response during sendError; a secondary
    // authorization decision must not replace the original CSRF/identity denial.
    private static void deny(HttpServletResponse response, int status) {
        response.setHeader("Cache-Control", "no-store");
        response.setStatus(status);
    }
}
