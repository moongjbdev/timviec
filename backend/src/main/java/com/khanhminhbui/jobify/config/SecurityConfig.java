package com.khanhminhbui.jobify.config;

import com.khanhminhbui.jobify.security.CustomAccessDeniedHandler;
import com.khanhminhbui.jobify.security.JwtAuthenticationEntryPoint;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableMethodSecurity // Cho phép dùng @PreAuthorize
@RequiredArgsConstructor
public class SecurityConfig {

        private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
        private final CustomAccessDeniedHandler customAccessDeniedHandler;
        private final JwtAuthenticationConverter jwtAuthenticationConverter;

        /**
         * ĐÂY LÀ NƠI CẤU HÌNH FILTER CHAIN
         * Mọi request đều đi qua đây TRƯỚC TIÊN
         */
        @Bean
        public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
                return http
                                // 1. CORS configuration
                                .cors(cors -> cors.configurationSource(corsConfigurationSource()))

                                // 2. Tắt CSRF (vì dùng JWT stateless)
                                .csrf(AbstractHttpConfigurer::disable)

                                // 3. Stateless session (không dùng session)
                                .sessionManagement(session -> session
                                                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                                // 4. CẤU HÌNH URL NÀO CẦN AUTH
                                .authorizeHttpRequests(auth -> auth
                                                // Public endpoints
                                                .requestMatchers("/api/v1/auth/register", "/api/v1/auth/login",
                                                                "/api/v1/auth/refresh", "/api/v1/auth/logout")
                                                .permitAll()
                                                .requestMatchers("/api/v1/test/public").permitAll()

                                                // Swagger UI
                                                .requestMatchers("/swagger-ui/**").permitAll()
                                                .requestMatchers("/swagger-ui.html").permitAll()
                                                .requestMatchers("/v3/api-docs/**").permitAll()
                                                .requestMatchers("/swagger-resources/**").permitAll()
                                                .requestMatchers("/webjars/**").permitAll()

                                                // Public GET endpoints
                                                .requestMatchers(HttpMethod.GET, "/api/v1/jobs/**").permitAll()
                                                .requestMatchers(HttpMethod.GET, "/api/v1/companies/**").permitAll()
                                                .requestMatchers(HttpMethod.GET, "/api/v1/skills/**").permitAll()
                                                .requestMatchers(HttpMethod.GET, "/api/v1/candidates/**").permitAll()
                                                .requestMatchers(HttpMethod.GET, "/api/v1/recommendations/**")
                                                .permitAll()

                                                // Chatbot — guest + login đều dùng được
                                                .requestMatchers(HttpMethod.POST, "/api/v1/chatbot/**").permitAll()

                                                // TẤT CẢ CÒN LẠI - CẦN TOKEN
                                                .anyRequest().authenticated())

                                // 5. CẤU HÌNH JWT VALIDATION
                                .oauth2ResourceServer(oauth2 -> oauth2
                                                .jwt(jwt -> jwt.jwtAuthenticationConverter(jwtAuthenticationConverter))
                                                .authenticationEntryPoint(jwtAuthenticationEntryPoint) // 401
                                                .accessDeniedHandler(customAccessDeniedHandler) // 403
                                )

                                // 6. Tắt form login và basic auth
                                .formLogin(AbstractHttpConfigurer::disable)
                                .httpBasic(AbstractHttpConfigurer::disable)

                                .build();
        }

        /**
         * AuthenticationManager - Dùng để authenticate trong login
         */

        // Inject trực tiếp vào Service/Controller
        // Dùng ngay:
        // Authentication auth = authenticationManager.authenticate(authToken);
        @Bean
        public AuthenticationManager authenticationManager(
                        AuthenticationConfiguration authConfig) throws Exception {
                return authConfig.getAuthenticationManager();
        }

        /**
         * Password encoder - Dùng BCrypt
         */
        @Bean
        public PasswordEncoder passwordEncoder() {
                return new BCryptPasswordEncoder();
        }

        /**
         * CORS configuration
         */
        @Bean
        public CorsConfigurationSource corsConfigurationSource() {
                CorsConfiguration config = new CorsConfiguration();
                config.setAllowedOrigins(List.of(
                                "http://localhost:3000",
                                "http://localhost:5173"));
                config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
                config.setAllowedHeaders(List.of("*"));
                config.setExposedHeaders(List.of("Authorization"));
                config.setAllowCredentials(true);
                config.setMaxAge(3600L);

                UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
                source.registerCorsConfiguration("/**", config);
                return source;
        }
}