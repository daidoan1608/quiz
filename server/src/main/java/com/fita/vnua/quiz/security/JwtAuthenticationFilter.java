package com.fita.vnua.quiz.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.exception.ProblemDetailsFactory;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.NonNull;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
@Slf4j
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private static final Set<String> SKIPPED_EXACT_PATHS = Set.of(
            "/api/v1/auth/login",
            "/api/v1/auth/register",
            "/api/v1/auth/google",
            "/api/v1/auth/verify-email",
            "/api/v1/auth/refresh",
            "/api/v1/auth/logout"
    );

    private final JwtTokenUtil jwtTokenUtil;
    private final CustomUserDetailsService userDetailsService;
    private final ObjectMapper objectMapper;
    private final ProblemDetailsFactory problemDetailsFactory;

    @Override
    protected boolean shouldNotFilter(@NonNull HttpServletRequest request) {
        String path = request.getRequestURI();
        if (path == null) {
            return false;
        }
        return SKIPPED_EXACT_PATHS.contains(path)
                || path.startsWith("/api/v1/otp/")
                || path.startsWith("/avatars/")
                || path.startsWith("/questions/")
                || path.startsWith("/swagger-ui/")
                || path.startsWith("/v3/api-docs")
                || path.equals("/actuator/health")
                || path.startsWith("/actuator/health/");
    }

    @Override
    protected void doFilterInternal(
            @NonNull HttpServletRequest request,
            @NonNull HttpServletResponse response,
            @NonNull FilterChain filterChain
    ) throws ServletException, IOException {

        try {
            String jwtToken = jwtTokenUtil.getJwtFromCookies(request);

            if (jwtToken == null) {
                String authHeader = request.getHeader("Authorization");
                if (authHeader != null && authHeader.startsWith("Bearer ")) {
                    jwtToken = authHeader.substring(7);
                }
            }

            if (jwtToken != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                Claims claims = jwtTokenUtil.parseTokenClaims(jwtToken);
                String username = claims.getSubject();

                if (username != null) {
                    UserDetails userDetails = userDetailsService.loadUserByUsername(username);

                    if (jwtTokenUtil.validateClaims(claims, userDetails)) {
                        UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                        SecurityContextHolder.getContext().setAuthentication(authToken);
                    }
                }
            }
        } catch (CustomApiException ex) {
            log.debug("JWT authentication failed on {} {}: {}", request.getMethod(), request.getRequestURI(), ex.getCode());
            if (request.getRequestURI() != null && request.getRequestURI().startsWith("/api/v1/public/")) {
                SecurityContextHolder.clearContext();
                filterChain.doFilter(request, response);
                return;
            }
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
            response.setCharacterEncoding("UTF-8");
            ProblemDetail body = problemDetailsFactory.create(
                    HttpStatus.UNAUTHORIZED,
                    ex.getCode() == null ? "UNAUTHORIZED" : ex.getCode(),
                    "Phiên đăng nhập không hợp lệ",
                    "Phiên đăng nhập không hợp lệ hoặc đã hết hạn",
                    List.of("Vui lòng đăng nhập lại"),
                    request
            );
            response.getWriter().write(objectMapper.writeValueAsString(body));
            return;
        } catch (Exception e) {
            log.warn("Cannot set user authentication on {} {}", request.getMethod(), request.getRequestURI(), e);
        }

        filterChain.doFilter(request, response);
    }

}
